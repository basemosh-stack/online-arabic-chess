/* Shared UMD Chess Engine (Rules, Perft-verified, Zobrist, Opening Book & Alpha-Beta AI) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ChessEngine = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const EMPTY = 0;
    const PAWN = 1, KNIGHT = 2, BISHOP = 3, ROOK = 4, QUEEN = 5, KING = 6;
    const WHITE = 0, BLACK = 8;
    const WP = 1, WN = 2, WB = 3, WR = 4, WQ = 5, WK = 6;
    const BP = 9, BN = 10, BB = 11, BR = 12, BQ = 13, BK = 14;

    const CASTLE_WK = 1, CASTLE_WQ = 2, CASTLE_BK = 4, CASTLE_BQ = 8;

    const FLAG_EP = 1;
    const FLAG_CASTLE_K = 2;
    const FLAG_CASTLE_Q = 4;
    const FLAG_DOUBLE = 8;
    const FLAG_CAPTURE = 16;

    const FILES = "abcdefgh";
    const RANKS = "87654321"; // row 0 = rank 8, row 7 = rank 1
    const TYPE_CHAR = ["", "", "N", "B", "R", "Q", "K"];
    const PIECE_VALUES = [0, 100, 320, 330, 500, 900, 20000];
    const MAT_DISPLAY = [0, 1, 3, 3, 5, 9, 0];

    // =========================================================================
    // CRISP STAUNTON-INSPIRED SVG PIECES (45x45 Cburnett geometry)
    // =========================================================================
    const SVG_PATHS = {
      [WP]: `<path d="M22.5,9 C20.29,9 18.5,10.79 18.5,13 C18.5,13.89 18.79,14.71 19.28,15.38 C17.33,16.5 16,18.59 16,21 C16,23.03 16.94,24.84 18.41,26.03 C15.41,27.09 11,31.58 11,39.5 L34,39.5 C34,31.58 29.59,27.09 26.59,26.03 C28.06,24.84 29,23.03 29,21 C29,18.59 27.67,16.5 25.72,15.38 C26.21,14.71 26.5,13.89 26.5,13 C26.5,10.79 24.71,9 22.5,9 Z" fill="#fbfaf6" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      [WN]: `<g fill="none" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22,10 C32.5,11 38.5,18 38,39 L15,39 C15,30 25,32.5 23,18" fill="#fbfaf6"/><path d="M24,18 C24.38,20.91 18.45,25.37 16,27 C13,29 13.18,31.34 11,31 C9.958,30.06 12.41,27.96 11,28 C10,28 11.19,29.23 10,30 C9,30 5.997,31 6,26 C6,24 12,14 12,14 C12,14 13.89,12.1 14,10.5 C13.27,9.506 13.5,8.5 13.5,7.5 C14.5,6.5 16.5,10 16.5,10 L18.5,10 C18.5,10 19.28,8.008 21,7 C22,7 22,10 22,10" fill="#fbfaf6"/><circle cx="9.2" cy="25.5" r="0.7" fill="#1e1c1a" stroke="none"/><path d="M14.933,15.75 A0.5,1.5 30 1 1 14.067,15.25 A0.5,1.5 30 1 1 14.933,15.75 Z" fill="#1e1c1a" stroke="none"/></g>`,
      [WB]: `<g fill="none" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#fbfaf6"><path d="M9,36 C12.39,35.03 19.11,36.43 22.5,34 C25.89,36.43 32.61,35.03 36,36 C36,36 37.65,36.54 39,38 C38.32,38.97 37.35,38.99 36,38.5 C32.61,37.53 25.89,38.96 22.5,37.5 C19.11,38.96 12.39,37.53 9,38.5 C7.646,38.99 6.677,38.97 6,38 C7.354,36.06 9,36 9,36 Z"/><path d="M15,32 C17.5,34.5 27.5,34.5 30,32 C30.5,30.5 30,30 30,30 C30,27.5 27.5,26 27.5,26 C33,24.5 33.5,14.5 22.5,10.5 C11.5,14.5 12,24.5 17.5,26 C17.5,26 15,27.5 15,30 C15,30 14.5,30.5 15,32 Z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5,26 L27.5,26 M15,30 L30,30 M22.5,15.5 L22.5,20.5 M20,18 L25,18" stroke-linejoin="miter"/></g>`,
      [WR]: `<g fill="#fbfaf6" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9,39 L36,39 L36,36 L9,36 L9,39 Z"/><path d="M12,36 L12,32 L33,32 L33,36 L12,36 Z"/><path d="M11,14 L11,9 L15,9 L15,11 L20,11 L20,9 L25,9 L25,11 L30,11 L30,9 L34,9 L34,14"/><path d="M34,14 L31,17 L14,17 L11,14"/><path d="M31,17 L31,29.5 L14,29.5 L14,17"/><path d="M31,29.5 L32.5,32 L12.5,32 L14,29.5"/><path d="M11,14 L34,14" fill="none" stroke-linejoin="miter"/></g>`,
      [WQ]: `<g fill="#fbfaf6" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9,26 C17.5,24.5 30,24.5 36,26 L38.5,13.5 L31,25 L30.7,10.9 L25.5,24.5 L22.5,10 L19.5,24.5 L14.3,10.9 L14,25 L6.5,13.5 L9,26 Z"/><path d="M9,26 C9,28 10.5,28 11.5,30 C12.5,31.5 12.5,31 12,33.5 C10.5,34.5 10.5,36 10.5,36 C9,37.5 11,38.5 11,38.5 C17.5,39.5 27.5,39.5 34,38.5 C34,38.5 35.5,37.5 34,36 C34,36 34.5,34.5 33,33.5 C32.5,31 32.5,31.5 33.5,30 C34.5,28 36,28 36,26 C27.5,24.5 17.5,24.5 9,26 Z"/><path d="M11.5,30 C15,29 30,29 33.5,30 M12,33.5 C18,32.5 27,32.5 33,33.5" fill="none"/></g>`,
      [WK]: `<g fill="none" fill-rule="evenodd" stroke="#1e1c1a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5,11.63 L22.5,6 M20,8 L25,8" stroke-linejoin="miter"/><path d="M22.5,25 C22.5,25 27,17.5 25.5,14.5 C25.5,14.5 24.5,12 22.5,12 C20.5,12 19.5,14.5 19.5,14.5 C18,17.5 22.5,25 22.5,25" fill="#fbfaf6"/><path d="M11.5,37 C17,40.5 27,40.5 32.5,37 L32.5,30 C32.5,30 41.5,25.5 38.5,19.5 C34.5,13 25,16 22.5,23.5 L22.5,27 L22.5,23.5 C19,16 9.5,13 6.5,19.5 C3.5,25.5 11.5,29.5 11.5,29.5 L11.5,37 Z" fill="#fbfaf6"/><path d="M11.5,30 C17,27 27,27 32.5,30 M11.5,33.5 C17,30.5 27,30.5 32.5,33.5 M11.5,37 C17,34 27,34 32.5,37"/></g>`,

      [BP]: `<path d="M22.5,9 C20.29,9 18.5,10.79 18.5,13 C18.5,13.89 18.79,14.71 19.28,15.38 C17.33,16.5 16,18.59 16,21 C16,23.03 16.94,24.84 18.41,26.03 C15.41,27.09 11,31.58 11,39.5 L34,39.5 C34,31.58 29.59,27.09 26.59,26.03 C28.06,24.84 29,23.03 29,21 C29,18.59 27.67,16.5 25.72,15.38 C26.21,14.71 26.5,13.89 26.5,13 C26.5,10.79 24.71,9 22.5,9 Z" fill="#23201e" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      [BN]: `<g fill="none" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22,10 C32.5,11 38.5,18 38,39 L15,39 C15,30 25,32.5 23,18" fill="#23201e"/><path d="M24,18 C24.38,20.91 18.45,25.37 16,27 C13,29 13.18,31.34 11,31 C9.958,30.06 12.41,27.96 11,28 C10,28 11.19,29.23 10,30 C9,30 5.997,31 6,26 C6,24 12,14 12,14 C12,14 13.89,12.1 14,10.5 C13.27,9.506 13.5,8.5 13.5,7.5 C14.5,6.5 16.5,10 16.5,10 L18.5,10 C18.5,10 19.28,8.008 21,7 C22,7 22,10 22,10" fill="#23201e"/><circle cx="9.2" cy="25.5" r="0.8" fill="#ece8df" stroke="none"/><path d="M14.933,15.75 A0.5,1.5 30 1 1 14.067,15.25 A0.5,1.5 30 1 1 14.933,15.75 Z" fill="#ece8df" stroke="none"/><path d="M24.55,10.4 L24.1,11.85 L24.6,12 C27.75,13 30.25,14.49 32.5,18.75 C34.75,23.01 35.75,29.06 35.25,39 L35.2,39.5 L37.45,39.5 L37.5,39 C38,28.94 36.62,22.15 34.25,17.66 C31.88,13.17 28.46,11.02 25.06,10.5 Z" fill="#ece8df" stroke="none" opacity="0.72"/></g>`,
      [BB]: `<g fill="none" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#23201e"><path d="M9,36 C12.39,35.03 19.11,36.43 22.5,34 C25.89,36.43 32.61,35.03 36,36 C36,36 37.65,36.54 39,38 C38.32,38.97 37.35,38.99 36,38.5 C32.61,37.53 25.89,38.96 22.5,37.5 C19.11,38.96 12.39,37.53 9,38.5 C7.646,38.99 6.677,38.97 6,38 C7.354,36.06 9,36 9,36 Z"/><path d="M15,32 C17.5,34.5 27.5,34.5 30,32 C30.5,30.5 30,30 30,30 C30,27.5 27.5,26 27.5,26 C33,24.5 33.5,14.5 22.5,10.5 C11.5,14.5 12,24.5 17.5,26 C17.5,26 15,27.5 15,30 C15,30 14.5,30.5 15,32 Z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5,26 L27.5,26 M15,30 L30,30 M22.5,15.5 L22.5,20.5 M20,18 L25,18" stroke="#ece8df" stroke-linejoin="miter"/></g>`,
      [BR]: `<g fill="#23201e" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9,39 L36,39 L36,36 L9,36 L9,39 Z"/><path d="M12.5,32 L14,29.5 L31,29.5 L32.5,32 L12.5,32 Z"/><path d="M12,36 L12,32 L33,32 L33,36 L12,36 Z"/><path d="M14,29.5 L14,16.5 L31,16.5 L31,29.5 L14,29.5 Z"/><path d="M14,16.5 L11,14 L34,14 L31,16.5 L14,16.5 Z"/><path d="M11,14 L11,9 L15,9 L15,11 L20,11 L20,9 L25,9 L25,11 L30,11 L30,9 L34,9 L34,14 L11,14 Z"/><path d="M12,35.5 L33,35.5 M13,31.5 L32,31.5 M14,29.5 L31,29.5 M14,16.5 L31,16.5 M11,14 L34,14" fill="none" stroke="#ece8df" stroke-width="1.1"/></g>`,
      [BQ]: `<g fill="#23201e" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9,26 C17.5,24.5 30,24.5 36,26 L38.5,13.5 L31,25 L30.7,10.9 L25.5,24.5 L22.5,10 L19.5,24.5 L14.3,10.9 L14,25 L6.5,13.5 L9,26 Z"/><path d="M9,26 C9,28 10.5,28 11.5,30 C12.5,31.5 12.5,31 12,33.5 C10.5,34.5 10.5,36 10.5,36 C9,37.5 11,38.5 11,38.5 C17.5,39.5 27.5,39.5 34,38.5 C34,38.5 35.5,37.5 34,36 C34,36 34.5,34.5 33,33.5 C32.5,31 32.5,31.5 33.5,30 C34.5,28 36,28 36,26 C27.5,24.5 17.5,24.5 9,26 Z"/><path d="M11,38.5 A35,35 1 0 0 34,38.5" fill="none"/><path d="M11,29 A35,35 1 0 1 34,29 M12.5,31.5 L32.5,31.5 M11.5,34.5 A35,35 1 0 0 33.5,34.5 M10.5,36.8 A35,35 1 0 0 34.5,36.8" fill="none" stroke="#ece8df" stroke-width="1.1"/></g>`,
      [BK]: `<g fill="none" fill-rule="evenodd" stroke="#11100e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5,11.63 L22.5,6 M20,8 L25,8" stroke-linejoin="miter"/><path d="M22.5,25 C22.5,25 27,17.5 25.5,14.5 C25.5,14.5 24.5,12 22.5,12 C20.5,12 19.5,14.5 19.5,14.5 C18,17.5 22.5,25 22.5,25" fill="#23201e"/><path d="M11.5,37 C17,40.5 27,40.5 32.5,37 L32.5,30 C32.5,30 41.5,25.5 38.5,19.5 C34.5,13 25,16 22.5,23.5 L22.5,27 L22.5,23.5 C19,16 9.5,13 6.5,19.5 C3.5,25.5 11.5,29.5 11.5,29.5 L11.5,37 Z" fill="#23201e"/><path d="M20,8 L25,8" stroke="#11100e"/><path d="M32,29.5 C32,29.5 40.5,25.5 38.03,19.85 C34.15,14 25,18 22.5,24.5 L22.5,26.6 L22.5,24.5 C20,18 10.85,14 6.97,19.85 C4.5,25.5 13,29.5 13,29.5" stroke="#ece8df" stroke-width="1.15"/><path d="M11.5,30 C17,27 27,27 32.5,30 M11.5,33.5 C17,30.5 27,30.5 32.5,33.5 M11.5,37 C17,34 27,34 32.5,37" stroke="#ece8df" stroke-width="1.15"/></g>`
    };

    function pieceSVG(piece) {
      return `<svg viewBox="0 0 45 45" aria-hidden="true">${SVG_PATHS[piece] || ""}</svg>`;
    }

    // =========================================================================
    // PIECE-SQUARE TABLES (PeSTO Midgame & Endgame, from White's perspective)
    // =========================================================================
    const MG_VAL = [0, 82, 337, 365, 477, 1025, 0];
    const EG_VAL = [0, 94, 281, 297, 512, 936, 0];
    const PHASE_INC = [0, 0, 1, 1, 2, 4, 0];

    const MG_PST = [
      null,
      // Pawn
      [
         0,  0,  0,  0,  0,  0,  0,  0,
        98,134, 61, 95, 68,126, 34,-11,
        -6,  7, 26, 31, 65, 56, 25,-20,
       -14, 13,  6, 21, 23, 12, 17,-23,
       -27, -2, -5, 12, 17,  6, 10,-25,
       -26, -4, -4,-10,  3,  3, 33,-12,
       -35, -1,-20,-23,-15, 24, 38,-22,
         0,  0,  0,  0,  0,  0,  0,  0
      ],
      // Knight
      [
      -167,-89,-34,-49, 61,-97,-15,-107,
       -73,-41, 72, 36, 23, 62,  7, -17,
       -47, 60, 37, 65, 84,129, 73,  44,
        -9, 17, 19, 53, 37, 69, 18,  22,
       -13,  4, 16, 13, 28, 19, 21,  -8,
       -23, -9, 12, 10, 19, 17, 25, -16,
       -29,-53,-12, -3, -1, 18,-14, -19,
      -105,-21,-58,-33,-17,-28,-19, -23
      ],
      // Bishop
      [
       -29,  4,-82,-37,-25,-42,  7,  -8,
       -26, 16,-18,-13, 30, 59, 18, -47,
       -16, 37, 43, 40, 35, 50, 37,  -2,
        -4,  5, 19, 50, 37, 37,  7,  -2,
        -6, 13, 13, 26, 34, 12, 10,   4,
         0, 15, 15, 15, 14, 27, 18,  10,
         4, 15, 16,  0,  7, 21, 33,   1,
       -33, -3,-14,-21,-13,-12,-39, -21
      ],
      // Rook
      [
        32, 42, 32, 51, 63,  9, 31,  43,
        27, 32, 58, 62, 80, 67, 26,  44,
        -5, 19, 26, 36, 17, 45, 61,  16,
       -24,-11,  7, 26, 24, 35, -8, -20,
       -36,-26,-12, -1,  9, -7,  6, -23,
       -45,-25,-16,-17,  3,  0, -5, -33,
       -44,-16,-20, -9, -1, 11, -6, -71,
       -19,-13,  1, 17, 16,  7,-37, -26
      ],
      // Queen
      [
       -28,  0, 29, 12, 59, 44, 43,  45,
       -24,-39, -5,  1,-16, 57, 28,  54,
       -13,-17,  7,  8, 29, 56, 47,  57,
       -27,-27,-16,-16, -1, 17, -2,   1,
        -9,-26, -9,-10, -2, -4,  3,  -3,
       -14,  2,-11, -2, -5,  2, 14,   5,
       -35, -8, 11,  2,  8, 15, -3,   1,
        -1,-18, -9, 10,-15,-25,-31, -50
      ],
      // King
      [
       -65, 23, 16,-15,-56,-34,  2,  13,
        29, -1,-20, -7, -8, -4,-38, -29,
        -9, 24,  2,-16,-20,  6, 22, -22,
       -17,-20,-12,-27,-30,-25,-14, -36,
       -49, -1,-27,-39,-46,-44,-33, -51,
       -14,-14,-22,-46,-44,-30,-15, -27,
         1,  7, -8,-64,-43,-16,  9,   8,
       -15, 36, 12,-54,  8,-28, 24,  14
      ]
    ];

    const EG_PST = [
      null,
      // Pawn
      [
         0,  0,  0,  0,  0,  0,  0,  0,
       178,173,158,134,147,132,165, 187,
        94,100, 85, 67, 56, 53, 82,  84,
        32, 24, 13,  5, -2,  4, 17,  17,
        13,  9, -3, -7, -7, -8,  3,  -1,
         4,  7, -6,  1,  0, -5, -1,  -8,
        13,  8,  8, 10, 13,  0,  2,  -7,
         0,  0,  0,  0,  0,  0,  0,   0
      ],
      // Knight
      [
       -58,-38,-13,-28,-31,-27,-63, -99,
       -25, -8,-25, -2, -9,-25,-24, -52,
       -24,-20, 10,  9, -1, -9,-19, -41,
       -17,  3, 22, 22, 22, 11,  8, -18,
       -18, -6, 16, 25, 16, 17,  4, -18,
       -23, -3, -1, 15, 10, -3,-20, -22,
       -42,-20,-10, -5, -2,-20,-23, -44,
       -29,-51,-23,-15,-22,-18,-50, -64
      ],
      // Bishop
      [
       -14,-21,-11, -8, -7, -9,-17, -24,
        -8, -4,  7,-12, -3,-13, -4, -14,
         2, -8,  0, -1, -2,  6,  0,   4,
        -3,  9, 12,  9, 14, 10,  3,   2,
        -6,  3, 13, 19,  7, 10, -3,  -9,
       -12, -3,  8, 10, 13,  3, -7, -15,
       -14,-18, -7, -1,  4, -9,-15, -27,
       -23, -9,-23, -5, -9,-16, -5, -17
      ],
      // Rook
      [
        13, 10, 18, 15, 12, 12,  8,   5,
        11, 13, 13, 11, -3,  3,  8,   3,
         7,  7,  7,  5,  4, -3, -5,  -3,
         4,  3, 13,  1,  2,  1, -1,   2,
         3,  5,  8,  4, -5, -6, -8, -11,
        -4,  0, -5, -1, -7,-12, -8, -16,
        -6, -6,  0,  2, -9, -9,-11,  -3,
        -9,  2,  3, -1, -5,-13,  4, -20
      ],
      // Queen
      [
        -9, 22, 22, 27, 27, 19, 10,  20,
       -17, 20, 32, 41, 58, 25, 30,   0,
       -20,  6,  9, 49, 47, 35, 19,   9,
         3, 22, 24, 45, 57, 40, 57,  36,
       -18, 28, 19, 47, 31, 34, 39,  23,
       -16,-27, 15,  6,  9, 17, 10,   5,
       -22,-23,-30,-16,-16,-23,-36, -32,
       -33,-28,-22,-43, -5,-32,-20, -41
      ],
      // King
      [
       -74,-35,-18,-18,-11, 15,  4, -17,
       -12, 17, 14, 17, 17, 38, 23,  11,
        10, 17, 23, 15, 20, 45, 44,  13,
        -8, 22, 24, 27, 26, 33, 26,   3,
       -18, -4, 21, 24, 27, 23,  9, -11,
       -19, -3, 11, 21, 23, 16,  7,  -9,
       -27,-11,  4, 13, 14,  4, -5, -17,
       -53,-34,-21,-11,-28,-14,-24, -43
      ]
    ];

    // Precompute combined MG/EG piece-square tables per piece code (0..15)
    const MG_TABLE = Array.from({ length: 16 }, () => new Int32Array(64));
    const EG_TABLE = Array.from({ length: 16 }, () => new Int32Array(64));
    for (let t = 1; t <= 6; t++) {
      for (let sq = 0; sq < 64; sq++) {
        MG_TABLE[WHITE | t][sq] = MG_VAL[t] + MG_PST[t][sq];
        EG_TABLE[WHITE | t][sq] = EG_VAL[t] + EG_PST[t][sq];
        const flipped = sq ^ 56;
        MG_TABLE[BLACK | t][sq] = MG_VAL[t] + MG_PST[t][flipped];
        EG_TABLE[BLACK | t][sq] = EG_VAL[t] + EG_PST[t][flipped];
      }
    }

    // =========================================================================
    // ZOBRIST HASHING (32-bit pair hi/lo for fast TT & repetition detection)
    // =========================================================================
    function mulberry32(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return (t ^ (t >>> 14)) >>> 0;
      };
    }
    const rng = mulberry32(0xC0FFEE42);
    const Z_PIECE_HI = Array.from({ length: 16 }, () => new Uint32Array(64));
    const Z_PIECE_LO = Array.from({ length: 16 }, () => new Uint32Array(64));
    for (let p = 1; p < 16; p++) {
      if (p === 7 || p === 8) continue;
      for (let sq = 0; sq < 64; sq++) {
        Z_PIECE_HI[p][sq] = rng();
        Z_PIECE_LO[p][sq] = rng();
      }
    }
    const Z_SIDE_HI = rng(), Z_SIDE_LO = rng();
    const Z_CASTLE_HI = new Uint32Array(16), Z_CASTLE_LO = new Uint32Array(16);
    for (let c = 0; c < 16; c++) { Z_CASTLE_HI[c] = rng(); Z_CASTLE_LO[c] = rng(); }
    const Z_EP_HI = new Uint32Array(9), Z_EP_LO = new Uint32Array(9);
    for (let f = 0; f < 9; f++) { Z_EP_HI[f] = rng(); Z_EP_LO[f] = rng(); }

    // =========================================================================
    // OPENING BOOK (UCI coordinate strings -> Arabic opening names + replies)
    // =========================================================================
    const OPENING_BOOK = {
      "": { name: "بداية المباراة", moves: ["e2e4", "d2d4", "c2c4", "g1f3"] },
      "e2e4": { name: "افتتاح بيدق الملك (1. e4)", moves: ["e7e5", "c7c5", "e7e6", "c7c6", "d7d5"] },
      "d2d4": { name: "افتتاح بيدق الوزير (1. d4)", moves: ["d7d5", "g8f6", "e7e6"] },
      "c2c4": { name: "الافتتاح الإنجليزي", moves: ["e7e5", "c7c5", "g8f6"] },
      "g1f3": { name: "افتتاح ريتي", moves: ["d7d5", "g8f6", "c7c5"] },
      "e2e4 e7e5": { name: "لعبة بيدق الملك المفتوحة", moves: ["g1f3", "f1c4", "b1c3"] },
      "e2e4 e7e5 g1f3": { name: "افتتاح الحصان للملك", moves: ["b8c6", "g8f6"] },
      "e2e4 e7e5 g1f3 b8c6": { name: "اللعبة المفتوحة", moves: ["f1b5", "f1c4", "d2d4"] },
      "e2e4 e7e5 g1f3 b8c6 f1c4": { name: "الافتتاح الإيطالي", moves: ["f8c5", "g8f6"] },
      "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5": { name: "الجيوكو بيانو", moves: ["c2c3", "d2d3", "e1g1"] },
      "e2e4 e7e5 g1f3 b8c6 f1b5": { name: "دفاع روي لوبيز (الإسباني)", moves: ["a7a6", "g8f6"] },
      "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6": { name: "روي لوبيز — مورفي", moves: ["b5a4", "b5c6"] },
      "e2e4 e7e5 g1f3 g8f6": { name: "دفاع بيتروف (الروسي)", moves: ["f3e5", "d2d4"] },
      "e2e4 c7c5": { name: "الدفاع الصقلي", moves: ["g1f3", "b1c3", "c2c3"] },
      "e2e4 c7c5 g1f3": { name: "الدفاع الصقلي", moves: ["d7d6", "b8c6", "e7e6"] },
      "e2e4 c7c5 g1f3 d7d6": { name: "الصقلي المفتوح", moves: ["d2d4", "f1b5"] },
      "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4": { name: "الصقلي المفتوح", moves: ["g8f6"] },
      "e2e4 c7c5 g1f3 b8c6": { name: "الصقلي الكلاسيكي", moves: ["d2d4", "f1b5"] },
      "e2e4 e7e6": { name: "الدفاع الفرنسي", moves: ["d2d4"] },
      "e2e4 e7e6 d2d4": { name: "الدفاع الفرنسي", moves: ["d7d5"] },
      "e2e4 c7c6": { name: "دفاع كارو-كان", moves: ["d2d4"] },
      "e2e4 c7c6 d2d4": { name: "دفاع كارو-كان", moves: ["d7d5"] },
      "e2e4 d7d5": { name: "الدفاع الاسكندنافي", moves: ["e4d5"] },
      "e2e4 d7d5 e4d5": { name: "الدفاع الاسكندنافي", moves: ["d8d5", "g8f6"] },
      "d2d4 d7d5": { name: "لعبة بيدق الوزير المغلقة", moves: ["c2c4", "g1f3", "c1f4"] },
      "d2d4 d7d5 c2c4": { name: "مناورة الوزير (Queen's Gambit)", moves: ["e7e6", "c7c6", "d5c4"] },
      "d2d4 d7d5 c2c4 e7e6": { name: "مناورة الوزير المرفوضة", moves: ["b1c3", "g1f3"] },
      "d2d4 d7d5 c2c4 c7c6": { name: "الدفاع السلافي", moves: ["g1f3", "b1c3"] },
      "d2d4 d7d5 c1f4": { name: "نظام لندن", moves: ["g8f6", "c7c5", "e7e6"] },
      "d2d4 g8f6": { name: "الدفاع الهندي", moves: ["c2c4", "g1f3", "c1f4"] },
      "d2d4 g8f6 c2c4": { name: "الدفاع الهندي", moves: ["e7e6", "g7g6"] },
      "d2d4 g8f6 c2c4 g7g6": { name: "دفاع ملك الهند", moves: ["b1c3", "g1f3"] },
      "d2d4 g8f6 c2c4 e7e6": { name: "الدفاع النيمزو/الوزير الهندي", moves: ["b1c3", "g1f3"] },
      "d2d4 g8f6 c2c4 e7e6 b1c3": { name: "الدفاع النيمزو-هندي", moves: ["f8b4", "d7d5"] }
    };

    // =========================================================================
    // CHESS ENGINE CORE
    // =========================================================================
    function createEmptyState() {
      return {
        board: new Int8Array(64),
        turn: WHITE,
        castling: 0,
        enPassant: -1,
        halfMove: 0,
        fullMove: 1,
        wKingSq: -1,
        bKingSq: -1,
        hashHi: 0,
        hashLo: 0,
        undo: []
      };
    }

    function recomputeHashAndKings(state) {
      let hi = 0, lo = 0;
      state.wKingSq = -1;
      state.bKingSq = -1;
      for (let sq = 0; sq < 64; sq++) {
        const p = state.board[sq];
        if (p) {
          hi ^= Z_PIECE_HI[p][sq];
          lo ^= Z_PIECE_LO[p][sq];
          if (p === WK) state.wKingSq = sq;
          else if (p === BK) state.bKingSq = sq;
        }
      }
      if (state.turn === BLACK) { hi ^= Z_SIDE_HI; lo ^= Z_SIDE_LO; }
      hi ^= Z_CASTLE_HI[state.castling];
      lo ^= Z_CASTLE_LO[state.castling];
      const epf = state.enPassant === -1 ? 8 : (state.enPassant & 7);
      hi ^= Z_EP_HI[epf];
      lo ^= Z_EP_LO[epf];
      state.hashHi = hi >>> 0;
      state.hashLo = lo >>> 0;
    }

    const CHAR_TO_PIECE = {
      P: WP, N: WN, B: WB, R: WR, Q: WQ, K: WK,
      p: BP, n: BN, b: BB, r: BR, q: BQ, k: BK
    };

    function loadFEN(state, fen) {
      const parts = fen.trim().split(/\s+/);
      state.board.fill(EMPTY);
      const rows = parts[0].split("/");
      for (let r = 0; r < 8; r++) {
        let c = 0;
        for (const ch of rows[r]) {
          if (ch >= "1" && ch <= "8") c += parseInt(ch, 10);
          else state.board[r * 8 + c++] = CHAR_TO_PIECE[ch];
        }
      }
      state.turn = parts[1] === "b" ? BLACK : WHITE;
      state.castling = 0;
      if (parts[2] && parts[2] !== "-") {
        if (parts[2].includes("K")) state.castling |= CASTLE_WK;
        if (parts[2].includes("Q")) state.castling |= CASTLE_WQ;
        if (parts[2].includes("k")) state.castling |= CASTLE_BK;
        if (parts[2].includes("q")) state.castling |= CASTLE_BQ;
      }
      if (parts[3] && parts[3] !== "-") {
        const f = parts[3].charCodeAt(0) - 97;
        const rk = 8 - parseInt(parts[3][1], 10);
        state.enPassant = rk * 8 + f;
      } else {
        state.enPassant = -1;
      }
      state.halfMove = parts[4] ? parseInt(parts[4], 10) : 0;
      state.fullMove = parts[5] ? parseInt(parts[5], 10) : 1;
      state.undo = [];
      recomputeHashAndKings(state);
    }

    const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    function encodeMove(from, to, promo, flags) {
      return (from) | (to << 6) | (promo << 12) | (flags << 16);
    }
    function mFrom(m)  { return m & 63; }
    function mTo(m)    { return (m >>> 6) & 63; }
    function mPromo(m) { return (m >>> 12) & 7; }
    function mFlags(m) { return m >>> 16; }

    function moveToUCI(m) {
      const promo = mPromo(m);
      const pc = promo ? ["", "", "n", "b", "r", "q", ""][promo] : "";
      const f = mFrom(m), t = mTo(m);
      return FILES[f & 7] + RANKS[f >>> 3] + FILES[t & 7] + RANKS[t >>> 3] + pc;
    }

    function sqName(sq) {
      return FILES[sq & 7] + RANKS[sq >>> 3];
    }

    function posKey(state) {
      return `${state.hashHi.toString(16)}_${state.hashLo.toString(16)}`;
    }

    const KNIGHT_DIRS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    const KING_DIRS   = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    const DIAG_DIRS   = [[-1,-1],[-1,1],[1,-1],[1,1]];
    const ORTH_DIRS   = [[-1,0],[1,0],[0,-1],[0,1]];

    // Castling rights mask cleared when a piece moves FROM or TO a square
    const CASTLE_MASK = new Uint8Array(64).fill(15);
    CASTLE_MASK[60] &= ~(CASTLE_WK | CASTLE_WQ); // e1
    CASTLE_MASK[63] &= ~CASTLE_WK;               // h1
    CASTLE_MASK[56] &= ~CASTLE_WQ;               // a1
    CASTLE_MASK[4]  &= ~(CASTLE_BK | CASTLE_BQ); // e8
    CASTLE_MASK[7]  &= ~CASTLE_BK;               // h8
    CASTLE_MASK[0]  &= ~CASTLE_BQ;               // a8

    function isSquareAttacked(state, sq, byColor) {
      const b = state.board;
      const r = sq >>> 3, c = sq & 7;

      // Pawn attacks
      if (byColor === WHITE) {
        if (r < 7) {
          if (c > 0 && b[(r + 1) * 8 + c - 1] === WP) return true;
          if (c < 7 && b[(r + 1) * 8 + c + 1] === WP) return true;
        }
      } else {
        if (r > 0) {
          if (c > 0 && b[(r - 1) * 8 + c - 1] === BP) return true;
          if (c < 7 && b[(r - 1) * 8 + c + 1] === BP) return true;
        }
      }

      // Knight attacks
      const kn = byColor | KNIGHT;
      for (let i = 0; i < 8; i++) {
        const nr = r + KNIGHT_DIRS[i][0], nc = c + KNIGHT_DIRS[i][1];
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === kn) return true;
      }

      // King attacks
      const kg = byColor | KING;
      for (let i = 0; i < 8; i++) {
        const nr = r + KING_DIRS[i][0], nc = c + KING_DIRS[i][1];
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === kg) return true;
      }

      // Diagonal sliders (Bishop, Queen)
      const bi = byColor | BISHOP, qu = byColor | QUEEN;
      for (let i = 0; i < 4; i++) {
        const dr = DIAG_DIRS[i][0], dc = DIAG_DIRS[i][1];
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const p = b[nr * 8 + nc];
          if (p) { if (p === bi || p === qu) return true; break; }
          nr += dr; nc += dc;
        }
      }

      // Orthogonal sliders (Rook, Queen)
      const rk = byColor | ROOK;
      for (let i = 0; i < 4; i++) {
        const dr = ORTH_DIRS[i][0], dc = ORTH_DIRS[i][1];
        let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
          const p = b[nr * 8 + nc];
          if (p) { if (p === rk || p === qu) return true; break; }
          nr += dr; nc += dc;
        }
      }

      return false;
    }

    function inCheck(state, color) {
      const ksq = color === WHITE ? state.wKingSq : state.bKingSq;
      return ksq !== -1 && isSquareAttacked(state, ksq, color ^ 8);
    }

    function makeMove(state, move) {
      const from = mFrom(move), to = mTo(move), promo = mPromo(move), flags = mFlags(move);
      const b = state.board;
      const piece = b[from];
      const side = state.turn;
      const enemy = side ^ 8;

      let captured = EMPTY;
      let capSq = to;
      if (flags & FLAG_EP) {
        capSq = side === WHITE ? to + 8 : to - 8;
        captured = b[capSq];
      } else {
        captured = b[to];
      }

      state.undo.push({
        move, piece, captured, capSq,
        castling: state.castling,
        enPassant: state.enPassant,
        halfMove: state.halfMove,
        fullMove: state.fullMove,
        hashHi: state.hashHi,
        hashLo: state.hashLo,
        wKingSq: state.wKingSq,
        bKingSq: state.bKingSq
      });

      let hi = state.hashHi, lo = state.hashLo;
      const oldEpf = state.enPassant === -1 ? 8 : (state.enPassant & 7);
      hi ^= Z_EP_HI[oldEpf]; lo ^= Z_EP_LO[oldEpf];
      hi ^= Z_CASTLE_HI[state.castling]; lo ^= Z_CASTLE_LO[state.castling];
      hi ^= Z_SIDE_HI; lo ^= Z_SIDE_LO;

      // Remove moving piece from source
      b[from] = EMPTY;
      hi ^= Z_PIECE_HI[piece][from]; lo ^= Z_PIECE_LO[piece][from];

      // Remove captured piece
      if (captured) {
        b[capSq] = EMPTY;
        hi ^= Z_PIECE_HI[captured][capSq]; lo ^= Z_PIECE_LO[captured][capSq];
      }

      // Place piece at destination (or promoted piece)
      const placed = promo ? (side | promo) : piece;
      b[to] = placed;
      hi ^= Z_PIECE_HI[placed][to]; lo ^= Z_PIECE_LO[placed][to];

      // Update king square & castling rook move
      if (piece === WK) state.wKingSq = to;
      else if (piece === BK) state.bKingSq = to;

      if (flags & FLAG_CASTLE_K) {
        const rFrom = side === WHITE ? 63 : 7;
        const rTo = side === WHITE ? 61 : 5;
        const rook = side | ROOK;
        b[rFrom] = EMPTY; b[rTo] = rook;
        hi ^= Z_PIECE_HI[rook][rFrom] ^ Z_PIECE_HI[rook][rTo];
        lo ^= Z_PIECE_LO[rook][rFrom] ^ Z_PIECE_LO[rook][rTo];
      } else if (flags & FLAG_CASTLE_Q) {
        const rFrom = side === WHITE ? 56 : 0;
        const rTo = side === WHITE ? 59 : 3;
        const rook = side | ROOK;
        b[rFrom] = EMPTY; b[rTo] = rook;
        hi ^= Z_PIECE_HI[rook][rFrom] ^ Z_PIECE_HI[rook][rTo];
        lo ^= Z_PIECE_LO[rook][rFrom] ^ Z_PIECE_LO[rook][rTo];
      }

      // Update castling rights
      state.castling &= CASTLE_MASK[from] & CASTLE_MASK[to];
      hi ^= Z_CASTLE_HI[state.castling]; lo ^= Z_CASTLE_LO[state.castling];

      // Update en passant target
      if (flags & FLAG_DOUBLE) {
        state.enPassant = side === WHITE ? from - 8 : from + 8;
      } else {
        state.enPassant = -1;
      }
      const newEpf = state.enPassant === -1 ? 8 : (state.enPassant & 7);
      hi ^= Z_EP_HI[newEpf]; lo ^= Z_EP_LO[newEpf];

      // Clocks & turn
      if ((piece & 7) === PAWN || captured) state.halfMove = 0;
      else state.halfMove++;
      if (side === BLACK) state.fullMove++;

      state.turn = enemy;
      state.hashHi = hi >>> 0;
      state.hashLo = lo >>> 0;
    }

    function unmakeMove(state) {
      const u = state.undo.pop();
      const b = state.board;
      const from = mFrom(u.move), to = mTo(u.move), flags = mFlags(u.move);
      const side = state.turn ^ 8;

      state.turn = side;
      state.castling = u.castling;
      state.enPassant = u.enPassant;
      state.halfMove = u.halfMove;
      state.fullMove = u.fullMove;
      state.hashHi = u.hashHi;
      state.hashLo = u.hashLo;
      state.wKingSq = u.wKingSq;
      state.bKingSq = u.bKingSq;

      b[from] = u.piece;
      b[to] = EMPTY;
      if (u.captured) b[u.capSq] = u.captured;

      if (flags & FLAG_CASTLE_K) {
        const rFrom = side === WHITE ? 63 : 7;
        const rTo = side === WHITE ? 61 : 5;
        b[rFrom] = side | ROOK; b[rTo] = EMPTY;
      } else if (flags & FLAG_CASTLE_Q) {
        const rFrom = side === WHITE ? 56 : 0;
        const rTo = side === WHITE ? 59 : 3;
        b[rFrom] = side | ROOK; b[rTo] = EMPTY;
      }
    }

    function generatePseudoMoves(state, capturesOnly) {
      const moves = [];
      const b = state.board;
      const side = state.turn;
      const enemy = side ^ 8;
      const pawnDir = side === WHITE ? -1 : 1;
      const startRow = side === WHITE ? 6 : 1;
      const promoRow = side === WHITE ? 0 : 7;

      for (let sq = 0; sq < 64; sq++) {
        const p = b[sq];
        if (!p || (p & 8) !== side) continue;
        const type = p & 7;
        const r = sq >>> 3, c = sq & 7;

        if (type === PAWN) {
          const nr = r + pawnDir;
          if (nr >= 0 && nr < 8) {
            // Forward pushes
            const fSq = nr * 8 + c;
            if (!b[fSq]) {
              if (nr === promoRow) {
                moves.push(encodeMove(sq, fSq, QUEEN, 0));
                if (!capturesOnly) {
                  moves.push(encodeMove(sq, fSq, ROOK, 0));
                  moves.push(encodeMove(sq, fSq, BISHOP, 0));
                  moves.push(encodeMove(sq, fSq, KNIGHT, 0));
                }
              } else if (!capturesOnly) {
                moves.push(encodeMove(sq, fSq, 0, 0));
                if (r === startRow) {
                  const dSq = (r + 2 * pawnDir) * 8 + c;
                  if (!b[dSq]) moves.push(encodeMove(sq, dSq, 0, FLAG_DOUBLE));
                }
              }
            }
            // Captures & en passant
            for (const dc of [-1, 1]) {
              const nc = c + dc;
              if (nc < 0 || nc > 7) continue;
              const tSq = nr * 8 + nc;
              const target = b[tSq];
              if (target && (target & 8) === enemy) {
                if (nr === promoRow) {
                  moves.push(encodeMove(sq, tSq, QUEEN, FLAG_CAPTURE));
                  moves.push(encodeMove(sq, tSq, ROOK, FLAG_CAPTURE));
                  moves.push(encodeMove(sq, tSq, BISHOP, FLAG_CAPTURE));
                  moves.push(encodeMove(sq, tSq, KNIGHT, FLAG_CAPTURE));
                } else {
                  moves.push(encodeMove(sq, tSq, 0, FLAG_CAPTURE));
                }
              } else if (tSq === state.enPassant) {
                moves.push(encodeMove(sq, tSq, 0, FLAG_EP | FLAG_CAPTURE));
              }
            }
          }
        } else if (type === KNIGHT) {
          for (let i = 0; i < 8; i++) {
            const nr = r + KNIGHT_DIRS[i][0], nc = c + KNIGHT_DIRS[i][1];
            if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
            const tSq = nr * 8 + nc;
            const target = b[tSq];
            if (!target) {
              if (!capturesOnly) moves.push(encodeMove(sq, tSq, 0, 0));
            } else if ((target & 8) === enemy) {
              moves.push(encodeMove(sq, tSq, 0, FLAG_CAPTURE));
            }
          }
        } else if (type === BISHOP || type === ROOK || type === QUEEN) {
          const dirs = type === BISHOP ? DIAG_DIRS : type === ROOK ? ORTH_DIRS : KING_DIRS;
          for (let i = 0; i < dirs.length; i++) {
            const dr = dirs[i][0], dc = dirs[i][1];
            let nr = r + dr, nc = c + dc;
            while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
              const tSq = nr * 8 + nc;
              const target = b[tSq];
              if (!target) {
                if (!capturesOnly) moves.push(encodeMove(sq, tSq, 0, 0));
              } else {
                if ((target & 8) === enemy) moves.push(encodeMove(sq, tSq, 0, FLAG_CAPTURE));
                break;
              }
              nr += dr; nc += dc;
            }
          }
        } else if (type === KING) {
          for (let i = 0; i < 8; i++) {
            const nr = r + KING_DIRS[i][0], nc = c + KING_DIRS[i][1];
            if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
            const tSq = nr * 8 + nc;
            const target = b[tSq];
            if (!target) {
              if (!capturesOnly) moves.push(encodeMove(sq, tSq, 0, 0));
            } else if ((target & 8) === enemy) {
              moves.push(encodeMove(sq, tSq, 0, FLAG_CAPTURE));
            }
          }
          // Castling
          if (!capturesOnly) {
            if (side === WHITE && sq === 60) {
              if ((state.castling & CASTLE_WK) && !b[61] && !b[62] &&
                  !isSquareAttacked(state, 60, BLACK) &&
                  !isSquareAttacked(state, 61, BLACK) &&
                  !isSquareAttacked(state, 62, BLACK)) {
                moves.push(encodeMove(60, 62, 0, FLAG_CASTLE_K));
              }
              if ((state.castling & CASTLE_WQ) && !b[59] && !b[58] && !b[57] &&
                  !isSquareAttacked(state, 60, BLACK) &&
                  !isSquareAttacked(state, 59, BLACK) &&
                  !isSquareAttacked(state, 58, BLACK)) {
                moves.push(encodeMove(60, 58, 0, FLAG_CASTLE_Q));
              }
            } else if (side === BLACK && sq === 4) {
              if ((state.castling & CASTLE_BK) && !b[5] && !b[6] &&
                  !isSquareAttacked(state, 4, WHITE) &&
                  !isSquareAttacked(state, 5, WHITE) &&
                  !isSquareAttacked(state, 6, WHITE)) {
                moves.push(encodeMove(4, 6, 0, FLAG_CASTLE_K));
              }
              if ((state.castling & CASTLE_BQ) && !b[3] && !b[2] && !b[1] &&
                  !isSquareAttacked(state, 4, WHITE) &&
                  !isSquareAttacked(state, 3, WHITE) &&
                  !isSquareAttacked(state, 2, WHITE)) {
                moves.push(encodeMove(4, 2, 0, FLAG_CASTLE_Q));
              }
            }
          }
        }
      }
      return moves;
    }

    function generateLegalMoves(state, capturesOnly) {
      const pseudo = generatePseudoMoves(state, capturesOnly);
      const legal = [];
      const side = state.turn;
      for (let i = 0; i < pseudo.length; i++) {
        const m = pseudo[i];
        makeMove(state, m);
        if (!inCheck(state, side)) legal.push(m);
        unmakeMove(state);
      }
      return legal;
    }

    function moveToSAN(state, move, legalMoves) {
      const from = mFrom(move), to = mTo(move), promo = mPromo(move), flags = mFlags(move);
      const piece = state.board[from];
      const type = piece & 7;
      let san = "";

      if (flags & FLAG_CASTLE_K) san = "O-O";
      else if (flags & FLAG_CASTLE_Q) san = "O-O-O";
      else {
        const isCap = !!(flags & FLAG_CAPTURE);
        if (type === PAWN) {
          if (isCap) san += FILES[from & 7] + "x";
        } else {
          san += TYPE_CHAR[type];
          const ambig = legalMoves.filter(m =>
            m !== move &&
            mTo(m) === to &&
            state.board[mFrom(m)] === piece
          );
          if (ambig.length > 0) {
            const sameFile = ambig.some(m => (mFrom(m) & 7) === (from & 7));
            const sameRank = ambig.some(m => (mFrom(m) >>> 3) === (from >>> 3));
            if (!sameFile) san += FILES[from & 7];
            else if (!sameRank) san += RANKS[from >>> 3];
            else san += sqName(from);
          }
          if (isCap) san += "x";
        }
        san += sqName(to);
        if (promo) san += "=" + TYPE_CHAR[promo];
      }

      makeMove(state, move);
      const oppCheck = inCheck(state, state.turn);
      if (oppCheck) {
        const oppMoves = generateLegalMoves(state, false);
        san += oppMoves.length === 0 ? "#" : "+";
      }
      unmakeMove(state);
      return san;
    }

    function isInsufficientMaterial(state) {
      let wMinor = 0, bMinor = 0;
      let wBishopColor = -1, bBishopColor = -1;
      let wBishops = 0, bBishops = 0;
      for (let sq = 0; sq < 64; sq++) {
        const p = state.board[sq];
        if (!p) continue;
        const t = p & 7;
        if (t === PAWN || t === ROOK || t === QUEEN) return false;
        if (t === KNIGHT) {
          if ((p & 8) === WHITE) wMinor++; else bMinor++;
        } else if (t === BISHOP) {
          const col = ((sq >>> 3) + (sq & 7)) & 1;
          if ((p & 8) === WHITE) { wMinor++; wBishops++; wBishopColor = col; }
          else { bMinor++; bBishops++; bBishopColor = col; }
        }
      }
      if (wMinor === 0 && bMinor === 0) return true;
      if ((wMinor === 1 && bMinor === 0) || (wMinor === 0 && bMinor === 1)) return true;
      if (wMinor === 1 && bMinor === 1 && wBishops === 1 && bBishops === 1 && wBishopColor === bBishopColor) return true;
      return false;
    }

    // =========================================================================
    // EVALUATION & SEARCH (PeSTO Tapered Eval + Alpha-Beta + Quiescence + TT)
    // =========================================================================
    const INF = 100000;
    const MATE = 90000;

    function evaluate(state) {
      const b = state.board;
      let mgW = 0, mgB = 0, egW = 0, egB = 0, phase = 0;
      let wBish = 0, bBish = 0;
      let wPawnsFile = [0,0,0,0,0,0,0,0];
      let bPawnsFile = [0,0,0,0,0,0,0,0];

      for (let sq = 0; sq < 64; sq++) {
        const p = b[sq];
        if (!p) continue;
        const t = p & 7;
        phase += PHASE_INC[t];
        if ((p & 8) === WHITE) {
          mgW += MG_TABLE[p][sq];
          egW += EG_TABLE[p][sq];
          if (t === BISHOP) wBish++;
          else if (t === PAWN) wPawnsFile[sq & 7]++;
        } else {
          mgB += MG_TABLE[p][sq];
          egB += EG_TABLE[p][sq];
          if (t === BISHOP) bBish++;
          else if (t === PAWN) bPawnsFile[sq & 7]++;
        }
      }

      // Bishop pair bonus
      if (wBish >= 2) { mgW += 28; egW += 42; }
      if (bBish >= 2) { mgB += 28; egB += 42; }

      // Minor pawn structure penalty (doubled pawns)
      for (let f = 0; f < 8; f++) {
        if (wPawnsFile[f] > 1) { mgW -= 10 * (wPawnsFile[f] - 1); egW -= 18 * (wPawnsFile[f] - 1); }
        if (bPawnsFile[f] > 1) { mgB -= 10 * (bPawnsFile[f] - 1); egB -= 18 * (bPawnsFile[f] - 1); }
      }

      const mgScore = mgW - mgB;
      const egScore = egW - egB;
      const mgPhase = phase > 24 ? 24 : phase;
      const egPhase = 24 - mgPhase;
      let score = ((mgScore * mgPhase) + (egScore * egPhase)) / 24;
      score = Math.round(score);
      return state.turn === WHITE ? score : -score;
    }

    const TT_SIZE = 1 << 16; // 65536 entries
    const TT_MASK = TT_SIZE - 1;
    const TT_EXACT = 0, TT_LOWER = 1, TT_UPPER = 2;
    let ttHashHi = new Uint32Array(TT_SIZE);
    let ttHashLo = new Uint32Array(TT_SIZE);
    let ttDepth = new Int8Array(TT_SIZE);
    let ttFlag = new Uint8Array(TT_SIZE);
    let ttScore = new Int32Array(TT_SIZE);
    let ttMove = new Int32Array(TT_SIZE);

    function clearTT() {
      ttDepth.fill(-1);
    }
    clearTT();

    let killerMoves = Array.from({ length: 64 }, () => [0, 0]);
    let historyHeur = Array.from({ length: 16 }, () => new Int32Array(64));
    let searchDeadline = 0;
    let searchAborted = false;
    let searchNodes = 0;

    function scoreMoveForOrder(state, move, ttBest, ply) {
      if (move === ttBest) return 10000000;
      const flags = mFlags(move);
      const promo = mPromo(move);
      if (flags & FLAG_CAPTURE) {
        const victim = (flags & FLAG_EP) ? PAWN : (state.board[mTo(move)] & 7);
        const attacker = state.board[mFrom(move)] & 7;
        return 1000000 + PIECE_VALUES[victim] * 10 - PIECE_VALUES[attacker];
      }
      if (promo) return 900000 + PIECE_VALUES[promo];
      if (ply < 64) {
        if (killerMoves[ply][0] === move) return 800000;
        if (killerMoves[ply][1] === move) return 790000;
      }
      return historyHeur[state.board[mFrom(move)]][mTo(move)];
    }

    function orderMoves(state, moves, ttBest, ply) {
      const scores = new Int32Array(moves.length);
      for (let i = 0; i < moves.length; i++) {
        scores[i] = scoreMoveForOrder(state, moves[i], ttBest, ply);
      }
      // Simple insertion/selection sort (fast for typical <=40 moves)
      for (let i = 0; i < moves.length - 1; i++) {
        let bestIdx = i;
        for (let j = i + 1; j < moves.length; j++) {
          if (scores[j] > scores[bestIdx]) bestIdx = j;
        }
        if (bestIdx !== i) {
          const tm = moves[i]; moves[i] = moves[bestIdx]; moves[bestIdx] = tm;
          const ts = scores[i]; scores[i] = scores[bestIdx]; scores[bestIdx] = ts;
        }
      }
    }

    function quiescence(state, alpha, beta, qDepth) {
      searchNodes++;
      if ((searchNodes & 1023) === 0 && performance.now() > searchDeadline) {
        searchAborted = true;
        return 0;
      }
      const standPat = evaluate(state);
      if (qDepth >= 5) return standPat;
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;

      const moves = generatePseudoMoves(state, true);
      orderMoves(state, moves, 0, 63);
      const side = state.turn;

      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        makeMove(state, m);
        if (inCheck(state, side)) { unmakeMove(state); continue; }
        const score = -quiescence(state, -beta, -alpha, qDepth + 1);
        unmakeMove(state);
        if (searchAborted) return 0;
        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
      }
      return alpha;
    }

    function alphaBeta(state, depth, alpha, beta, ply, repSet) {
      searchNodes++;
      if ((searchNodes & 1023) === 0 && performance.now() > searchDeadline) {
        searchAborted = true;
        return 0;
      }

      if (ply > 0) {
        const pk = posKey(state);
        if (repSet.get(pk) >= 2 || state.halfMove >= 100) return 0;
      }

      const checked = inCheck(state, state.turn);
      if (checked && depth < 12) depth++; // check extension

      if (depth <= 0) return quiescence(state, alpha, beta, 0);

      const alphaOrig = alpha;
      const idx = state.hashLo & TT_MASK;
      let ttBest = 0;
      if (ttDepth[idx] >= 0 && ttHashHi[idx] === state.hashHi && ttHashLo[idx] === state.hashLo) {
        ttBest = ttMove[idx];
        if (ttDepth[idx] >= depth && ply > 0) {
          let ts = ttScore[idx];
          if (ts > MATE - 100) ts -= ply;
          else if (ts < -MATE + 100) ts += ply;
          if (ttFlag[idx] === TT_EXACT) return ts;
          if (ttFlag[idx] === TT_LOWER && ts >= beta) return ts;
          if (ttFlag[idx] === TT_UPPER && ts <= alpha) return ts;
        }
      }

      const pseudo = generatePseudoMoves(state, false);
      orderMoves(state, pseudo, ttBest, ply);

      const side = state.turn;
      let bestScore = -INF;
      let bestMove = 0;
      let legalCount = 0;

      for (let i = 0; i < pseudo.length; i++) {
        const m = pseudo[i];
        makeMove(state, m);
        if (inCheck(state, side)) { unmakeMove(state); continue; }
        legalCount++;

        const pk = posKey(state);
        const prevCnt = repSet.get(pk) || 0;
        repSet.set(pk, prevCnt + 1);

        let score;
        if (legalCount === 1) {
          score = -alphaBeta(state, depth - 1, -beta, -alpha, ply + 1, repSet);
        } else {
          score = -alphaBeta(state, depth - 1, -alpha - 1, -alpha, ply + 1, repSet);
          if (!searchAborted && score > alpha && score < beta) {
            score = -alphaBeta(state, depth - 1, -beta, -alpha, ply + 1, repSet);
          }
        }

        if (prevCnt === 0) repSet.delete(pk); else repSet.set(pk, prevCnt);
        unmakeMove(state);

        if (searchAborted) return 0;

        if (score > bestScore) {
          bestScore = score;
          bestMove = m;
          if (score > alpha) {
            alpha = score;
            if (alpha >= beta) {
              if (!(mFlags(m) & FLAG_CAPTURE) && !mPromo(m) && ply < 64) {
                if (killerMoves[ply][0] !== m) {
                  killerMoves[ply][1] = killerMoves[ply][0];
                  killerMoves[ply][0] = m;
                }
                const piece = state.board[mFrom(m)];
                historyHeur[piece][mTo(m)] += depth * depth;
              }
              break;
            }
          }
        }
      }

      if (legalCount === 0) {
        return checked ? (-MATE + ply) : 0;
      }

      // Save to TT
      let storeScore = bestScore;
      if (storeScore > MATE - 100) storeScore += ply;
      else if (storeScore < -MATE + 100) storeScore -= ply;
      ttHashHi[idx] = state.hashHi;
      ttHashLo[idx] = state.hashLo;
      ttDepth[idx] = depth;
      ttScore[idx] = storeScore;
      ttMove[idx] = bestMove;
      ttFlag[idx] = bestScore <= alphaOrig ? TT_UPPER : (bestScore >= beta ? TT_LOWER : TT_EXACT);

      return bestScore;
    }

    function findBestMove(state, level, positionCounts, uciHistory, forHint) {
      const legal = generateLegalMoves(state, false);
      if (legal.length === 0) return { move: 0, score: 0 };
      if (legal.length === 1) return { move: legal[0], score: evaluate(state) };

      // Opening book lookup (used on levels 2+ or hints)
      if (!forHint && level >= 2 && uciHistory.length < 10) {
        const key = uciHistory.join(" ");
        const entry = OPENING_BOOK[key];
        if (entry && entry.moves.length > 0) {
          const validBook = entry.moves
            .map(u => legal.find(m => moveToUCI(m) === u))
            .filter(Boolean);
          if (validBook.length > 0 && Math.random() < (level >= 3 ? 0.9 : 0.7)) {
            const pick = validBook[Math.floor(Math.random() * validBook.length)];
            return { move: pick, score: evaluate(state) };
          }
        }
      }

      const maxDepth = forHint ? 3 : [1, 1, 2, 3, 5][level];
      const timeBudget = forHint ? 750 : [250, 250, 450, 900, 1700][level];
      searchDeadline = performance.now() + timeBudget;
      searchAborted = false;
      searchNodes = 0;

      // Decay history heuristic
      for (let p = 0; p < 16; p++) {
        for (let sq = 0; sq < 64; sq++) historyHeur[p][sq] >>>= 2;
      }

      const repSet = new Map(positionCounts);
      let bestMove = legal[0];
      let bestScore = -INF;

      // Level 1: score root moves directly and pick with beginner inaccuracy
      if (!forHint && level === 1) {
        const scored = [];
        for (const m of legal) {
          makeMove(state, m);
          const sc = -quiescence(state, -INF, INF, 0) + (Math.random() * 140 - 70);
          unmakeMove(state);
          scored.push({ m, sc });
        }
        scored.sort((a, b) => b.sc - a.sc);
        const topK = Math.min(3, scored.length);
        const pick = scored[Math.floor(Math.random() * topK)];
        return { move: pick.m, score: Math.round(pick.sc) };
      }

      // Iterative deepening
      let lastScored = [];
      for (let d = 1; d <= maxDepth; d++) {
        let iterBestMove = bestMove;
        let iterBestScore = -INF;
        let alpha = -INF, beta = INF;
        const iterScored = [];

        orderMoves(state, legal, bestMove, 0);

        for (let i = 0; i < legal.length; i++) {
          const m = legal[i];
          makeMove(state, m);
          const pk = posKey(state);
          const prevCnt = repSet.get(pk) || 0;
          repSet.set(pk, prevCnt + 1);

          let score;
          if (i === 0) {
            score = -alphaBeta(state, d - 1, -beta, -alpha, 1, repSet);
          } else {
            score = -alphaBeta(state, d - 1, -alpha - 1, -alpha, 1, repSet);
            if (!searchAborted && score > alpha && score < beta) {
              score = -alphaBeta(state, d - 1, -beta, -alpha, 1, repSet);
            }
          }

          if (prevCnt === 0) repSet.delete(pk); else repSet.set(pk, prevCnt);
          unmakeMove(state);

          if (searchAborted) break;

          iterScored.push({ m, sc: score });
          if (score > iterBestScore) {
            iterBestScore = score;
            iterBestMove = m;
            if (score > alpha) alpha = score;
          }
        }

        if (searchAborted) break;
        bestMove = iterBestMove;
        bestScore = iterBestScore;
        lastScored = iterScored;
        if (Math.abs(bestScore) > MATE - 100) break;
      }

      // Slight variety on Medium level when two moves are virtually equal
      if (!forHint && level === 2 && lastScored.length >= 2) {
        lastScored.sort((a, b) => b.sc - a.sc);
        const candidates = lastScored.filter(x => lastScored[0].sc - x.sc <= 35);
        if (candidates.length > 1) {
          const pick = candidates[Math.floor(Math.random() * Math.min(3, candidates.length))];
          bestMove = pick.m;
          bestScore = pick.sc;
        }
      }

      return { move: bestMove, score: bestScore };
    }

    // =========================================================================
    

  function exportFEN(state) {
    const pieceChar = ["", "P", "N", "B", "R", "Q", "K", "", "", "p", "n", "b", "r", "q", "k"];
    const rows = [];
    for (let r = 0; r < 8; r++) {
      let row = "";
      let empty = 0;
      for (let c = 0; c < 8; c++) {
        const p = state.board[r * 8 + c];
        if (!p) empty++;
        else {
          if (empty) { row += empty; empty = 0; }
          row += pieceChar[p];
        }
      }
      if (empty) row += empty;
      rows.push(row);
    }
    const turn = state.turn === BLACK ? "b" : "w";
    let castle = "";
    if (state.castling & CASTLE_WK) castle += "K";
    if (state.castling & CASTLE_WQ) castle += "Q";
    if (state.castling & CASTLE_BK) castle += "k";
    if (state.castling & CASTLE_BQ) castle += "q";
    if (!castle) castle = "-";
    const ep = state.enPassant === -1 ? "-" : sqName(state.enPassant);
    return rows.join("/") + " " + turn + " " + castle + " " + ep + " " + state.halfMove + " " + state.fullMove;
  }

  function findMoveByUCI(state, uci) {
    if (typeof uci !== "string" || uci.length < 4) return 0;
    const legal = generateLegalMoves(state, false);
    const target = uci.toLowerCase();
    for (let i = 0; i < legal.length; i++) {
      if (moveToUCI(legal[i]) === target) return legal[i];
    }
    return 0;
  }

  function getGameStatus(state, positionCounts) {
    const legal = generateLegalMoves(state, false);
    const checked = inCheck(state, state.turn);
    if (legal.length === 0) {
      if (checked) {
        const winner = state.turn ^ 8;
        return { over: true, reason: "checkmate", winner: winner === WHITE ? "w" : "b", inCheck: true, legal };
      }
      return { over: true, reason: "stalemate", winner: null, inCheck: false, legal };
    }
    if (isInsufficientMaterial(state)) {
      return { over: true, reason: "insufficient", winner: null, inCheck: checked, legal };
    }
    if (positionCounts && (positionCounts.get(posKey(state)) || 0) >= 3) {
      return { over: true, reason: "threefold", winner: null, inCheck: checked, legal };
    }
    if (state.halfMove >= 100) {
      return { over: true, reason: "fifty", winner: null, inCheck: checked, legal };
    }
    return { over: false, reason: null, winner: null, inCheck: checked, legal };
  }

  return {
    EMPTY, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING,
    WHITE, BLACK, WP, WN, WB, WR, WQ, WK, BP, BN, BB, BR, BQ, BK,
    CASTLE_WK, CASTLE_WQ, CASTLE_BK, CASTLE_BQ,
    FLAG_EP, FLAG_CASTLE_K, FLAG_CASTLE_Q, FLAG_DOUBLE, FLAG_CAPTURE,
    FILES, RANKS, TYPE_CHAR, MAT_DISPLAY, START_FEN, OPENING_BOOK, MATE,
    createEmptyState, loadFEN, exportFEN, recomputeHashAndKings,
    encodeMove, mFrom, mTo, mPromo, mFlags, moveToUCI, sqName, posKey,
    isSquareAttacked, inCheck, makeMove, unmakeMove,
    generateLegalMoves, findMoveByUCI, moveToSAN, isInsufficientMaterial,
    getGameStatus, evaluate, clearTT, findBestMove
  };
});
