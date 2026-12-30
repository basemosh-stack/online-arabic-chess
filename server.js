"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const Chess = require("./public/chess-engine.js");

const PORT = parseInt(process.env.PORT || "3000", 10);
const PUBLIC_DIR = path.join(__dirname, "public");
const MAX_ROOMS = 2000;
const MAX_WS_PAYLOAD = 65536;
const ROOM_IDLE_TTL_MS = 30 * 60 * 1000; // 30 min
const ROOM_DONE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const WS_MAGIC = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

// Unambiguous room code alphabet (no 0/O/1/I/L)
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function generateRoomId() {
  let id = "";
  for (let i = 0; i < 6; i++) {
    id += CODE_CHARS[crypto.randomInt(0, CODE_CHARS.length)];
  }
  return id;
}

function generateToken() {
  return crypto.randomBytes(18).toString("base64url");
}

function normalizeRoomId(raw) {
  return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
}

// =========================================================================
// ZERO-DEPENDENCY RFC 6455 WEBSOCKET CONNECTION WRAPPER
// =========================================================================
class WSClient {
  constructor(socket) {
    this.socket = socket;
    this.closed = false;
    this.alive = true;
    this.buf = Buffer.alloc(0);
    this.fragments = [];
    this.fragOpcode = 0;
    this.onMessage = null;
    this.onClose = null;

    socket.on("data", (chunk) => this._onData(chunk));
    socket.on("close", () => this._cleanup());
    socket.on("error", () => this._cleanup());
    socket.on("end", () => this._cleanup());
  }

  _onData(chunk) {
    if (this.closed) return;
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;

    while (this.buf.length >= 2) {
      const b0 = this.buf[0];
      const b1 = this.buf[1];
      const fin = (b0 & 0x80) !== 0;
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (this.buf.length < 4) return;
        payloadLen = this.buf.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (this.buf.length < 10) return;
        const hi = this.buf.readUInt32BE(2);
        const lo = this.buf.readUInt32BE(6);
        if (hi > 0 || lo > MAX_WS_PAYLOAD) {
          this.close(1009);
          return;
        }
        payloadLen = lo;
        offset = 10;
      }

      if (payloadLen > MAX_WS_PAYLOAD) {
        this.close(1009);
        return;
      }

      const maskLen = masked ? 4 : 0;
      if (this.buf.length < offset + maskLen + payloadLen) return;

      const mask = masked ? this.buf.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const raw = this.buf.subarray(offset, offset + payloadLen);
      const payload = Buffer.allocUnsafe(payloadLen);
      if (masked) {
        for (let i = 0; i < payloadLen; i++) payload[i] = raw[i] ^ mask[i & 3];
      } else {
        raw.copy(payload);
      }

      this.buf = this.buf.subarray(offset + payloadLen);
      this.alive = true;

      if (opcode === 0x8) { // Close
        this.close(1000);
        return;
      } else if (opcode === 0x9) { // Ping
        this._sendFrame(0x0a, payload);
      } else if (opcode === 0x0a) { // Pong
        this.alive = true;
      } else if (opcode === 0x1 || opcode === 0x0) { // Text or continuation
        if (opcode === 0x1) {
          this.fragOpcode = 0x1;
          this.fragments = [payload];
        } else if (this.fragOpcode === 0x1) {
          this.fragments.push(payload);
        }
        const total = this.fragments.reduce((s, b) => s + b.length, 0);
        if (total > MAX_WS_PAYLOAD) {
          this.close(1009);
          return;
        }
        if (fin && this.fragOpcode === 0x1) {
          const full = Buffer.concat(this.fragments);
          this.fragments = [];
          this.fragOpcode = 0;
          if (this.onMessage) this.onMessage(full.toString("utf8"));
        }
      }
    }
  }

  _sendFrame(opcode, payload) {
    if (this.closed || this.socket.destroyed) return;
    const len = payload.length;
    let header;
    if (len < 126) {
      header = Buffer.allocUnsafe(2);
      header[0] = 0x80 | opcode;
      header[1] = len;
    } else if (len < 65536) {
      header = Buffer.allocUnsafe(4);
      header[0] = 0x80 | opcode;
      header[1] = 126;
      header.writeUInt16BE(len, 2);
    } else {
      header = Buffer.allocUnsafe(10);
      header[0] = 0x80 | opcode;
      header[1] = 127;
      header.writeUInt32BE(0, 2);
      header.writeUInt32BE(len, 6);
    }
    try {
      this.socket.write(Buffer.concat([header, payload]));
    } catch (_) {
      this._cleanup();
    }
  }

  sendJSON(obj) {
    if (this.closed) return;
    this._sendFrame(0x1, Buffer.from(JSON.stringify(obj), "utf8"));
  }

  ping() {
    this._sendFrame(0x9, Buffer.alloc(0));
  }

  close(code = 1000) {
    if (this.closed) return;
    try {
      const payload = Buffer.allocUnsafe(2);
      payload.writeUInt16BE(code, 0);
      this._sendFrame(0x8, payload);
    } catch (_) {}
    this._cleanup();
  }

  _cleanup() {
    if (this.closed) return;
    this.closed = true;
    try { this.socket.destroy(); } catch (_) {}
    if (this.onClose) this.onClose();
  }
}

