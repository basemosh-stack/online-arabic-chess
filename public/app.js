(function () {
  "use strict";

  const C = window.ChessEngine;
  if (!C) {
    console.error("ChessEngine failed to load");
    return;
  }

  // =========================================================================
  // STAUNTON SVG PIECES
  // =========================================================================
  const SVG_PATHS = {
    [C.WP]: `<path d="M22.5,9 C20.29,9 18.5,10.79 18.5,13 C18.5,13.89 18.79,14.71 19.28,15.38 C17.33,16.5 16,18.59 16,21 C16,23.03 16.94,24.84 18.41,26.03 C15.41,27.09 11,31.58 11,39.5 L34,39.5 C34,31.58 29.59,27.09 26.59,26.03 C28.06,24.84 29,23.03 29,21 C29,18.59 27.67,16.5 25.72,15.38 C26.21,14.71 26.5,13.89 26.5,13 C26.5,10.79 24.71,9 22.5,9 Z" fill="#fbfaf6" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    [C.WN]: `<g fill="none" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22,10 C32.5,11 38.5,18 38,39 L15,39 C15,30 25,32.5 23,18" fill="#fbfaf6"/><path d="M24,18 C24.38,20.91 18.45,25.37 16,27 C13,29 13.18,31.34 11,31 C9.958,30.06 12.41,27.96 11,28 C10,28 11.19,29.23 10,30 C9,30 5.997,31 6,26 C6,24 12,14 12,14 C12,14 13.89,12.1 14,10.5 C13.27,9.506 13.5,8.5 13.5,7.5 C14.5,6.5 16.5,10 16.5,10 L18.5,10 C18.5,10 19.28,8.008 21,7 C22,7 22,10 22,10" fill="#fbfaf6"/><circle cx="9.2" cy="25.5" r="0.7" fill="#1e1c1a" stroke="none"/><path d="M14.933,15.75 A0.5,1.5 30 1 1 14.067,15.25 A0.5,1.5 30 1 1 14.933,15.75 Z" fill="#1e1c1a" stroke="none"/></g>`,
    [C.WB]: `<g fill="none" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#fbfaf6"><path d="M9,36 C12.39,35.03 19.11,36.43 22.5,34 C25.89,36.43 32.61,35.03 36,36 C36,36 37.65,36.54 39,38 C38.32,38.97 37.35,38.99 36,38.5 C32.61,37.53 25.89,38.96 22.5,37.5 C19.11,38.96 12.39,37.53 9,38.5 C7.646,38.99 6.677,38.97 6,38 C7.354,36.06 9,36 9,36 Z"/><path d="M15,32 C17.5,34.5 27.5,34.5 30,32 C30.5,30.5 30,30 30,30 C30,27.5 27.5,26 27.5,26 C33,24.5 33.5,14.5 22.5,10.5 C11.5,14.5 12,24.5 17.5,26 C17.5,26 15,27.5 15,30 C15,30 14.5,30.5 15,32 Z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5,26 L27.5,26 M15,30 L30,30 M22.5,15.5 L22.5,20.5 M20,18 L25,18" stroke-linejoin="miter"/></g>`,
    [C.WR]: `<g fill="#fbfaf6" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9,39 L36,39 L36,36 L9,36 L9,39 Z"/><path d="M12,36 L12,32 L33,32 L33,36 L12,36 Z"/><path d="M11,14 L11,9 L15,9 L15,11 L20,11 L20,9 L25,9 L25,11 L30,11 L30,9 L34,9 L34,14"/><path d="M34,14 L31,17 L14,17 L11,14"/><path d="M31,17 L31,29.5 L14,29.5 L14,17"/><path d="M31,29.5 L32.5,32 L12.5,32 L14,29.5"/><path d="M11,14 L34,14" fill="none" stroke-linejoin="miter"/></g>`,
    [C.WQ]: `<g fill="#fbfaf6" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9,26 C17.5,24.5 30,24.5 36,26 L38.5,13.5 L31,25 L30.7,10.9 L25.5,24.5 L22.5,10 L19.5,24.5 L14.3,10.9 L14,25 L6.5,13.5 L9,26 Z"/><path d="M9,26 C9,28 10.5,28 11.5,30 C12.5,31.5 12.5,31 12,33.5 C10.5,34.5 10.5,36 10.5,36 C9,37.5 11,38.5 11,38.5 C17.5,39.5 27.5,39.5 34,38.5 C34,38.5 35.5,37.5 34,36 C34,36 34.5,34.5 33,33.5 C32.5,31 32.5,31.5 33.5,30 C34.5,28 36,28 36,26 C27.5,24.5 17.5,24.5 9,26 Z"/><path d="M11.5,30 C15,29 30,29 33.5,30 M12,33.5 C18,32.5 27,32.5 33,33.5" fill="none"/></g>`,
    [C.WK]: `<g fill="none" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5,11.63 L22.5,6 M20,8 L25,8" stroke-linejoin="miter"/><path d="M22.5,25 C22.5,25 27,17.5 25.5,14.5 C25.5,14.5 24.5,12 22.5,12 C20.5,12 19.5,14.5 19.5,14.5 C18,17.5 22.5,25 22.5,25" fill="#fbfaf6"/><path d="M11.5,37 C17,40.5 27,40.5 32.5,37 L32.5,30 C32.5,30 41.5,25.5 38.5,19.5 C34.5,13 25,16 22.5,23.5 L22.5,27 L22.5,23.5 C19,16 9.5,13 6.5,19.5 C3.5,25.5 11.5,29.5 11.5,29.5 L11.5,37 Z" fill="#fbfaf6"/><path d="M11.5,30 C17,27 27,27 32.5,30 M11.5,33.5 C17,30.5 27,30.5 32.5,33.5 M11.5,37 C17,34 27,34 32.5,37"/></g>`,
    [C.BP]: `<path d="M22.5,9 C20.29,9 18.5,10.79 18.5,13 C18.5,13.89 18.79,14.71 19.28,15.38 C17.33,16.5 16,18.59 16,21 C16,23.03 16.94,24.84 18.41,26.03 C15.41,27.09 11,31.58 11,39.5 L34,39.5 C34,31.58 29.59,27.09 26.59,26.03 C28.06,24.84 29,23.03 29,21 C29,18.59 27.67,16.5 25.72,15.38 C26.21,14.71 26.5,13.89 26.5,13 C26.5,10.79 24.71,9 22.5,9 Z" fill="#23201e" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    [C.BN]: `<g fill="none" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22,10 C32.5,11 38.5,18 38,39 L15,39 C15,30 25,32.5 23,18" fill="#23201e"/><path d="M24,18 C24.38,20.91 18.45,25.37 16,27 C13,29 13.18,31.34 11,31 C9.958,30.06 12.41,27.96 11,28 C10,28 11.19,29.23 10,30 C9,30 5.997,31 6,26 C6,24 12,14 12,14 C12,14 13.89,12.1 14,10.5 C13.27,9.506 13.5,8.5 13.5,7.5 C14.5,6.5 16.5,10 16.5,10 L18.5,10 C18.5,10 19.28,8.008 21,7 C22,7 22,10 22,10" fill="#23201e"/><circle cx="9.2" cy="25.5" r="0.8" fill="#ece8df" stroke="none"/><path d="M14.933,15.75 A0.5,1.5 30 1 1 14.067,15.25 A0.5,1.5 30 1 1 14.933,15.75 Z" fill="#ece8df" stroke="none"/><path d="M24.55,10.4 L24.1,11.85 L24.6,12 C27.75,13 30.25,14.49 32.5,18.75 C34.75,23.01 35.75,29.06 35.25,39 L35.2,39.5 L37.45,39.5 L37.5,39 C38,28.94 36.62,22.15 34.25,17.66 C31.88,13.17 28.46,11.02 25.06,10.5 Z" fill="#ece8df" stroke="none" opacity="0.72"/></g>`,
    [C.BB]: `<g fill="none" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#23201e"><path d="M9,36 C12.39,35.03 19.11,36.43 22.5,34 C25.89,36.43 32.61,35.03 36,36 C36,36 37.65,36.54 39,38 C38.32,38.97 37.35,38.99 36,38.5 C32.61,37.53 25.89,38.96 22.5,37.5 C19.11,38.96 12.39,37.53 9,38.5 C7.646,38.99 6.677,38.97 6,38 C7.354,36.06 9,36 9,36 Z"/><path d="M15,32 C17.5,34.5 27.5,34.5 30,32 C30.5,30.5 30,30 30,30 C30,27.5 27.5,26 27.5,26 C33,24.5 33.5,14.5 22.5,10.5 C11.5,14.5 12,24.5 17.5,26 C17.5,26 15,27.5 15,30 C15,30 14.5,30.5 15,32 Z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5,26 L27.5,26 M15,30 L30,30 M22.5,15.5 L22.5,20.5 M20,18 L25,18" stroke="#ece8df" stroke-linejoin="miter"/></g>`,
    [C.BR]: `<g fill="#23201e" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9,39 L36,39 L36,36 L9,36 L9,39 Z"/><path d="M12.5,32 L14,29.5 L31,29.5 L32.5,32 L12.5,32 Z"/><path d="M12,36 L12,32 L33,32 L33,36 L12,36 Z"/><path d="M14,29.5 L14,16.5 L31,16.5 L31,29.5 L14,29.5 Z"/><path d="M14,16.5 L11,14 L34,14 L31,16.5 L14,16.5 Z"/><path d="M11,14 L11,9 L15,9 L15,11 L20,11 L20,9 L25,9 L25,11 L30,11 L30,9 L34,9 L34,14 L11,14 Z"/><path d="M12,35.5 L33,35.5 M13,31.5 L32,31.5 M14,29.5 L31,29.5 M14,16.5 L31,16.5 M11,14 L34,14" fill="none" stroke="#ece8df" stroke-width="1.1"/></g>`,
    [C.BQ]: `<g fill="#23201e" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9,26 C17.5,24.5 30,24.5 36,26 L38.5,13.5 L31,25 L30.7,10.9 L25.5,24.5 L22.5,10 L19.5,24.5 L14.3,10.9 L14,25 L6.5,13.5 L9,26 Z"/><path d="M9,26 C9,28 10.5,28 11.5,30 C12.5,31.5 12.5,31 12,33.5 C10.5,34.5 10.5,36 10.5,36 C9,37.5 11,38.5 11,38.5 C17.5,39.5 27.5,39.5 34,38.5 C34,38.5 35.5,37.5 34,36 C34,36 34.5,34.5 33,33.5 C32.5,31 32.5,31.5 33.5,30 C34.5,28 36,28 36,26 C27.5,24.5 17.5,24.5 9,26 Z"/><path d="M11,38.5 A35,35 1 0 0 34,38.5" fill="none"/><path d="M11,29 A35,35 1 0 1 34,29 M12.5,31.5 L32.5,31.5 M11.5,34.5 A35,35 1 0 0 33.5,34.5 M10.5,36.8 A35,35 1 0 0 34.5,36.8" fill="none" stroke="#ece8df" stroke-width="1.1"/></g>`,
    [C.BK]: `<g fill="none" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5,11.63 L22.5,6 M20,8 L25,8" stroke-linejoin="miter"/><path d="M22.5,25 C22.5,25 27,17.5 25.5,14.5 C25.5,14.5 24.5,12 22.5,12 C20.5,12 19.5,14.5 19.5,14.5 C18,17.5 22.5,25 22.5,25" fill="#23201e"/><path d="M11.5,37 C17,40.5 27,40.5 32.5,37 L32.5,30 C32.5,30 41.5,25.5 38.5,19.5 C34.5,13 25,16 22.5,23.5 L22.5,27 L22.5,23.5 C19,16 9.5,13 6.5,19.5 C3.5,25.5 11.5,29.5 11.5,29.5 L11.5,37 Z" fill="#23201e"/><path d="M20,8 L25,8" stroke="#11100e"/><path d="M32,29.5 C32,29.5 40.5,25.5 38.03,19.85 C34.15,14 25,18 22.5,24.5 L22.5,26.6 L22.5,24.5 C20,18 10.85,14 6.97,19.85 C4.5,25.5 13,29.5 13,29.5" stroke="#ece8df" stroke-width="1.15"/><path d="M11.5,30 C17,27 27,27 32.5,30 M11.5,33.5 C17,30.5 27,30.5 32.5,33.5 M11.5,37 C17,34 27,34 32.5,37" stroke="#ece8df" stroke-width="1.15"/></g>`
  };

  function pieceSVG(piece) {
    return `<svg viewBox="0 0 45 45" aria-hidden="true">${SVG_PATHS[piece] || ""}</svg>`;
  }

  // =========================================================================
  // AUDIO (Subtle Wooden Clicks)
  // =========================================================================
  let soundOn = true;
  let audioCtx = null;

  function playSound(kind) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const tap = (f0, f1, dur, gain, delay = 0, type = "sine") => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now + delay);
        osc.frequency.exponentialRampToValueAtTime(f1, now + delay + dur);
        g.gain.setValueAtTime(gain, now + delay);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur);
      };
      if (kind === "move") tap(260, 120, 0.065, 0.16);
      else if (kind === "capture") { tap(340, 80, 0.09, 0.24); tap(180, 65, 0.06, 0.14, 0.02); }
      else if (kind === "castle") { tap(250, 115, 0.06, 0.14); tap(290, 130, 0.06, 0.16, 0.08); }
      else if (kind === "check") { tap(560, 420, 0.11, 0.16, 0, "triangle"); tap(740, 560, 0.14, 0.12, 0.07, "triangle"); }
      else if (kind === "gameover") { tap(440, 440, 0.15, 0.14); tap(554, 554, 0.16, 0.14, 0.12); tap(659, 659, 0.28, 0.16, 0.24); }
      else if (kind === "notify") { tap(620, 740, 0.08, 0.1); }
    } catch (_) {}
  }

  // =========================================================================
  // COMPRESSION HELPERS FOR SERVERLESS WEBRTC INVITE CODES
  // =========================================================================
  function bytesToB64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64UrlToBytes(str) {
    const pad = "=".repeat((4 - (str.length % 4)) % 4);
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  async function encodeSignal(obj) {
    const jsonBytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream !== "undefined") {
      const cs = new CompressionStream("deflate-raw");
      const w = cs.writable.getWriter();
      w.write(jsonBytes); w.close();
      const buf = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return "Z1." + bytesToB64Url(buf);
    }
    return "J1." + bytesToB64Url(jsonBytes);
  }
  async function decodeSignal(code) {
    const clean = String(code || "").trim();
    if (clean.startsWith("Z1.")) {
      const raw = b64UrlToBytes(clean.slice(3));
      const ds = new DecompressionStream("deflate-raw");
      const w = ds.writable.getWriter();
      w.write(raw); w.close();
      const text = await new Response(ds.readable).text();
      return JSON.parse(text);
    }
    if (clean.startsWith("J1.")) {
      const raw = b64UrlToBytes(clean.slice(3));
      return JSON.parse(new TextDecoder().decode(raw));
    }
    throw new Error("invalid_code");
  }

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const $ = (id) => document.getElementById(id);
  const elToast = $("toast");
  const elHeaderStatus = $("header-status");
  const elConnDot = $("conn-dot");
  const elConnText = $("conn-text");
  const elLobby = $("lobby-view");
  const elGame = $("game-view");
  const elBtnHome = $("btn-home");
  const elBoard = $("board");
  const elHintOverlay = $("hint-overlay");
  const elAnimPiece = $("anim-piece");
  const elDragGhost = $("drag-ghost");
  const elInviteBanner = $("invite-banner");
  const elInviteUrl = $("invite-url-input");
  const elRoomCode = $("room-code-badge");
  const elPromoModal = $("promo-modal");
  const elPromoChoices = $("promo-choices");
  const elGameOver = $("gameover-overlay");
  const elReviewBanner = $("review-banner");
  const elOfferBanner = $("offer-banner");
  const elOfferText = $("offer-text");
  const elMovesList = $("moves-list");
  const elChatCard = $("chat-card");
  const elChatMessages = $("chat-messages");
  const elChatInput = $("chat-input");
  const elSpecCount = $("spectator-count");
  const elEvalLabel = $("eval-label");
  const elEvalFill = $("eval-fill");
  const elOpeningName = $("opening-name");

  // Toast helper
  let toastTimer = null;
  function toast(msg, ms = 2400) {
    elToast.textContent = msg;
    elToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.add("hidden"), ms);
  }

  // =========================================================================
  // GLOBAL APP STATE
  // =========================================================================
  const LEVEL_NAMES = ["", "سهل", "متوسط", "قوي", "خبير"];
  const REASON_AR = {
    checkmate: "كش مات!",
    stalemate: "تعادل — طريق مسدود",
    insufficient: "تعادل — مادة غير كافية",
    threefold: "تعادل — تكرار الوضعية 3 مرات",
    fifty: "تعادل — قاعدة الخمسين نقلة",
    timeout: "انتهى الوقت!",
    resign: "انسحاب أحد اللاعبين",
    agreement: "تعادل بالاتفاق"
  };

  let serverAvailable = false;
  let mode = "lobby"; // lobby | online | p2p | ai
  let lobbyColorPref = "w";
  let lobbyTimeBase = 300;
  let lobbyTimeInc = 0;
  let aiLevel = 2;

  // Shared game state
  const game = C.createEmptyState();
  let positionCounts = new Map();
  let currentLegalMoves = [];
  let moveHistory = []; // { uci, san, from, to, color, piece, captured, fenAfter, inCheckSq, evalWhite }
  let myRole = "w"; // "w" | "b" | "spectator"
  let flipped = false;
  let selectedSq = -1;
  let hintMove = 0;
  let viewPly = null;
  let gameStatus = "waiting"; // waiting | active | over
  let gameResult = null; // { reason, winner: "w"|"b"|null }
  let pendingPromotion = null;
  let evalWhite = 0;
  let drawOffer = null; // "w" | "b" | null
  let rematchOffer = null; // "w" | "b" | null
  let seatInfo = { w: { name: "الأبيض", connected: true }, b: { name: "الأسود", connected: true } };
  let chatList = [];
  let lastChatLen = 0;

  // Clock state
  let baseMs = 0;
  let incMs = 0;
  let clockState = { wMs: 0, bMs: 0, running: false, syncedAt: 0 };

  // Online WS state
  let ws = null;
  let wsReconnectTimer = null;
  let currentRoomId = "";
  let currentToken = "";
  let manualLeave = false;

  // P2P WebRTC state
  let pc = null;
  let dc = null;
  let p2pMyName = "أنت";
  let p2pOppName = "صديقك";

  // AI state
  let aiThinking = false;
  let aiTimer = null;

  // Build 64 board squares
  const squareEls = [];
  for (let i = 0; i < 64; i++) {
    const div = document.createElement("div");
    div.className = "square";
    div.dataset.vis = String(i);
    elBoard.appendChild(div);
    squareEls.push(div);
  }

  function visToSq(vis) { return flipped ? 63 - vis : vis; }
  function sqToVis(sq) { return flipped ? 63 - sq : sq; }
  function isLive() { return viewPly === null || viewPly === moveHistory.length; }
  function myColorInt() { return myRole === "b" ? C.BLACK : C.WHITE; }
  function canIMove() {
    if (gameStatus !== "active" || !isLive()) return false;
    if (myRole !== "w" && myRole !== "b") return false;
    if (mode === "ai" && aiThinking) return false;
    return game.turn === myColorInt();
  }

  function getMyName() {
    const v = $("player-name-input").value.trim().slice(0, 24);
    try { localStorage.setItem("chess_player_name", v); } catch (_) {}
    return v;
  }

  function savedName() {
    try { return localStorage.getItem("chess_player_name") || ""; } catch (_) { return ""; }
  }

  function getSavedToken(roomId) {
    try { return localStorage.getItem(`chess_tok_${roomId}`) || ""; } catch (_) { return ""; }
  }

  function saveToken(roomId, tok) {
    try { if (tok) localStorage.setItem(`chess_tok_${roomId}`, tok); } catch (_) {}
  }

  function setConnBadge(state, text) {
    elConnDot.className = "status-dot" + (state === "online" ? " online" : state === "warn" ? " warn" : state === "danger" ? " danger" : "");
    elConnText.textContent = text;
  }

  function showView(name) {
    const isLobby = name === "lobby";
    elLobby.classList.toggle("hidden", !isLobby);
    elGame.classList.toggle("hidden", isLobby);
    elBtnHome.classList.toggle("hidden", isLobby);
  }

  // =========================================================================
  // SERVER DETECTION & URL ROOM PARSING
  // =========================================================================
  function getRoomIdFromURL() {
    const m = location.pathname.match(/^\/room\/([A-Za-z0-9]+)\/?$/);
    if (m) return m[1].toUpperCase();
    const qs = new URLSearchParams(location.search).get("room");
    if (qs) return qs.toUpperCase().replace(/[^A-Z0-9]/g, "");
    return "";
  }

  function roomInviteURL(roomId) {
    return `${location.origin}/room/${roomId}`;
  }

  async function detectServer() {
    if (location.protocol === "file:") {
      serverAvailable = false;
      enableP2POnlyLobby();
      return;
    }
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) throw new Error("bad status");
      const data = await res.json();
      if (data && data.ok && data.mode === "server") {
        serverAvailable = true;
        setConnBadge("online", "متصل بالسيرفر");
        $("p2p-panel").classList.add("hidden");
        $("btn-create-room").classList.remove("hidden");
        $("time-control-field").classList.remove("hidden");
        $("join-room-card").classList.remove("hidden");
        const rid = getRoomIdFromURL();
        if (rid) joinOnlineRoom(rid);
        return;
      }
    } catch (_) {}
    serverAvailable = false;
    enableP2POnlyLobby();
  }

  function enableP2POnlyLobby() {
    setConnBadge("warn", "وضع بدون سيرفر (P2P)");
    $("btn-create-room").classList.add("hidden");
    $("time-control-field").classList.add("hidden");
    $("join-room-card").classList.add("hidden");
    $("p2p-panel").classList.remove("hidden");
    $("create-desc").textContent = "هذا الملف يعمل بشكل مستقل — يمكنك اللعب مع صديقك مباشرة عبر WebRTC أو ضد الذكاء الاصطناعي.";
  }

  // =========================================================================
  // ONLINE WEBSOCKET CLIENT
  // =========================================================================
  async function createOnlineRoom() {
    const btn = $("btn-create-room");
    btn.disabled = true;
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          colorPref: lobbyColorPref,
          baseSeconds: lobbyTimeBase,
          incSeconds: lobbyTimeInc
        })
      });
      if (!res.ok) throw new Error("create failed");
      const data = await res.json();
      joinOnlineRoom(data.roomId);
    } catch (_) {
      toast("تعذّر إنشاء الغرفة — تأكد من الاتصال بالسيرفر");
    } finally {
      btn.disabled = false;
    }
  }

  function joinOnlineRoom(roomId) {
    const cleanId = String(roomId || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!cleanId) { toast("أدخل رمز غرفة صحيح"); return; }

    cleanupConnections();
    manualLeave = false;
    mode = "online";
    currentRoomId = cleanId;
    currentToken = getSavedToken(cleanId);
    lastChatLen = 0;

    // Update browser URL cleanly so user can even copy address bar
    try {
      const targetPath = `/room/${cleanId}`;
      if (location.pathname !== targetPath) history.replaceState(null, "", targetPath);
    } catch (_) {}

    showView("game");
    elChatCard.classList.remove("hidden");
    $("btn-undo").classList.add("hidden");
    $("btn-hint").classList.add("hidden");
    $("btn-draw").classList.remove("hidden");
    $("btn-resign").classList.remove("hidden");
    $("btn-copy-link-side").classList.remove("hidden");
    setupInviteShareUI(cleanId);

    connectWS();
  }

  function setupInviteShareUI(roomId) {
    const url = roomInviteURL(roomId);
    elRoomCode.textContent = roomId;
    elInviteUrl.value = url;
    const shareText = encodeURIComponent(`تحدّاني في مباراة شطرنج مباشرة! افتح الرابط للعب:\n${url}`);
    $("btn-share-wa").href = `https://wa.me/?text=${shareText}`;
    $("btn-share-tg").href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent("تحدّاني في مباراة شطرنج!")}`;
    $("btn-share-native").classList.toggle("hidden", !navigator.share);
  }

  function connectWS() {
    if (manualLeave || mode !== "online") return;
    if (ws) { try { ws.close(); } catch (_) {} }
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${proto}//${location.host}/ws`;
    setConnBadge("warn", "جاري الاتصال...");

    ws = new WebSocket(wsUrl);
    ws.onopen = () => {
      setConnBadge("online", `غرفة ${currentRoomId}`);
      ws.send(JSON.stringify({
        type: "join",
        roomId: currentRoomId,
        token: currentToken,
        name: getMyName() || savedName()
      }));
    };
    ws.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === "joined") {
        const roleChanged = myRole !== msg.role;
        myRole = msg.role;
        if (msg.token) {
          currentToken = msg.token;
          saveToken(currentRoomId, msg.token);
        }
        if (myRole === "b") flipped = true;
        else if (myRole === "w" && roleChanged) flipped = false;
      } else if (msg.type === "state") {
        applyServerState(msg);
      } else if (msg.type === "error") {
        toast(msg.message || "حدث خطأ");
        if (msg.code === "room_not_found") {
          manualLeave = true;
          goHome();
        }
      }
    };
    ws.onclose = () => {
      if (manualLeave || mode !== "online") return;
      setConnBadge("danger", "انقطع الاتصال — إعادة...");
      if (wsReconnectTimer) clearTimeout(wsReconnectTimer);
      wsReconnectTimer = setTimeout(connectWS, 1500);
    };
  }

  function applyServerState(s) {
    const prevMoveCount = moveHistory.length;
    const prevStatus = gameStatus;

    C.loadFEN(game, s.fen);
    currentLegalMoves = C.generateLegalMoves(game, false);
    moveHistory = s.history || [];
    gameStatus = s.status;
    gameResult = s.result;
    baseMs = s.baseMs || 0;
    incMs = s.incMs || 0;
    clockState = {
      wMs: s.clocks.wMs,
      bMs: s.clocks.bMs,
      running: s.clocks.running,
      syncedAt: performance.now()
    };
    seatInfo = {
      w: s.seats.w || { name: "في انتظار لاعب...", connected: false },
      b: s.seats.b || { name: "في انتظار لاعب...", connected: false }
    };
    drawOffer = s.drawOffer;
    rematchOffer = s.rematchOffer;
    evalWhite = s.evalWhite || 0;
    chatList = s.chat || [];
    elSpecCount.textContent = s.spectatorCount > 0 ? `${s.spectatorCount} مشاهد` : "";

    // Reset review mode when a brand-new move arrives
    if (moveHistory.length !== prevMoveCount) {
      if (viewPly === null || viewPly === prevMoveCount) viewPly = null;
      selectedSq = -1;
      const last = moveHistory[moveHistory.length - 1];
      if (last && prevMoveCount > 0) {
        if (gameStatus === "over") playSound("gameover");
        else if (s.inCheck) playSound("check");
        else if (last.san === "O-O" || last.san === "O-O-O") playSound("castle");
        else if (last.captured) playSound("capture");
        else playSound("move");
      }
      if (moveHistory.length === 0 && prevStatus === "over") {
        elGameOver.classList.add("hidden");
      }
    }

    if (chatList.length > lastChatLen && lastChatLen > 0) {
      const newest = chatList[chatList.length - 1];
      if (newest && newest.role !== myRole) playSound("notify");
    }
    lastChatLen = chatList.length;

    if (prevStatus !== "over" && gameStatus === "over") {
      playSound("gameover");
      showGameOverModal();
    } else if (prevStatus === "waiting" && gameStatus === "active") {
      playSound("notify");
      toast("انضم صديقك — بدأت المباراة!");
    }

    elInviteBanner.classList.toggle("hidden", gameStatus !== "waiting");
    renderAll();
  }

  function wsSend(obj) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(obj));
    }
  }

  // =========================================================================
  // SERVERLESS P2P WEBRTC MODE
  // =========================================================================
  const ICE_CFG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] };

  function waitIceComplete(peerConn) {
    if (peerConn.iceGatheringState === "complete") return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, 4000);
      peerConn.onicegatheringstatechange = () => {
        if (peerConn.iceGatheringState === "complete") { clearTimeout(timer); resolve(); }
      };
    });
  }

  async function p2pHostStart() {
    if (typeof RTCPeerConnection === "undefined") {
      toast("المتصفح لا يدعم WebRTC"); return;
    }
    cleanupConnections();
    p2pMyName = getMyName() || savedName() || "المضيف";
    pc = new RTCPeerConnection(ICE_CFG);
    dc = pc.createDataChannel("chess");
    setupDataChannel(dc);

    let chosenColor = lobbyColorPref;
    if (chosenColor === "random") chosenColor = Math.random() < 0.5 ? "w" : "b";
    myRole = chosenColor;
    flipped = myRole === "b";

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    $("btn-p2p-host").disabled = true;
    $("btn-p2p-host").textContent = "جاري تجهيز كود الدعوة...";
    await waitIceComplete(pc);

    const payload = { sdp: pc.localDescription, color: chosenColor, name: p2pMyName };
    $("p2p-offer-out").value = await encodeSignal(payload);
    $("p2p-offer-wrap").classList.remove("hidden");
    $("btn-p2p-host").textContent = "تم إنشاء كود الدعوة ✓";
    $("btn-p2p-host").disabled = false;
  }

  async function p2pJoinFromOffer() {
    const raw = $("p2p-offer-in").value.trim();
    if (!raw) { toast("الصق كود الدعوة أولاً"); return; }
    try {
      const offerObj = await decodeSignal(raw);
      cleanupConnections();
      p2pMyName = getMyName() || savedName() || "ضيف";
      p2pOppName = offerObj.name || "المضيف";
      myRole = offerObj.color === "w" ? "b" : "w";
      flipped = myRole === "b";

      pc = new RTCPeerConnection(ICE_CFG);
      pc.ondatachannel = (ev) => {
        dc = ev.channel;
        setupDataChannel(dc);
      };

      await pc.setRemoteDescription(offerObj.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      $("btn-p2p-join").disabled = true;
      $("btn-p2p-join").textContent = "جاري تجهيز كود الرد...";
      await waitIceComplete(pc);

      $("p2p-answer-out").value = await encodeSignal({ sdp: pc.localDescription, name: p2pMyName });
      $("p2p-answer-wrap").classList.remove("hidden");
      $("btn-p2p-join").textContent = "تم توليد كود الرد ✓";
      $("btn-p2p-join").disabled = false;
    } catch (_) {
      toast("كود الدعوة غير صالح");
      $("btn-p2p-join").disabled = false;
    }
  }

  async function p2pFinishHandshake() {
    const raw = $("p2p-answer-in").value.trim();
    if (!raw || !pc) { toast("الصق كود الرد أولاً"); return; }
    try {
      const ans = await decodeSignal(raw);
      p2pOppName = ans.name || "صديقك";
      await pc.setRemoteDescription(ans.sdp);
      toast("جاري الربط المباشر مع صديقك...");
    } catch (_) {
      toast("كود الرد غير صالح");
    }
  }

  function setupDataChannel(channel) {
    channel.onopen = () => {
      mode = "p2p";
      baseMs = 0; incMs = 0;
      startLocalBoardGame();
      seatInfo = myRole === "w"
        ? { w: { name: p2pMyName, connected: true }, b: { name: p2pOppName, connected: true } }
        : { w: { name: p2pOppName, connected: true }, b: { name: p2pMyName, connected: true } };
      gameStatus = "active";
      setConnBadge("online", "متصل مباشر (P2P)");
      showView("game");
      elInviteBanner.classList.add("hidden");
      elChatCard.classList.remove("hidden");
      $("btn-undo").classList.add("hidden");
      $("btn-hint").classList.add("hidden");
      $("btn-draw").classList.remove("hidden");
      $("btn-resign").classList.remove("hidden");
      $("btn-copy-link-side").classList.add("hidden");
      playSound("notify");
      toast("تم الاتصال المباشر — بدأت المباراة!");
      renderAll();
    };
    channel.onclose = () => {
      if (mode === "p2p") {
        setConnBadge("danger", "انقطع الاتصال");
        const opp = myRole === "w" ? "b" : "w";
        if (seatInfo[opp]) seatInfo[opp].connected = false;
        renderAll();
      }
    };
    channel.onmessage = (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      handleP2PMessage(msg);
    };
  }

  function p2pSend(obj) {
    if (dc && dc.readyState === "open") dc.send(JSON.stringify(obj));
  }

  function handleP2PMessage(msg) {
    const opp = myRole === "w" ? "b" : "w";
    if (msg.type === "move") {
      const mv = C.findMoveByUCI(game, msg.uci);
      if (mv && game.turn !== myColorInt() && gameStatus === "active") {
        applyLocalMove(mv, true);
      }
    } else if (msg.type === "chat") {
      chatList.push({ role: opp, sender: p2pOppName, text: String(msg.text || "").slice(0, 240) });
      playSound("notify");
      renderChat();
    } else if (msg.type === "resign") {
      gameStatus = "over";
      gameResult = { reason: "resign", winner: myRole };
      playSound("gameover");
      renderAll();
      showGameOverModal();
    } else if (msg.type === "offer_draw") {
      drawOffer = opp;
      renderAll();
    } else if (msg.type === "accept_draw") {
      drawOffer = null;
      gameStatus = "over";
      gameResult = { reason: "agreement", winner: null };
      playSound("gameover");
      renderAll();
      showGameOverModal();
    } else if (msg.type === "decline_draw") {
      drawOffer = null;
      toast("رفض صديقك عرض التعادل");
      renderAll();
    } else if (msg.type === "request_rematch") {
      if (rematchOffer === myRole) {
        p2pResetRematch();
      } else {
        rematchOffer = opp;
        renderAll();
      }
    }
  }

  function p2pResetRematch() {
    myRole = myRole === "w" ? "b" : "w";
    flipped = myRole === "b";
    const tmp = seatInfo.w; seatInfo.w = seatInfo.b; seatInfo.b = tmp;
    startLocalBoardGame();
    gameStatus = "active";
    elGameOver.classList.add("hidden");
    renderAll();
  }

  // =========================================================================
  // LOCAL & AI GAME ENGINE
  // =========================================================================
  function startLocalBoardGame() {
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    aiThinking = false;
    C.loadFEN(game, C.START_FEN);
    positionCounts = new Map([[C.posKey(game), 1]]);
    currentLegalMoves = C.generateLegalMoves(game, false);
    moveHistory = [];
    selectedSq = -1;
    hintMove = 0;
    viewPly = null;
    gameResult = null;
    drawOffer = null;
    rematchOffer = null;
    evalWhite = 0;
    chatList = [];
    lastChatLen = 0;
  }

  function startAIMode() {
    cleanupConnections();
    mode = "ai";
    baseMs = 0; incMs = 0;
    let c = lobbyColorPref;
    if (c === "random") c = Math.random() < 0.5 ? "w" : "b";
    myRole = c;
    flipped = myRole === "b";
    C.clearTT();
    startLocalBoardGame();
    const myName = getMyName() || savedName() || "أنت";
    const aiName = `المنافس الذكي (${LEVEL_NAMES[aiLevel]})`;
    seatInfo = myRole === "w"
      ? { w: { name: myName, connected: true }, b: { name: aiName, connected: true } }
      : { w: { name: aiName, connected: true }, b: { name: myName, connected: true } };
    gameStatus = "active";
    setConnBadge("online", "لعب محلي ضد AI");
    showView("game");
    elInviteBanner.classList.add("hidden");
    elChatCard.classList.add("hidden");
    $("btn-undo").classList.remove("hidden");
    $("btn-hint").classList.remove("hidden");
    $("btn-draw").classList.add("hidden");
    $("btn-resign").classList.remove("hidden");
    $("btn-copy-link-side").classList.add("hidden");
    renderAll();

    if (game.turn !== myColorInt()) scheduleAIMove();
  }

  function applyLocalMove(mv, animate = false) {
    const from = C.mFrom(mv), to = C.mTo(mv), flags = C.mFlags(mv);
    const movingPiece = game.board[from];
    const side = game.turn;
    const legal = C.generateLegalMoves(game, false);
    const san = C.moveToSAN(game, mv, legal);
    const uci = C.moveToUCI(mv);
    const captured = (flags & C.FLAG_EP) ? (side === C.WHITE ? C.BP : C.WP) : game.board[to];

    C.makeMove(game, mv);
    const pk = C.posKey(game);
    positionCounts.set(pk, (positionCounts.get(pk) || 0) + 1);

    const statusInfo = C.getGameStatus(game, positionCounts);
    currentLegalMoves = statusInfo.legal;
    const checkSq = statusInfo.inCheck ? (game.turn === C.WHITE ? game.wKingSq : game.bKingSq) : -1;
    const stEval = C.evaluate(game);
    evalWhite = game.turn === C.WHITE ? stEval : -stEval;
    if (statusInfo.reason === "checkmate") evalWhite = statusInfo.winner === "w" ? 9999 : -9999;

    moveHistory.push({
      uci, san, from, to,
      color: side === C.WHITE ? "w" : "b",
      piece: movingPiece, captured,
      fenAfter: C.exportFEN(game),
      inCheckSq: checkSq,
      evalWhite
    });

    selectedSq = -1;
    hintMove = 0;
    viewPly = null;
    drawOffer = null;

    if (statusInfo.over) {
      gameStatus = "over";
      gameResult = { reason: statusInfo.reason, winner: statusInfo.winner };
      playSound("gameover");
    } else if (statusInfo.inCheck) {
      playSound("check");
    } else if (flags & (C.FLAG_CASTLE_K | C.FLAG_CASTLE_Q)) {
      playSound("castle");
    } else if (flags & C.FLAG_CAPTURE) {
      playSound("capture");
    } else {
      playSound("move");
    }

    renderAll();
    const after = () => {
      if (statusInfo.over) showGameOverModal();
      else if (mode === "ai" && game.turn !== myColorInt()) scheduleAIMove();
    };
    if (animate) animatePieceMove(from, to, movingPiece, after);
    else after();
  }

  function scheduleAIMove() {
    if (mode !== "ai" || gameStatus !== "active" || aiThinking) return;
    aiThinking = true;
    renderAll();
    aiTimer = setTimeout(() => {
      if (mode !== "ai" || gameStatus !== "active") { aiThinking = false; return; }
      const uciSeq = moveHistory.map(m => m.uci);
      const res = C.findBestMove(game, aiLevel, positionCounts, uciSeq, false);
      aiThinking = false;
      if (res.move) applyLocalMove(res.move, true);
    }, 90);
  }

  function undoAIMove() {
    if (mode !== "ai" || moveHistory.length === 0) return;
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    aiThinking = false;
    elGameOver.classList.add("hidden");
    gameStatus = "active";
    gameResult = null;
    selectedSq = -1;
    hintMove = 0;
    viewPly = null;

    let steps = (moveHistory.length >= 2 && game.turn === myColorInt()) ? 2 : 1;
    for (let i = 0; i < steps && moveHistory.length > 0; i++) {
      const pk = C.posKey(game);
      const c = positionCounts.get(pk) || 0;
      if (c <= 1) positionCounts.delete(pk); else positionCounts.set(pk, c - 1);
      C.unmakeMove(game);
      moveHistory.pop();
    }
    currentLegalMoves = C.generateLegalMoves(game, false);
    const prev = moveHistory[moveHistory.length - 1];
    evalWhite = prev ? prev.evalWhite : 0;
    renderAll();
    if (game.turn !== myColorInt()) scheduleAIMove();
  }

  function requestHint() {
    if (mode !== "ai" || !canIMove()) return;
    const res = C.findBestMove(game, 3, positionCounts, moveHistory.map(m => m.uci), true);
    if (res.move) {
      hintMove = res.move;
      selectedSq = C.mFrom(res.move);
      renderBoard();
    }
  }

  // =========================================================================
  // UNIFIED MOVE SUBMISSION
  // =========================================================================
  function tryMove(from, to) {
    if (!canIMove()) return false;
    const matches = currentLegalMoves.filter(m => C.mFrom(m) === from && C.mTo(m) === to);
    if (matches.length === 0) return false;
    if (matches.length > 1 && C.mPromo(matches[0])) {
      openPromotionModal(matches);
      return true;
    }
    submitMove(matches[0]);
    return true;
  }

  function submitMove(mv) {
    const uci = C.moveToUCI(mv);
    if (mode === "online") {
      wsSend({ type: "move", uci });
      selectedSq = -1;
      renderBoard();
    } else if (mode === "p2p") {
      applyLocalMove(mv, false);
      p2pSend({ type: "move", uci });
    } else if (mode === "ai") {
      applyLocalMove(mv, false);
    }
  }

  function openPromotionModal(moves) {
    pendingPromotion = moves;
    const col = myColorInt();
    elPromoChoices.innerHTML = [C.QUEEN, C.ROOK, C.BISHOP, C.KNIGHT].map(t =>
      `<button class="promo-btn" data-promo="${t}">${pieceSVG(col | t)}</button>`
    ).join("");
    elPromoModal.classList.remove("hidden");
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  function getDisplayState() {
    if (isLive()) {
      const last = moveHistory[moveHistory.length - 1];
      const chk = C.inCheck(game, game.turn);
      return {
        board: game.board,
        turn: game.turn,
        lastFrom: last ? last.from : -1,
        lastTo: last ? last.to : -1,
        checkSq: chk ? (game.turn === C.WHITE ? game.wKingSq : game.bKingSq) : -1,
        evalW: evalWhite,
        uciSeq: moveHistory.map(m => m.uci)
      };
    }
    const tmp = C.createEmptyState();
    if (viewPly === 0) {
      C.loadFEN(tmp, C.START_FEN);
      return { board: tmp.board, turn: C.WHITE, lastFrom: -1, lastTo: -1, checkSq: -1, evalW: 0, uciSeq: [] };
    }
    const snap = moveHistory[viewPly - 1];
    C.loadFEN(tmp, snap.fenAfter);
    return {
      board: tmp.board,
      turn: tmp.turn,
      lastFrom: snap.from,
      lastTo: snap.to,
      checkSq: snap.inCheckSq,
      evalW: snap.evalWhite,
      uciSeq: moveHistory.slice(0, viewPly).map(m => m.uci)
    };
  }

  function computeCaptured(board) {
    const start = { [C.WP]:8, [C.WN]:2, [C.WB]:2, [C.WR]:2, [C.WQ]:1, [C.BP]:8, [C.BN]:2, [C.BB]:2, [C.BR]:2, [C.BQ]:1 };
    const cur = { [C.WP]:0, [C.WN]:0, [C.WB]:0, [C.WR]:0, [C.WQ]:0, [C.BP]:0, [C.BN]:0, [C.BB]:0, [C.BR]:0, [C.BQ]:0 };
    let wM = 0, bM = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = board[sq];
      if (!p) continue;
      if (cur[p] !== undefined) cur[p]++;
      const t = p & 7;
      if ((p & 8) === C.WHITE) wM += C.MAT_DISPLAY[t]; else bM += C.MAT_DISPLAY[t];
    }
    const wc = [], bc = [];
    for (const p of [C.BQ, C.BR, C.BB, C.BN, C.BP]) for (let i = 0; i < start[p] - cur[p]; i++) wc.push(p);
    for (const p of [C.WQ, C.WR, C.WB, C.WN, C.WP]) for (let i = 0; i < start[p] - cur[p]; i++) bc.push(p);
    return { wc, bc, diff: wM - bM };
  }

  function detectOpening(uciSeq) {
    for (let l = Math.min(uciSeq.length, 10); l >= 0; l--) {
      const k = uciSeq.slice(0, l).join(" ");
      if (C.OPENING_BOOK[k]) return C.OPENING_BOOK[k].name;
    }
    return moveHistory.length > 0 ? "وسط المباراة" : "بداية المباراة";
  }

  function formatClock(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function renderClocks() {
    const topClock = $("top-clock"), botClock = $("bot-clock");
    if (baseMs <= 0 || mode !== "online") {
      topClock.classList.add("hidden");
      botClock.classList.add("hidden");
      return;
    }
    topClock.classList.remove("hidden");
    botClock.classList.remove("hidden");

    const elapsed = (clockState.running && gameStatus === "active") ? (performance.now() - clockState.syncedAt) : 0;
    let wMs = clockState.wMs, bMs = clockState.bMs;
    if (game.turn === C.WHITE) wMs = Math.max(0, wMs - elapsed);
    else bMs = Math.max(0, bMs - elapsed);

    const topIsW = flipped;
    const tVal = topIsW ? wMs : bMs;
    const bVal = topIsW ? bMs : wMs;
    const tActive = clockState.running && gameStatus === "active" && ((topIsW && game.turn === C.WHITE) || (!topIsW && game.turn === C.BLACK));
    const bActive = clockState.running && gameStatus === "active" && !tActive;

    topClock.textContent = formatClock(tVal);
    botClock.textContent = formatClock(bVal);
    topClock.className = "clock" + (tActive ? " active" : "") + (tVal <= 20000 ? " low" : "");
    botClock.className = "clock" + (bActive ? " active" : "") + (bVal <= 20000 ? " low" : "");
  }

  function renderBoard() {
    const ds = getDisplayState();
    const legalTargets = new Map();
    if (canIMove() && selectedSq !== -1) {
      for (const m of currentLegalMoves) {
        if (C.mFrom(m) === selectedSq) legalTargets.set(C.mTo(m), m);
      }
    }
    const hintFrom = (hintMove && isLive()) ? C.mFrom(hintMove) : -1;
    const hintTo = (hintMove && isLive()) ? C.mTo(hintMove) : -1;

    for (let vis = 0; vis < 64; vis++) {
      const sq = visToSq(vis);
      const r = sq >>> 3, c = sq & 7;
      const vr = vis >>> 3, vc = vis & 7;
      const isLight = ((r + c) & 1) === 0;
      const el = squareEls[vis];
      el.dataset.sq = String(sq);

      let cls = "square " + (isLight ? "light" : "dark");
      if (sq === ds.lastFrom || sq === ds.lastTo) cls += " last-move";
      if (isLive() && sq === selectedSq) cls += " selected";
      if (sq === ds.checkSq) cls += " in-check";
      if (sq === hintFrom || sq === hintTo) cls += " hint-sq";
      el.className = cls;

      let html = "";
      if (vc === 0) html += `<span class="coord-rank">${C.RANKS[r]}</span>`;
      if (vr === 7) html += `<span class="coord-file">${C.FILES[c]}</span>`;
      const p = ds.board[sq];
      if (p) html += `<div class="piece-wrap">${pieceSVG(p)}</div>`;
      if (legalTargets.has(sq)) {
        const isCap = !!(C.mFlags(legalTargets.get(sq)) & C.FLAG_CAPTURE) || p !== C.EMPTY;
        html += isCap ? `<span class="legal-ring"></span>` : `<span class="legal-dot"></span>`;
      }
      el.innerHTML = html;
    }

    // Hint arrow
    if (hintMove && isLive()) {
      const fVis = sqToVis(C.mFrom(hintMove)), tVis = sqToVis(C.mTo(hintMove));
      const fx = (fVis & 7) * 100 + 50, fy = (fVis >>> 3) * 100 + 50;
      const tx = (tVis & 7) * 100 + 50, ty = (tVis >>> 3) * 100 + 50;
      const len = Math.hypot(tx - fx, ty - fy) || 1;
      const ex = tx - ((tx - fx) / len) * 26, ey = ty - ((ty - fy) / len) * 26;
      elHintOverlay.innerHTML = `<defs><marker id="hh" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.8" markerHeight="3.8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(14,165,233,0.92)"/></marker></defs><line x1="${fx}" y1="${fy}" x2="${ex}" y2="${ey}" stroke="rgba(14,165,233,0.85)" stroke-width="18" stroke-linecap="round" marker-end="url(#hh)"/>`;
      elHintOverlay.classList.remove("hidden");
    } else {
      elHintOverlay.classList.add("hidden");
      elHintOverlay.innerHTML = "";
    }

    // Player bars
    const cap = computeCaptured(ds.board);
    const topKey = flipped ? "w" : "b";
    const botKey = topKey === "w" ? "b" : "w";

    $("top-name").textContent = seatInfo[topKey].name;
    $("top-tag").textContent = topKey === "w" ? "الأبيض" : "الأسود";
    $("top-dot").className = "status-dot" + (seatInfo[topKey].connected ? " online" : "");
    $("top-captured").innerHTML = (topKey === "w" ? cap.wc : cap.bc).map(pieceSVG).join("");
    const topAdv = topKey === "w" ? cap.diff : -cap.diff;
    $("top-adv").textContent = topAdv > 0 ? `+${topAdv}` : "";

    $("bot-name").textContent = seatInfo[botKey].name;
    $("bot-tag").textContent = botKey === "w" ? "الأبيض" : "الأسود";
    $("bot-dot").className = "status-dot" + (seatInfo[botKey].connected ? " online" : "");
    $("bot-captured").innerHTML = (botKey === "w" ? cap.wc : cap.bc).map(pieceSVG).join("");
    $("bot-adv").textContent = -topAdv > 0 ? `+${-topAdv}` : "";

    // Eval bar
    const clamped = Math.max(-1200, Math.min(1200, ds.evalW));
    elEvalFill.style.width = `${(50 + 50 * Math.tanh(clamped / 400)).toFixed(1)}%`;
    elEvalLabel.textContent = Math.abs(ds.evalW) >= 9000 ? (ds.evalW > 0 ? "+M" : "-M") : ((ds.evalW > 0 ? "+" : "") + (ds.evalW / 100).toFixed(1));
    elOpeningName.textContent = detectOpening(ds.uciSeq);

    // Header status text
    if (gameStatus === "waiting") {
      elHeaderStatus.textContent = `في انتظار انضمام صديقك — رمز الغرفة: ${currentRoomId}`;
    } else if (gameStatus === "over" && gameResult) {
      elHeaderStatus.textContent = REASON_AR[gameResult.reason] || "انتهت المباراة";
    } else if (myRole === "spectator") {
      elHeaderStatus.textContent = `وضع المشاهدة — الدور على ${game.turn === C.WHITE ? "الأبيض" : "الأسود"}`;
    } else if (aiThinking) {
      elHeaderStatus.textContent = "المنافس الذكي يفكر...";
    } else if (canIMove()) {
      elHeaderStatus.textContent = C.inCheck(game, game.turn) ? "كش! أنقذ ملكك الآن" : "دورك الآن!";
    } else {
      elHeaderStatus.textContent = `بانتظار نقلة ${game.turn === C.WHITE ? "الأبيض" : "الأسود"}...`;
    }

    elReviewBanner.classList.toggle("hidden", isLive());
    renderClocks();
  }

  function renderMoves() {
    if (moveHistory.length === 0) {
      elMovesList.innerHTML = `<p class="muted-center" style="direction:rtl;">لا توجد نقلات بعد</p>`;
    } else {
      const active = isLive() ? moveHistory.length : viewPly;
      let html = "";
      for (let i = 0; i < moveHistory.length; i += 2) {
        const num = (i >>> 1) + 1;
        const wm = moveHistory[i], bm = moveHistory[i + 1];
        html += `<div class="move-row">
          <span class="move-num">${num}.</span>
          <button class="move-btn ${active === i + 1 ? "active" : ""}" data-ply="${i + 1}">${wm.san}</button>
          ${bm ? `<button class="move-btn ${active === i + 2 ? "active" : ""}" data-ply="${i + 2}">${bm.san}</button>` : `<span></span>`}
        </div>`;
      }
      elMovesList.innerHTML = html;
      const actEl = elMovesList.querySelector(".move-btn.active");
      if (actEl) actEl.scrollIntoView({ block: "nearest" });
    }

    $("nav-first").disabled = moveHistory.length === 0 || viewPly === 0;
    $("nav-prev").disabled = moveHistory.length === 0 || viewPly === 0;
    $("nav-next").disabled = moveHistory.length === 0 || isLive();
    $("nav-last").disabled = moveHistory.length === 0 || isLive();
  }

  function renderChat() {
    elChatMessages.innerHTML = "";
    if (chatList.length === 0) {
      const p = document.createElement("p");
      p.className = "muted-center";
      p.textContent = "أرسل رسالة لصديقك هنا...";
      elChatMessages.appendChild(p);
      return;
    }
    for (const m of chatList) {
      const box = document.createElement("div");
      box.className = "chat-msg" + (m.role === myRole ? " me" : "");
      const s = document.createElement("div");
      s.className = "chat-sender";
      s.textContent = m.sender || "لاعب";
      const t = document.createElement("div");
      t.textContent = m.text;
      box.appendChild(s);
      box.appendChild(t);
      elChatMessages.appendChild(box);
    }
    elChatMessages.scrollTop = elChatMessages.scrollHeight;
  }

  function renderOffersAndButtons() {
    const isPlayer = myRole === "w" || myRole === "b";
    const opp = myRole === "w" ? "b" : "w";

    if (isPlayer && gameStatus === "active" && drawOffer === opp) {
      elOfferText.textContent = "عرض عليك منافسك التعادل — هل توافق؟";
      elOfferBanner.classList.remove("hidden");
    } else if (isPlayer && gameStatus === "over" && rematchOffer === opp) {
      elOfferText.textContent = "يطلب منافسك إعادة المباراة!";
      elOfferBanner.classList.remove("hidden");
    } else {
      elOfferBanner.classList.add("hidden");
    }

    $("btn-draw").disabled = !isPlayer || gameStatus !== "active" || drawOffer === myRole;
    $("btn-draw").textContent = drawOffer === myRole ? "تم إرسال العرض" : "عرض تعادل";
    $("btn-resign").disabled = !isPlayer || gameStatus !== "active";
    $("btn-undo").disabled = moveHistory.length === 0;
    $("btn-hint").disabled = !canIMove();
    $("btn-rematch").classList.toggle("hidden", gameStatus !== "over" || myRole === "spectator");
    $("btn-rematch").disabled = rematchOffer === myRole;
    $("btn-rematch").textContent = rematchOffer === myRole ? "بانتظار موافقة صديقك..." : "إعادة المباراة";
  }

  function renderAll() {
    renderBoard();
    renderMoves();
    renderOffersAndButtons();
    if (mode === "online" || mode === "p2p") renderChat();
  }

  function showGameOverModal() {
    if (!gameResult) return;
    let emoji = "⚖️", title = "تعادل!";
    if (gameResult.winner) {
      if (myRole === "spectator") {
        emoji = "🏁";
        title = gameResult.winner === "w" ? "فاز الأبيض!" : "فاز الأسود!";
      } else if (gameResult.winner === myRole) {
        emoji = "🏆"; title = "مبروك! لقد فزت";
      } else {
        emoji = "🤝"; title = "انتهت المباراة";
      }
    }
    $("go-emoji").textContent = emoji;
    $("go-title").textContent = title;
    $("go-sub").textContent = REASON_AR[gameResult.reason] || "";
    $("go-rematch").classList.toggle("hidden", myRole === "spectator");
    elGameOver.classList.remove("hidden");
  }

  function animatePieceMove(fromSq, toSq, piece, done) {
    const rect = elBoard.getBoundingClientRect();
    const sz = rect.width / 8;
    if (sz < 5) { done(); return; }
    const fv = sqToVis(fromSq), tv = sqToVis(toSq);
    elAnimPiece.style.transition = "none";
    elAnimPiece.style.width = `${sz * 0.9}px`;
    elAnimPiece.style.height = `${sz * 0.9}px`;
    elAnimPiece.style.left = `${(fv & 7) * sz + sz * 0.05}px`;
    elAnimPiece.style.top = `${(fv >>> 3) * sz + sz * 0.05}px`;
    elAnimPiece.innerHTML = pieceSVG(piece);
    elAnimPiece.style.display = "block";
    const dest = squareEls[tv].querySelector(".piece-wrap");
    if (dest) dest.style.visibility = "hidden";
    requestAnimationFrame(() => {
      elAnimPiece.style.transition = "left 165ms cubic-bezier(.22,1,.36,1), top 165ms cubic-bezier(.22,1,.36,1)";
      elAnimPiece.style.left = `${(tv & 7) * sz + sz * 0.05}px`;
      elAnimPiece.style.top = `${(tv >>> 3) * sz + sz * 0.05}px`;
    });
    setTimeout(() => {
      elAnimPiece.style.display = "none";
      if (dest) dest.style.visibility = "visible";
      done();
    }, 180);
  }

  function buildPGN() {
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, ".");
    const res = !gameResult ? "*" : gameResult.winner === "w" ? "1-0" : gameResult.winner === "b" ? "0-1" : "1/2-1/2";
    const lines = [
      `[Event "Online Arabic Chess"]`,
      `[Date "${d}"]`,
      `[White "${seatInfo.w.name}"]`,
      `[Black "${seatInfo.b.name}"]`,
      `[Result "${res}"]`,
      ""
    ];
    let body = "";
    for (let i = 0; i < moveHistory.length; i += 2) {
      body += `${(i >>> 1) + 1}. ${moveHistory[i].san}`;
      if (moveHistory[i + 1]) body += ` ${moveHistory[i + 1].san}`;
      body += " ";
    }
    lines.push((body + res).trim());
    return lines.join("\n");
  }

  async function copyText(text, successMsg) {
    try { await navigator.clipboard.writeText(text); }
    catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
    }
    toast(successMsg);
  }

  function cleanupConnections() {
    manualLeave = true;
    if (wsReconnectTimer) { clearTimeout(wsReconnectTimer); wsReconnectTimer = null; }
    if (ws) { try { ws.close(); } catch (_) {} ws = null; }
    if (dc) { try { dc.close(); } catch (_) {} dc = null; }
    if (pc) { try { pc.close(); } catch (_) {} pc = null; }
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    aiThinking = false;
  }

  function goHome() {
    cleanupConnections();
    mode = "lobby";
    elGameOver.classList.add("hidden");
    elPromoModal.classList.add("hidden");
    try { if (location.pathname !== "/") history.replaceState(null, "", "/"); } catch (_) {}
    elHeaderStatus.textContent = "أنشئ غرفة وأرسل الرابط لأي صديق";
    setConnBadge(serverAvailable ? "online" : "warn", serverAvailable ? "متصل بالسيرفر" : "وضع بدون سيرفر (P2P)");
    showView("lobby");
  }

  // =========================================================================
  // POINTER DRAG & CLICK ON BOARD
  // =========================================================================
  let drag = null;

  elBoard.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const sqEl = e.target.closest(".square");
    if (!sqEl || !canIMove()) return;
    const sq = parseInt(sqEl.dataset.sq, 10);
    const p = game.board[sq];

    if (selectedSq !== -1 && sq !== selectedSq && tryMove(selectedSq, sq)) return;

    if (p && (p & 8) === myColorInt()) {
      selectedSq = sq;
      renderBoard();
      const sz = elBoard.getBoundingClientRect().width / 8;
      drag = { sq, piece: p, sx: e.clientX, sy: e.clientY, sz, active: false };
      elBoard.setPointerCapture(e.pointerId);
    } else {
      selectedSq = -1;
      renderBoard();
    }
  });

  elBoard.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.active && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) {
      drag.active = true;
      squareEls[sqToVis(drag.sq)].classList.add("dragging");
      elDragGhost.style.width = `${drag.sz * 0.95}px`;
      elDragGhost.style.height = `${drag.sz * 0.95}px`;
      elDragGhost.innerHTML = pieceSVG(drag.piece);
      elDragGhost.style.display = "block";
    }
    if (drag.active) {
      elDragGhost.style.left = `${e.clientX}px`;
      elDragGhost.style.top = `${e.clientY}px`;
      for (const el of squareEls) el.classList.remove("drag-over");
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const sqEl = under && under.closest(".square");
      if (sqEl) sqEl.classList.add("drag-over");
    }
  });

  function endDrag(e) {
    if (!drag) return;
    const d = drag;
    drag = null;
    for (const el of squareEls) { el.classList.remove("drag-over"); el.classList.remove("dragging"); }
    elDragGhost.style.display = "none";
    if (d.active) {
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const sqEl = under && under.closest(".square");
      if (sqEl) {
        const target = parseInt(sqEl.dataset.sq, 10);
        if (target !== d.sq && !tryMove(d.sq, target)) renderBoard();
      }
    }
  }
  elBoard.addEventListener("pointerup", endDrag);
  elBoard.addEventListener("pointercancel", endDrag);

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  $("player-name-input").value = savedName();

  // Lobby selectors
  $("lobby-color-seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-val]");
    if (!b) return;
    lobbyColorPref = b.dataset.val;
    document.querySelectorAll("#lobby-color-seg .seg-btn").forEach(x => x.classList.toggle("active", x === b));
  });
  $("lobby-time-seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-base]");
    if (!b) return;
    lobbyTimeBase = parseInt(b.dataset.base, 10);
    lobbyTimeInc = parseInt(b.dataset.inc, 10);
    document.querySelectorAll("#lobby-time-seg .seg-btn").forEach(x => x.classList.toggle("active", x === b));
  });
  $("lobby-ai-level").addEventListener("click", (e) => {
    const b = e.target.closest("[data-level]");
    if (!b) return;
    aiLevel = parseInt(b.dataset.level, 10);
    document.querySelectorAll("#lobby-ai-level .seg-btn").forEach(x => x.classList.toggle("active", x === b));
  });

  $("btn-create-room").addEventListener("click", createOnlineRoom);
  $("btn-join-room").addEventListener("click", () => {
    const val = $("join-code-input").value.trim();
    const m = val.match(/\/room\/([A-Za-z0-9]+)/i) || val.match(/[?&]room=([A-Za-z0-9]+)/i);
    joinOnlineRoom(m ? m[1] : val);
  });
  $("join-code-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("btn-join-room").click();
  });
  $("btn-play-ai").addEventListener("click", startAIMode);
  $("btn-home").addEventListener("click", goHome);

  // P2P controls
  $("btn-p2p-host").addEventListener("click", p2pHostStart);
  $("btn-p2p-copy-offer").addEventListener("click", () => copyText($("p2p-offer-out").value, "تم نسخ كود الدعوة!"));
  $("btn-p2p-join").addEventListener("click", p2pJoinFromOffer);
  $("btn-p2p-copy-answer").addEventListener("click", () => copyText($("p2p-answer-out").value, "تم نسخ كود الرد!"));
  $("btn-p2p-finish").addEventListener("click", p2pFinishHandshake);

  // Share buttons
  $("btn-copy-invite").addEventListener("click", () => copyText(elInviteUrl.value, "تم نسخ رابط الدعوة!"));
  $("btn-copy-link-side").addEventListener("click", () => copyText(roomInviteURL(currentRoomId), "تم نسخ رابط الدعوة!"));
  $("btn-share-native").addEventListener("click", async () => {
    try {
      await navigator.share({ title: "شطرنج أونلاين", text: "تحدّاني في مباراة شطرنج!", url: elInviteUrl.value });
    } catch (_) {}
  });

  // Header utilities
  $("btn-sound").addEventListener("click", () => {
    soundOn = !soundOn;
    $("btn-sound").textContent = soundOn ? "🔊" : "🔇";
  });
  $("btn-ui-theme").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-ui-theme");
    const isDark = cur === "dark" || (!cur && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-ui-theme", isDark ? "light" : "dark");
  });

  // Board theme swatches
  document.querySelectorAll(".swatch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.body.dataset.boardTheme = btn.dataset.boardTheme;
      document.querySelectorAll(".swatch-btn").forEach(x => x.classList.toggle("active", x === btn));
    });
  });

  // Promotion
  elPromoChoices.addEventListener("click", (e) => {
    const b = e.target.closest("[data-promo]");
    if (!b || !pendingPromotion) return;
    const t = parseInt(b.dataset.promo, 10);
    const chosen = pendingPromotion.find(m => C.mPromo(m) === t);
    pendingPromotion = null;
    elPromoModal.classList.add("hidden");
    if (chosen) submitMove(chosen);
  });
  $("promo-cancel").addEventListener("click", () => {
    pendingPromotion = null;
    elPromoModal.classList.add("hidden");
  });

  // Move navigation
  elMovesList.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ply]");
    if (!b) return;
    const ply = parseInt(b.dataset.ply, 10);
    viewPly = ply === moveHistory.length ? null : ply;
    selectedSq = -1; hintMove = 0;
    renderBoard(); renderMoves();
  });
  $("nav-first").addEventListener("click", () => { viewPly = 0; renderBoard(); renderMoves(); });
  $("nav-prev").addEventListener("click", () => { viewPly = Math.max(0, (isLive() ? moveHistory.length : viewPly) - 1); renderBoard(); renderMoves(); });
  $("nav-next").addEventListener("click", () => { if (!isLive()) { viewPly = viewPly + 1 >= moveHistory.length ? null : viewPly + 1; renderBoard(); renderMoves(); } });
  $("nav-last").addEventListener("click", () => { viewPly = null; renderBoard(); renderMoves(); });
  $("btn-live").addEventListener("click", () => { viewPly = null; renderBoard(); renderMoves(); });

  // Game actions
  $("btn-flip").addEventListener("click", () => { flipped = !flipped; renderBoard(); });
  $("btn-copy-pgn").addEventListener("click", () => copyText(buildPGN(), "تم نسخ سجل المباراة PGN"));
  $("btn-undo").addEventListener("click", undoAIMove);
  $("btn-hint").addEventListener("click", requestHint);

  $("btn-draw").addEventListener("click", () => {
    if (mode === "online") { wsSend({ type: "offer_draw" }); toast("تم إرسال عرض التعادل"); }
    else if (mode === "p2p") { drawOffer = myRole; p2pSend({ type: "offer_draw" }); renderAll(); toast("تم إرسال عرض التعادل"); }
  });

  $("btn-offer-accept").addEventListener("click", () => {
    if (gameStatus === "active") {
      if (mode === "online") wsSend({ type: "accept_draw" });
      else if (mode === "p2p") {
        drawOffer = null; gameStatus = "over"; gameResult = { reason: "agreement", winner: null };
        p2pSend({ type: "accept_draw" }); playSound("gameover"); renderAll(); showGameOverModal();
      }
    } else if (gameStatus === "over") {
      if (mode === "online") wsSend({ type: "request_rematch" });
      else if (mode === "p2p") { p2pSend({ type: "request_rematch" }); p2pResetRematch(); }
    }
  });
  $("btn-offer-decline").addEventListener("click", () => {
    if (gameStatus === "active") {
      if (mode === "online") wsSend({ type: "decline_draw" });
      else if (mode === "p2p") { drawOffer = null; p2pSend({ type: "decline_draw" }); renderAll(); }
    } else if (gameStatus === "over") {
      if (mode === "online") wsSend({ type: "decline_rematch" });
      else if (mode === "p2p") { rematchOffer = null; renderAll(); }
    }
  });

  $("btn-resign").addEventListener("click", () => {
    if (gameStatus !== "active") return;
    if (mode === "online") wsSend({ type: "resign" });
    else if (mode === "p2p") {
      gameStatus = "over";
      gameResult = { reason: "resign", winner: myRole === "w" ? "b" : "w" };
      p2pSend({ type: "resign" });
      playSound("gameover"); renderAll(); showGameOverModal();
    } else if (mode === "ai") {
      gameStatus = "over";
      gameResult = { reason: "resign", winner: myRole === "w" ? "b" : "w" };
      playSound("gameover"); renderAll(); showGameOverModal();
    }
  });

  function triggerRematch() {
    if (mode === "ai") {
      elGameOver.classList.add("hidden");
      myRole = myRole === "w" ? "b" : "w";
      flipped = myRole === "b";
      startLocalBoardGame();
      const tmp = seatInfo.w; seatInfo.w = seatInfo.b; seatInfo.b = tmp;
      gameStatus = "active";
      renderAll();
      if (game.turn !== myColorInt()) scheduleAIMove();
    } else if (mode === "online") {
      wsSend({ type: "request_rematch" });
      toast("تم إرسال طلب إعادة المباراة");
    } else if (mode === "p2p") {
      const opp = myRole === "w" ? "b" : "w";
      if (rematchOffer === opp) { p2pSend({ type: "request_rematch" }); p2pResetRematch(); }
      else { rematchOffer = myRole; p2pSend({ type: "request_rematch" }); renderAll(); toast("تم إرسال طلب إعادة المباراة"); }
    }
  }
  $("btn-rematch").addEventListener("click", triggerRematch);
  $("go-rematch").addEventListener("click", triggerRematch);
  $("go-close").addEventListener("click", () => elGameOver.classList.add("hidden"));

  // Chat
  function sendChat(text) {
    const clean = String(text || "").trim().slice(0, 240);
    if (!clean) return;
    if (mode === "online") wsSend({ type: "chat", text: clean });
    else if (mode === "p2p") {
      chatList.push({ role: myRole, sender: p2pMyName, text: clean });
      p2pSend({ type: "chat", text: clean });
      renderChat();
    }
  }
  $("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    sendChat(elChatInput.value);
    elChatInput.value = "";
  });
  document.querySelectorAll(".chip").forEach(ch => {
    ch.addEventListener("click", () => sendChat(ch.dataset.msg));
  });

  // Live clock UI tick
  setInterval(() => {
    if (mode === "online" && baseMs > 0 && gameStatus === "active") {
      renderClocks();
    }
  }, 200);

  // Boot
  detectServer();
})();