// =========================================================================
// AUTHORITATIVE CHESS ROOMS
// =========================================================================
const rooms = new Map(); // roomId -> Room

function createRoom({ colorPref = "w", baseSeconds = 300, incSeconds = 0 } = {}) {
  if (rooms.size >= MAX_ROOMS) {
    // Evict oldest idle room
    let oldestId = null, oldestTs = Infinity;
    for (const [id, r] of rooms) {
      if (r.lastActive < oldestTs) { oldestTs = r.lastActive; oldestId = id; }
    }
    if (oldestId) rooms.delete(oldestId);
  }

  let id = generateRoomId();
  while (rooms.has(id)) id = generateRoomId();

  const validTimes = [0, 60, 180, 300, 600, 900, 1800];
  const base = validTimes.includes(baseSeconds) ? baseSeconds : 300;
  const inc = [0, 1, 2, 3, 5, 10].includes(incSeconds) ? incSeconds : 0;

  let creatorColor = colorPref;
  if (creatorColor !== "w" && creatorColor !== "b") {
    creatorColor = crypto.randomInt(0, 2) === 0 ? "w" : "b";
  }

  const room = {
    id,
    createdAt: Date.now(),
    lastActive: Date.now(),
    creatorColor,
    baseMs: base * 1000,
    incMs: inc * 1000,
    state: Chess.createEmptyState(),
    positionCounts: new Map(),
    history: [], // { uci, san, from, to, color, piece, captured, fenAfter, inCheckSq, evalWhite }
    chat: [], // { id, sender, text, ts }
    seats: {
      w: null, // { token, name, connected, clients: Set<WSClient> }
      b: null
    },
    spectators: new Set(),
    status: "waiting", // waiting | active | over
    result: null, // { reason, winner: "w"|"b"|null }
    clocks: {
      wMs: base * 1000,
      bMs: base * 1000,
      running: false,
      lastTickAt: null
    },
    drawOffer: null, // "w" | "b" | null
    rematchOffer: null, // "w" | "b" | null
    lastEvalWhite: 0
  };

  resetRoomGame(room, true);
  rooms.set(id, room);
  return room;
}

function resetRoomGame(room, isInitial = false) {
  Chess.loadFEN(room.state, Chess.START_FEN);
  room.positionCounts = new Map();
  room.positionCounts.set(Chess.posKey(room.state), 1);
  room.history = [];
  room.result = null;
  room.drawOffer = null;
  room.rematchOffer = null;
  room.lastEvalWhite = 0;
  room.clocks.wMs = room.baseMs;
  room.clocks.bMs = room.baseMs;
  room.clocks.running = false;
  room.clocks.lastTickAt = null;
  room.lastActive = Date.now();
  if (!isInitial) {
    room.status = (room.seats.w && room.seats.b) ? "active" : "waiting";
  }
}

function syncClocks(room) {
  if (!room.clocks.running || room.baseMs === 0 || room.status !== "active") {
    room.clocks.lastTickAt = Date.now();
    return false;
  }
  const now = Date.now();
  const elapsed = Math.max(0, now - (room.clocks.lastTickAt || now));
  room.clocks.lastTickAt = now;

  if (room.state.turn === Chess.WHITE) {
    room.clocks.wMs = Math.max(0, room.clocks.wMs - elapsed);
    if (room.clocks.wMs === 0) {
      room.status = "over";
      room.clocks.running = false;
      room.result = { reason: "timeout", winner: "b" };
      return true;
    }
  } else {
    room.clocks.bMs = Math.max(0, room.clocks.bMs - elapsed);
    if (room.clocks.bMs === 0) {
      room.status = "over";
      room.clocks.running = false;
      room.result = { reason: "timeout", winner: "w" };
      return true;
    }
  }
  return false;
}

function serializeRoom(room) {
  const turn = room.state.turn === Chess.WHITE ? "w" : "b";
  const inChk = Chess.inCheck(room.state, room.state.turn);
  const checkSq = inChk ? (room.state.turn === Chess.WHITE ? room.state.wKingSq : room.state.bKingSq) : -1;

  return {
    type: "state",
    roomId: room.id,
    status: room.status,
    fen: Chess.exportFEN(room.state),
    turn,
    inCheck: inChk,
    checkSq,
    history: room.history,
    chat: room.chat.slice(-60),
    result: room.result,
    baseMs: room.baseMs,
    incMs: room.incMs,
    clocks: {
      wMs: Math.round(room.clocks.wMs),
      bMs: Math.round(room.clocks.bMs),
      running: room.clocks.running,
      serverNow: Date.now()
    },
    seats: {
      w: room.seats.w ? { name: room.seats.w.name, connected: room.seats.w.connected } : null,
      b: room.seats.b ? { name: room.seats.b.name, connected: room.seats.b.connected } : null
    },
    spectatorCount: room.spectators.size,
    drawOffer: room.drawOffer,
    rematchOffer: room.rematchOffer,
    evalWhite: room.lastEvalWhite
  };
}

function broadcastRoom(room) {
  const payload = serializeRoom(room);
  for (const color of ["w", "b"]) {
    const seat = room.seats[color];
    if (seat) {
      for (const client of seat.clients) client.sendJSON(payload);
    }
  }
  for (const client of room.spectators) client.sendJSON(payload);
}

function safeName(raw, fallback) {
  const s = String(raw || "").trim().replace(/\s+/g, " ").slice(0, 24);
  return s || fallback;
}

function safeChatText(raw) {
  return String(raw || "").trim().slice(0, 240);
}

function handleJoin(client, msg, ctx) {
  const roomId = normalizeRoomId(msg.roomId);
  const room = rooms.get(roomId);
  if (!room) {
    client.sendJSON({ type: "error", code: "room_not_found", message: "الغرفة غير موجودة أو انتهت صلاحيتها." });
    return;
  }

  // Detach from any previous room
  leaveCurrentRoom(client, ctx);

  room.lastActive = Date.now();
  const reqToken = typeof msg.token === "string" ? msg.token : "";
  const reqName = safeName(msg.name, "");

  let role = "spectator";
  let token = "";

  // 1. Reconnect via token
  if (reqToken && room.seats.w && room.seats.w.token === reqToken) {
    role = "w";
    token = reqToken;
  } else if (reqToken && room.seats.b && room.seats.b.token === reqToken) {
    role = "b";
    token = reqToken;
  }
  // 2. Claim creator's preferred seat if empty
  else if (!room.seats[room.creatorColor] && !room.seats[room.creatorColor === "w" ? "b" : "w"]) {
    role = room.creatorColor;
    token = generateToken();
    room.seats[role] = {
      token,
      name: reqName || "المضيف",
      connected: true,
      clients: new Set()
    };
  }
  // 3. Claim the remaining open seat
  else if (!room.seats.w) {
    role = "w";
    token = generateToken();
    room.seats.w = {
      token,
      name: reqName || "ضيف",
      connected: true,
      clients: new Set()
    };
  } else if (!room.seats.b) {
    role = "b";
    token = generateToken();
    room.seats.b = {
      token,
      name: reqName || "ضيف",
      connected: true,
      clients: new Set()
    };
  }

  if (role === "w" || role === "b") {
    const seat = room.seats[role];
    if (reqName) seat.name = reqName;
    seat.connected = true;
    seat.clients.add(client);
    if (room.seats.w && room.seats.b && room.status === "waiting") {
      room.status = "active";
    }
  } else {
    room.spectators.add(client);
  }

  ctx.room = room;
  ctx.role = role;
  ctx.lastChatAt = 0;

  client.sendJSON({ type: "joined", roomId: room.id, role, token });
  broadcastRoom(room);
}

function leaveCurrentRoom(client, ctx) {
  const room = ctx.room;
  if (!room) return;
  if (ctx.role === "w" || ctx.role === "b") {
    const seat = room.seats[ctx.role];
    if (seat) {
      seat.clients.delete(client);
      seat.connected = seat.clients.size > 0;
    }
  } else {
    room.spectators.delete(client);
  }
  ctx.room = null;
  ctx.role = null;
  if (rooms.has(room.id)) {
    room.lastActive = Date.now();
    broadcastRoom(room);
  }
}

function handleWSMessage(client, rawText, ctx) {
  let msg;
  try {
    msg = JSON.parse(rawText);
  } catch (_) {
    return;
  }
  if (!msg || typeof msg !== "object" || typeof msg.type !== "string") return;

  if (msg.type === "join") {
    handleJoin(client, msg, ctx);
    return;
  }

  if (msg.type === "ping") {
    client.sendJSON({ type: "pong", serverNow: Date.now() });
    return;
  }

  const room = ctx.room;
  if (!room || !rooms.has(room.id)) {
    client.sendJSON({ type: "error", code: "not_in_room", message: "لست متصلاً بأي غرفة." });
    return;
  }
  room.lastActive = Date.now();

  if (msg.type === "chat") {
    const now = Date.now();
    if (now - (ctx.lastChatAt || 0) < 350) return;
    ctx.lastChatAt = now;
    const text = safeChatText(msg.text);
    if (!text) return;
    const sender = (ctx.role === "w" || ctx.role === "b")
      ? (room.seats[ctx.role]?.name || (ctx.role === "w" ? "الأبيض" : "الأسود"))
      : "مشاهد";
    room.chat.push({
      id: `${now}-${crypto.randomInt(1000)}`,
      role: ctx.role,
      sender,
      text,
      ts: now
    });
    if (room.chat.length > 80) room.chat.shift();
    broadcastRoom(room);
    return;
  }

  // Player-only actions below
  if (ctx.role !== "w" && ctx.role !== "b") {
    client.sendJSON({ type: "error", code: "spectator", message: "أنت تشاهد المباراة فقط." });
    return;
  }
  const myColor = ctx.role;
  const oppColor = myColor === "w" ? "b" : "w";

  if (msg.type === "move") {
    if (room.status !== "active") return;
    const timedOut = syncClocks(room);
    if (timedOut) { broadcastRoom(room); return; }

    const turnColor = room.state.turn === Chess.WHITE ? "w" : "b";
    if (turnColor !== myColor) {
      client.sendJSON({ type: "error", code: "not_your_turn", message: "ليس دورك الآن." });
      return;
    }

    const mv = Chess.findMoveByUCI(room.state, msg.uci);
    if (!mv) {
      client.sendJSON({ type: "error", code: "illegal_move", message: "نقلة غير قانونية." });
      client.sendJSON(serializeRoom(room));
      return;
    }

    const legal = Chess.generateLegalMoves(room.state, false);
    const san = Chess.moveToSAN(room.state, mv, legal);
    const uci = Chess.moveToUCI(mv);
    const from = Chess.mFrom(mv), to = Chess.mTo(mv), flags = Chess.mFlags(mv);
    const piece = room.state.board[from];
    const side = room.state.turn;
    const captured = (flags & Chess.FLAG_EP) ? (side === Chess.WHITE ? Chess.BP : Chess.WP) : room.state.board[to];

    Chess.makeMove(room.state, mv);
    const pk = Chess.posKey(room.state);
    room.positionCounts.set(pk, (room.positionCounts.get(pk) || 0) + 1);

    // Apply increment & start clocks after White's first move
    if (room.baseMs > 0) {
      if (room.history.length === 0) {
        room.clocks.running = true;
        room.clocks.lastTickAt = Date.now();
      } else {
        if (myColor === "w") room.clocks.wMs += room.incMs;
        else room.clocks.bMs += room.incMs;
      }
    }

    const statusInfo = Chess.getGameStatus(room.state, room.positionCounts);
    const checkSq = statusInfo.inCheck ? (room.state.turn === Chess.WHITE ? room.state.wKingSq : room.state.bKingSq) : -1;
    const staticEval = Chess.evaluate(room.state);
    room.lastEvalWhite = room.state.turn === Chess.WHITE ? staticEval : -staticEval;

    room.history.push({
      uci, san, from, to,
      color: myColor,
      piece, captured,
      fenAfter: Chess.exportFEN(room.state),
      inCheckSq: checkSq,
      evalWhite: room.lastEvalWhite
    });

    room.drawOffer = null;
    if (statusInfo.over) {
      room.status = "over";
      room.clocks.running = false;
      room.result = { reason: statusInfo.reason, winner: statusInfo.winner };
      if (statusInfo.reason === "checkmate") {
        room.lastEvalWhite = statusInfo.winner === "w" ? 9999 : -9999;
      }
    }

    broadcastRoom(room);
    return;
  }

  if (msg.type === "resign") {
    if (room.status !== "active") return;
    room.status = "over";
    room.clocks.running = false;
    room.drawOffer = null;
    room.result = { reason: "resign", winner: oppColor };
    broadcastRoom(room);
    return;
  }

  if (msg.type === "offer_draw") {
    if (room.status !== "active") return;
    room.drawOffer = myColor;
    broadcastRoom(room);
    return;
  }

  if (msg.type === "accept_draw") {
    if (room.status !== "active" || room.drawOffer !== oppColor) return;
    room.status = "over";
    room.clocks.running = false;
    room.drawOffer = null;
    room.result = { reason: "agreement", winner: null };
    broadcastRoom(room);
    return;
  }

  if (msg.type === "decline_draw") {
    if (room.drawOffer === oppColor) {
      room.drawOffer = null;
      broadcastRoom(room);
    }
    return;
  }

  if (msg.type === "request_rematch") {
    if (room.status !== "over") return;
    if (room.rematchOffer === oppColor) {
      // Swap seats so players alternate White/Black!
      const oldW = room.seats.w;
      const oldB = room.seats.b;
      room.seats.w = oldB;
      room.seats.b = oldW;
      // Update role on connected clients & notify each of their new color
      if (room.seats.w) {
        for (const c of room.seats.w.clients) {
          const cCtx = clientContexts.get(c);
          if (cCtx) cCtx.role = "w";
          c.sendJSON({ type: "joined", roomId: room.id, role: "w", token: room.seats.w.token });
        }
      }
      if (room.seats.b) {
        for (const c of room.seats.b.clients) {
          const cCtx = clientContexts.get(c);
          if (cCtx) cCtx.role = "b";
          c.sendJSON({ type: "joined", roomId: room.id, role: "b", token: room.seats.b.token });
        }
      }
      resetRoomGame(room, false);
      broadcastRoom(room);
    } else {
      room.rematchOffer = myColor;
      broadcastRoom(room);
    }
    return;
  }

  if (msg.type === "decline_rematch") {
    if (room.rematchOffer === oppColor) {
      room.rematchOffer = null;
      broadcastRoom(room);
    }
  }
}

const clientContexts = new WeakMap();
const allClients = new Set();

// =========================================================================
// HTTP SERVER
// =========================================================================
function readBodyJSON(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 8192) { req.destroy(); reject(new Error("too_large")); }
    });
    req.on("end", () => {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); }
      catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

function sendJSON(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const p = url.pathname;

  // API routes
  if (p === "/api/health" && req.method === "GET") {
    return sendJSON(res, 200, {
      ok: true,
      mode: "server",
      rooms: rooms.size,
      clients: allClients.size
    });
  }

  if (p === "/api/rooms" && req.method === "POST") {
    try {
      const body = await readBodyJSON(req);
      const room = createRoom({
        colorPref: body.colorPref,
        baseSeconds: Number(body.baseSeconds),
        incSeconds: Number(body.incSeconds)
      });
      return sendJSON(res, 201, { roomId: room.id });
    } catch (_) {
      return sendJSON(res, 400, { error: "invalid_request" });
    }
  }

  const roomApiMatch = p.match(/^\/api\/rooms\/([A-Za-z0-9]+)$/);
  if (roomApiMatch && req.method === "GET") {
    const id = normalizeRoomId(roomApiMatch[1]);
    const room = rooms.get(id);
    if (!room) return sendJSON(res, 404, { exists: false });
    return sendJSON(res, 200, {
      exists: true,
      roomId: room.id,
      status: room.status,
      baseMs: room.baseMs,
      incMs: room.incMs,
      openSeats: (room.seats.w ? 0 : 1) + (room.seats.b ? 0 : 1)
    });
  }

  // Pretty invite link: /room/ABCDEF serves public/index.html
  let filePath;
  if (p === "/" || /^\/room\/[A-Za-z0-9]+\/?$/.test(p)) {
    filePath = path.join(PUBLIC_DIR, "index.html");
  } else {
    const safeRel = path.normalize(p).replace(/^(\.\.(\/|\\|$))+/, "");
    filePath = path.join(PUBLIC_DIR, safeRel);
  }

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-store" : "public, max-age=3600"
    });
    res.end(content);
  });
});

// WebSocket Upgrade
server.on("upgrade", (req, socket) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname !== "/ws") {
    socket.destroy();
    return;
  }
  const key = req.headers["sec-websocket-key"];
  const upgrade = (req.headers["upgrade"] || "").toLowerCase();
  if (!key || upgrade !== "websocket") {
    socket.destroy();
    return;
  }

  const accept = crypto.createHash("sha1").update(key + WS_MAGIC).digest("base64");
  socket.write(
    "HTTP/1.1 101 Switching Protocols\r\n" +
    "Upgrade: websocket\r\n" +
    "Connection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
  );

  const client = new WSClient(socket);
  const ctx = { room: null, role: null, lastChatAt: 0 };
  clientContexts.set(client, ctx);
  allClients.add(client);

  client.onMessage = (text) => handleWSMessage(client, text, ctx);
  client.onClose = () => {
    allClients.delete(client);
    leaveCurrentRoom(client, ctx);
  };
});

// Periodic clock timeout check (250ms)
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.status === "active" && room.clocks.running && room.baseMs > 0) {
      if (syncClocks(room)) {
        broadcastRoom(room);
      }
    }
  }
}, 250).unref();

// Heartbeat & stale room cleanup (25s)
setInterval(() => {
  for (const client of allClients) {
    if (!client.alive) {
      client.close(1001);
      continue;
    }
    client.alive = false;
    client.ping();
  }
  const now = Date.now();
  for (const [id, room] of rooms) {
    const hasConnected =
      (room.seats.w && room.seats.w.connected) ||
      (room.seats.b && room.seats.b.connected) ||
      room.spectators.size > 0;
    if (hasConnected) continue;
    const ttl = room.status === "over" ? ROOM_DONE_TTL_MS : ROOM_IDLE_TTL_MS;
    if (now - room.lastActive > ttl) {
      rooms.delete(id);
    }
  }
}, 25000).unref();

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Online Chess server listening on http://localhost:${PORT}`);
});
