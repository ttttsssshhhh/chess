/* NightBoard Local Chess Search Engine (Level 1: 100 Elo -> Level 10: Grandmaster) */
(() => {
  'use strict';

  const PIECE_VALUES_MG = { P: 82, N: 337, B: 365, R: 477, Q: 1025, K: 20000 };
  const PIECE_VALUES_EG = { P: 94, N: 281, B: 297, R: 512, Q: 936, K: 20000 };
  const PHASE_WEIGHTS = { P: 0, N: 1, B: 1, R: 2, Q: 4, K: 0 };

  // PeSTO-inspired Middlegame & Endgame Piece-Square Tables (from White's perspective, row 0 = rank 8)
  const PST_MG = {
    P: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [98, 134, 61, 95, 68, 126, 34, -11],
      [-6, 7, 26, 31, 65, 56, 25, -20],
      [-14, 13, 6, 21, 23, 12, 17, -23],
      [-27, -2, -5, 12, 17, 6, 10, -25],
      [-26, -4, -4, -10, 3, 3, 33, -12],
      [-35, -1, -20, -23, -15, 24, 38, -22],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    N: [
      [-167, -89, -34, -49, 61, -97, -15, -107],
      [-73, -41, 72, 36, 23, 62, 7, -17],
      [-47, 60, 37, 65, 84, 129, 73, 44],
      [-9, 17, 19, 53, 37, 69, 18, 22],
      [-13, 4, 16, 13, 28, 19, 21, -8],
      [-23, -9, 12, 10, 19, 17, 25, -16],
      [-29, -53, -12, -3, -1, 18, -14, -19],
      [-105, -21, -58, -33, -17, -28, -19, -23],
    ],
    B: [
      [-29, 4, -82, -37, -25, -42, 7, -8],
      [-26, 16, -18, -13, 30, 59, 18, -47],
      [-16, 37, 43, 40, 35, 50, 37, -2],
      [-4, 5, 19, 50, 37, 37, 7, -2],
      [-6, 13, 13, 26, 34, 12, 10, 4],
      [0, 15, 15, 15, 14, 27, 18, 10],
      [4, 15, 16, 0, 7, 21, 33, 1],
      [-33, -3, -14, -21, -13, -12, -39, -21],
    ],
    R: [
      [32, 42, 32, 51, 63, 9, 31, 43],
      [27, 32, 58, 62, 80, 67, 26, 44],
      [-5, 19, 26, 36, 17, 45, 61, 16],
      [-24, -11, 7, 26, 24, 35, -8, -20],
      [-36, -26, -12, -1, 9, -7, 6, -23],
      [-45, -25, -16, -17, 3, 0, -5, -33],
      [-44, -16, -20, -9, -1, 11, -6, -71],
      [-19, -13, 1, 17, 16, 7, -37, -26],
    ],
    Q: [
      [-28, 0, 29, 12, 59, 44, 43, 45],
      [-24, -39, -5, 1, -16, 57, 28, 54],
      [-13, -17, 7, 8, 29, 56, 47, 57],
      [-27, -27, -16, -16, -1, 17, -2, 1],
      [-9, -26, -9, -10, -2, -4, 3, -3],
      [-14, 2, -11, -2, -5, 2, 14, 5],
      [-35, -8, 11, 2, 8, 15, -3, 1],
      [-1, -18, -9, 10, -15, -25, -31, -50],
    ],
    K: [
      [-65, 23, 16, -15, -56, -34, 2, 13],
      [29, -1, -20, -7, -8, -4, -38, -29],
      [-9, 24, 2, -16, -20, 6, 22, -22],
      [-17, -20, -12, -27, -30, -25, -14, -36],
      [-49, -1, -27, -39, -46, -44, -33, -51],
      [-14, -14, -22, -46, -44, -30, -15, -27],
      [1, 7, -8, -64, -43, -16, 9, 8],
      [-15, 36, 12, -54, 8, -28, 24, 14],
    ],
  };

  const PST_EG = {
    P: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [178, 173, 158, 134, 147, 132, 165, 187],
      [94, 100, 85, 67, 56, 53, 82, 84],
      [32, 24, 13, 5, -2, 4, 17, 17],
      [13, 9, -3, -7, -7, -8, 3, -1],
      [4, 7, -6, 1, 0, -5, -1, -8],
      [13, 8, 8, 10, 13, 0, 2, -7],
      [0, 0, 0, 0, 0, 0, 0, 0],
    ],
    N: [
      [-58, -38, -13, -28, -31, -27, -63, -99],
      [-25, -8, -25, -2, -9, -25, -24, -52],
      [-24, -20, 10, 9, -1, -9, -19, -41],
      [-17, 3, 22, 22, 22, 11, 8, -18],
      [-18, -6, 16, 25, 16, 17, 4, -18],
      [-23, -3, -1, 15, 10, -3, -20, -22],
      [-42, -20, -10, -5, -2, -20, -23, -44],
      [-29, -51, -23, -15, -22, -18, -50, -64],
    ],
    B: [
      [-14, -21, -11, -8, -7, -9, -17, -24],
      [-8, -4, 7, -12, -3, -13, -4, -14],
      [2, -8, 0, -1, -2, 6, 0, 4],
      [-3, 9, 12, 9, 14, 10, 3, 2],
      [-6, 3, 13, 19, 7, 10, -3, -9],
      [-12, -3, 8, 10, 13, 3, -7, -15],
      [-14, -18, -7, -1, 4, -9, -15, -27],
      [-23, -9, -23, -5, -9, -16, -5, -17],
    ],
    R: [
      [13, 10, 18, 15, 12, 12, 8, 5],
      [11, 13, 13, 11, -3, 3, 8, 3],
      [7, 7, 7, 5, 4, -3, -5, -3],
      [4, 3, 13, 1, 2, 1, -1, 2],
      [3, 5, 8, 4, -5, -6, -8, -11],
      [-4, 0, -5, -1, -7, -12, -8, -16],
      [-6, -6, 0, 2, -9, -9, -11, -3],
      [-9, 2, 3, -1, -5, -13, 4, -20],
    ],
    Q: [
      [-9, 22, 22, 27, 27, 19, 10, 20],
      [-17, 20, 32, 41, 58, 25, 30, 0],
      [-20, 6, 9, 49, 47, 35, 19, 9],
      [3, 22, 24, 45, 57, 40, 57, 36],
      [-18, 28, 19, 47, 31, 34, 39, 23],
      [-16, -27, 15, 6, 9, 17, 10, 5],
      [-22, -23, -30, -16, -16, -23, -36, -32],
      [-33, -28, -22, -43, -5, -32, -20, -41],
    ],
    K: [
      [-74, -35, -18, -18, -11, 15, 4, -17],
      [-12, 17, 14, 17, 17, 38, 23, 11],
      [10, 17, 23, 15, 20, 45, 44, 13],
      [-8, 22, 24, 27, 26, 33, 26, 3],
      [-18, -4, 21, 24, 27, 23, 9, -11],
      [-19, -3, 11, 21, 23, 16, 7, -9],
      [-27, -11, 4, 13, 14, 4, -5, -17],
      [-53, -34, -21, -11, -28, -14, -24, -43],
    ],
  };

  // Level configurations: Level 1 (100 Elo) -> Level 10 (Grandmaster 2750+ Elo)
  const LEVEL_CONFIGS = {
    1: { maxDepth: 1, timeMs: 80, noiseCp: 700, randomChance: 0.72, quiescence: false, useBook: false, fullEval: false },
    2: { maxDepth: 1, timeMs: 100, noiseCp: 320, randomChance: 0.35, quiescence: false, useBook: false, fullEval: false },
    3: { maxDepth: 1, timeMs: 140, noiseCp: 180, randomChance: 0.14, quiescence: true, useBook: false, fullEval: false },
    4: { maxDepth: 2, timeMs: 220, noiseCp: 105, randomChance: 0.04, quiescence: true, useBook: false, fullEval: true },
    5: { maxDepth: 2, timeMs: 320, noiseCp: 55, randomChance: 0, quiescence: true, useBook: true, fullEval: true },
    6: { maxDepth: 3, timeMs: 450, noiseCp: 26, randomChance: 0, quiescence: true, useBook: true, fullEval: true },
    7: { maxDepth: 4, timeMs: 650, noiseCp: 10, randomChance: 0, quiescence: true, useBook: true, fullEval: true },
    8: { maxDepth: 5, timeMs: 900, noiseCp: 0, randomChance: 0, quiescence: true, useBook: true, fullEval: true },
    9: { maxDepth: 6, timeMs: 1150, noiseCp: 0, randomChance: 0, quiescence: true, useBook: true, fullEval: true },
    10: { maxDepth: 8, timeMs: 1450, noiseCp: 0, randomChance: 0, quiescence: true, useBook: true, fullEval: true },
  };

  // Compact principled Opening Book (algebraic coordinate strings like "e2e4")
  const OPENING_BOOK = {
    '': ['e2e4', 'd2d4', 'c2c4', 'g1f3'],
    'e2e4': ['e7e5', 'c7c5', 'e7e6', 'c7c6'],
    'e2e4 e7e5': ['g1f3', 'f1c4'],
    'e2e4 e7e5 g1f3': ['b8c6', 'g8f6'],
    'e2e4 e7e5 g1f3 b8c6': ['f1b5', 'f1c4', 'd2d4'],
    'e2e4 e7e5 g1f3 b8c6 f1b5': ['a7a6', 'g8f6'],
    'e2e4 e7e5 g1f3 b8c6 f1c4': ['f8c5', 'g8f6'],
    'e2e4 c7c5': ['g1f3', 'b1c3'],
    'e2e4 c7c5 g1f3': ['d7d6', 'b8c6', 'e7e6'],
    'e2e4 c7c5 g1f3 d7d6': ['d2d4'],
    'e2e4 c7c5 g1f3 d7d6 d2d4': ['c5d4'],
    'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4': ['f3d4'],
    'e2e4 e7e6': ['d2d4'],
    'e2e4 e7e6 d2d4': ['d7d5'],
    'e2e4 c7c6': ['d2d4'],
    'e2e4 c7c6 d2d4': ['d7d5'],
    'd2d4': ['d7d5', 'g8f6', 'e7e6'],
    'd2d4 d7d5': ['c2c4', 'g1f3'],
    'd2d4 d7d5 c2c4': ['e7e6', 'c7c6'],
    'd2d4 d7d5 c2c4 e7e6': ['b1c3', 'g1f3'],
    'd2d4 g8f6': ['c2c4', 'g1f3'],
    'd2d4 g8f6 c2c4': ['e7e6', 'g7g6'],
    'd2d4 g8f6 c2c4 g7g6': ['b1c3', 'g1f3'],
    'd2d4 g8f6 c2c4 g7g6 b1c3': ['f8g7', 'd7d5'],
    'c2c4': ['e7e5', 'g8f6', 'c7c5'],
    'g1f3': ['d7d5', 'g8f6', 'c7c5'],
  };

  // Deterministic PRNG for Zobrist hashing
  let randSeed = 0x9e3779b9;
  function nextU32() {
    randSeed ^= randSeed << 13;
    randSeed ^= randSeed >>> 17;
    randSeed ^= randSeed << 5;
    return randSeed >>> 0;
  }

  const PIECE_TYPES_LIST = ['wP', 'wN', 'wB', 'wR', 'wQ', 'wK', 'bP', 'bN', 'bB', 'bR', 'bQ', 'bK'];
  const PIECE_IDX = {};
  PIECE_TYPES_LIST.forEach((p, idx) => {
    PIECE_IDX[p] = idx;
  });

  const ZOBRIST_PIECE_HI = new Uint32Array(12 * 64);
  const ZOBRIST_PIECE_LO = new Uint32Array(12 * 64);
  for (let i = 0; i < 12 * 64; i += 1) {
    ZOBRIST_PIECE_HI[i] = nextU32();
    ZOBRIST_PIECE_LO[i] = nextU32();
  }
  const ZOBRIST_TURN_HI = nextU32();
  const ZOBRIST_TURN_LO = nextU32();
  const ZOBRIST_CASTLE_HI = new Uint32Array(16);
  const ZOBRIST_CASTLE_LO = new Uint32Array(16);
  for (let i = 0; i < 16; i += 1) {
    ZOBRIST_CASTLE_HI[i] = nextU32();
    ZOBRIST_CASTLE_LO[i] = nextU32();
  }
  const ZOBRIST_EP_HI = new Uint32Array(9);
  const ZOBRIST_EP_LO = new Uint32Array(9);
  for (let i = 0; i < 9; i += 1) {
    ZOBRIST_EP_HI[i] = nextU32();
    ZOBRIST_EP_LO[i] = nextU32();
  }

  function hashPosition(pos) {
    let hi = 0;
    let lo = 0;
    const board = pos.board;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (p) {
          const idx = PIECE_IDX[p] * 64 + (r * 8 + c);
          hi ^= ZOBRIST_PIECE_HI[idx];
          lo ^= ZOBRIST_PIECE_LO[idx];
        }
      }
    }
    if (pos.turn === 'b') {
      hi ^= ZOBRIST_TURN_HI;
      lo ^= ZOBRIST_TURN_LO;
    }
    const castleMask =
      (pos.castling.wK ? 1 : 0) |
      (pos.castling.wQ ? 2 : 0) |
      (pos.castling.bK ? 4 : 0) |
      (pos.castling.bQ ? 8 : 0);
    hi ^= ZOBRIST_CASTLE_HI[castleMask];
    lo ^= ZOBRIST_CASTLE_LO[castleMask];
    const epCol = pos.enPassant ? pos.enPassant.c : 8;
    hi ^= ZOBRIST_EP_HI[epCol];
    lo ^= ZOBRIST_EP_LO[epCol];
    return { hi: hi >>> 0, lo: lo >>> 0 };
  }

  // Transposition Table (2^16 = 65536 slots)
  const TT_SIZE = 1 << 16;
  const TT_MASK = TT_SIZE - 1;
  const TT_EXACT = 0;
  const TT_LOWER = 1;
  const TT_UPPER = 2;

  const ttHi = new Uint32Array(TT_SIZE);
  const ttLo = new Uint32Array(TT_SIZE);
  const ttDepth = new Int8Array(TT_SIZE);
  const ttFlag = new Uint8Array(TT_SIZE);
  const ttScore = new Int32Array(TT_SIZE);
  const ttMove = new Int32Array(TT_SIZE); // packed move: fromR(3)|fromC(3)|toR(3)|toC(3)|promo(3)

  function packMove(m) {
    if (!m) return 0;
    const promoCode = m.promotion === 'Q' ? 1 : m.promotion === 'R' ? 2 : m.promotion === 'B' ? 3 : m.promotion === 'N' ? 4 : 0;
    return (
      ((m.fromR & 7) << 12) |
      ((m.fromC & 7) << 9) |
      ((m.toR & 7) << 6) |
      ((m.toC & 7) << 3) |
      (promoCode & 7) |
      0x8000
    );
  }

  function samePacked(m, packed) {
    if (!packed) return false;
    return packMove(m) === packed;
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function opponentOf(c) {
    return c === 'w' ? 'b' : 'w';
  }

  function clonePosition(pos) {
    return {
      board: pos.board.map((r) => r.slice()),
      turn: pos.turn,
      castling: { ...pos.castling },
      enPassant: pos.enPassant ? { ...pos.enPassant } : null,
      halfmoveClock: pos.halfmoveClock,
      fullmoveNumber: pos.fullmoveNumber,
    };
  }

  function findKing(board, color) {
    const target = `${color}K`;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        if (board[r][c] === target) return { r, c };
      }
    }
    return null;
  }

  function isSquareAttacked(board, targetR, targetC, byColor) {
    const pawnDir = byColor === 'w' ? 1 : -1;
    if (inBounds(targetR + pawnDir, targetC - 1) && board[targetR + pawnDir][targetC - 1] === `${byColor}P`) return true;
    if (inBounds(targetR + pawnDir, targetC + 1) && board[targetR + pawnDir][targetC + 1] === `${byColor}P`) return true;

    const knightDeltas = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (let i = 0; i < 8; i += 1) {
      const nr = targetR + knightDeltas[i][0];
      const nc = targetC + knightDeltas[i][1];
      if (inBounds(nr, nc) && board[nr][nc] === `${byColor}N`) return true;
    }

    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const kr = targetR + dr;
        const kc = targetC + dc;
        if (inBounds(kr, kc) && board[kr][kc] === `${byColor}K`) return true;
      }
    }

    const ortho = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let i = 0; i < 4; i += 1) {
      let r = targetR + ortho[i][0];
      let c = targetC + ortho[i][1];
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p === `${byColor}R` || p === `${byColor}Q`) return true;
          break;
        }
        r += ortho[i][0];
        c += ortho[i][1];
      }
    }

    const diag = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (let i = 0; i < 4; i += 1) {
      let r = targetR + diag[i][0];
      let c = targetC + diag[i][1];
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p === `${byColor}B` || p === `${byColor}Q`) return true;
          break;
        }
        r += diag[i][0];
        c += diag[i][1];
      }
    }
    return false;
  }

  function isKingInCheck(board, color) {
    const k = findKing(board, color);
    if (!k) return false;
    return isSquareAttacked(board, k.r, k.c, opponentOf(color));
  }

  function applyMove(pos, move) {
    const next = clonePosition(pos);
    const board = next.board;
    const movingPiece = board[move.fromR][move.fromC];
    const color = movingPiece[0];
    const type = movingPiece[1];
    let capturedPiece = board[move.toR][move.toC];

    if (move.isEnPassant) {
      const capRow = color === 'w' ? move.toR + 1 : move.toR - 1;
      capturedPiece = board[capRow][move.toC];
      board[capRow][move.toC] = null;
    }

    board[move.fromR][move.fromC] = null;
    board[move.toR][move.toC] = move.promotion ? `${color}${move.promotion}` : movingPiece;

    if (move.isCastle === 'K') {
      board[move.toR][5] = board[move.toR][7];
      board[move.toR][7] = null;
    } else if (move.isCastle === 'Q') {
      board[move.toR][3] = board[move.toR][0];
      board[move.toR][0] = null;
    }

    if (type === 'K') {
      next.castling[`${color}K`] = false;
      next.castling[`${color}Q`] = false;
    }
    if (type === 'R') {
      if (color === 'w') {
        if (move.fromR === 7 && move.fromC === 0) next.castling.wQ = false;
        if (move.fromR === 7 && move.fromC === 7) next.castling.wK = false;
      } else {
        if (move.fromR === 0 && move.fromC === 0) next.castling.bQ = false;
        if (move.fromR === 0 && move.fromC === 7) next.castling.bK = false;
      }
    }
    if (move.toR === 7 && move.toC === 0) next.castling.wQ = false;
    if (move.toR === 7 && move.toC === 7) next.castling.wK = false;
    if (move.toR === 0 && move.toC === 0) next.castling.bQ = false;
    if (move.toR === 0 && move.toC === 7) next.castling.bK = false;

    if (type === 'P' && Math.abs(move.toR - move.fromR) === 2) {
      next.enPassant = { r: (move.fromR + move.toR) / 2, c: move.fromC };
    } else {
      next.enPassant = null;
    }

    next.halfmoveClock = type === 'P' || capturedPiece ? 0 : next.halfmoveClock + 1;
    if (color === 'b') next.fullmoveNumber += 1;
    next.turn = opponentOf(color);
    return next;
  }

  function generateLegalMoves(pos, capturesOnly = false) {
    const color = pos.turn;
    const opp = opponentOf(color);
    const board = pos.board;
    const candidates = [];

    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const piece = board[r][c];
        if (!piece || piece[0] !== color) continue;
        const type = piece[1];

        if (type === 'P') {
          const dir = color === 'w' ? -1 : 1;
          const startRow = color === 'w' ? 6 : 1;
          const promoRow = color === 'w' ? 0 : 7;

          const oneR = r + dir;
          if (inBounds(oneR, c) && !board[oneR][c]) {
            if (oneR === promoRow) {
              for (const promo of ['Q', 'R', 'B', 'N']) {
                candidates.push({ fromR: r, fromC: c, toR: oneR, toC: c, promotion: promo });
              }
            } else if (!capturesOnly) {
              candidates.push({ fromR: r, fromC: c, toR: oneR, toC: c });
              const twoR = r + dir * 2;
              if (r === startRow && !board[twoR][c]) {
                candidates.push({ fromR: r, fromC: c, toR: twoR, toC: c });
              }
            }
          }

          for (const dc of [-1, 1]) {
            const capR = r + dir;
            const capC = c + dc;
            if (!inBounds(capR, capC)) continue;
            const target = board[capR][capC];
            if (target && target[0] === opp) {
              if (capR === promoRow) {
                for (const promo of ['Q', 'R', 'B', 'N']) {
                  candidates.push({ fromR: r, fromC: c, toR: capR, toC: capC, promotion: promo, isCapture: true });
                }
              } else {
                candidates.push({ fromR: r, fromC: c, toR: capR, toC: capC, isCapture: true });
              }
            } else if (pos.enPassant && pos.enPassant.r === capR && pos.enPassant.c === capC) {
              candidates.push({ fromR: r, fromC: c, toR: capR, toC: capC, isEnPassant: true, isCapture: true });
            }
          }
        } else if (type === 'N') {
          const deltas = [
            [-2, -1], [-2, 1], [-1, -2], [-1, 2],
            [1, -2], [1, 2], [2, -1], [2, 1],
          ];
          for (let i = 0; i < 8; i += 1) {
            const nr = r + deltas[i][0];
            const nc = c + deltas[i][1];
            if (!inBounds(nr, nc)) continue;
            const target = board[nr][nc];
            if (target) {
              if (target[0] === opp) candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: true });
            } else if (!capturesOnly) {
              candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc });
            }
          }
        } else if (type === 'B' || type === 'R' || type === 'Q') {
          const dirs = [];
          if (type === 'B' || type === 'Q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
          if (type === 'R' || type === 'Q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
          for (let i = 0; i < dirs.length; i += 1) {
            let nr = r + dirs[i][0];
            let nc = c + dirs[i][1];
            while (inBounds(nr, nc)) {
              const target = board[nr][nc];
              if (!target) {
                if (!capturesOnly) candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc });
              } else {
                if (target[0] === opp) candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: true });
                break;
              }
              nr += dirs[i][0];
              nc += dirs[i][1];
            }
          }
        } else if (type === 'K') {
          for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
              if (dr === 0 && dc === 0) continue;
              const nr = r + dr;
              const nc = c + dc;
              if (!inBounds(nr, nc)) continue;
              const target = board[nr][nc];
              if (target) {
                if (target[0] === opp) candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: true });
              } else if (!capturesOnly) {
                candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc });
              }
            }
          }

          if (!capturesOnly) {
            const homeRow = color === 'w' ? 7 : 0;
            if (r === homeRow && c === 4 && !isSquareAttacked(board, homeRow, 4, opp)) {
              if (
                pos.castling[`${color}K`] &&
                board[homeRow][7] === `${color}R` &&
                !board[homeRow][5] &&
                !board[homeRow][6] &&
                !isSquareAttacked(board, homeRow, 5, opp) &&
                !isSquareAttacked(board, homeRow, 6, opp)
              ) {
                candidates.push({ fromR: r, fromC: c, toR: homeRow, toC: 6, isCastle: 'K' });
              }
              if (
                pos.castling[`${color}Q`] &&
                board[homeRow][0] === `${color}R` &&
                !board[homeRow][1] &&
                !board[homeRow][2] &&
                !board[homeRow][3] &&
                !isSquareAttacked(board, homeRow, 3, opp) &&
                !isSquareAttacked(board, homeRow, 2, opp)
              ) {
                candidates.push({ fromR: r, fromC: c, toR: homeRow, toC: 2, isCastle: 'Q' });
              }
            }
          }
        }
      }
    }

    const legal = [];
    for (let i = 0; i < candidates.length; i += 1) {
      const m = candidates[i];
      const next = applyMove(pos, m);
      if (!isKingInCheck(next.board, color)) {
        legal.push(m);
      }
    }
    return legal;
  }

  function evaluateBoard(pos, fullEval) {
    const board = pos.board;
    let mgScore = 0;
    let egScore = 0;
    let phase = 0;
    let whiteBishops = 0;
    let blackBishops = 0;

    const wPawnCols = new Int8Array(8);
    const bPawnCols = new Int8Array(8);
    let wKingR = 7;
    let wKingC = 4;
    let bKingR = 0;
    let bKingC = 4;

    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const piece = board[r][c];
        if (!piece) continue;
        const color = piece[0];
        const type = piece[1];
        const pstRow = color === 'w' ? r : 7 - r;

        const mgVal = PIECE_VALUES_MG[type] + PST_MG[type][pstRow][c];
        const egVal = PIECE_VALUES_EG[type] + PST_EG[type][pstRow][c];
        phase += PHASE_WEIGHTS[type];

        if (color === 'w') {
          mgScore += mgVal;
          egScore += egVal;
          if (type === 'B') whiteBishops += 1;
          if (type === 'P') wPawnCols[c] += 1;
          if (type === 'K') { wKingR = r; wKingC = c; }
        } else {
          mgScore -= mgVal;
          egScore -= egVal;
          if (type === 'B') blackBishops += 1;
          if (type === 'P') bPawnCols[c] += 1;
          if (type === 'K') { bKingR = r; bKingC = c; }
        }
      }
    }

    if (fullEval) {
      // Bishop pair
      if (whiteBishops >= 2) { mgScore += 28; egScore += 42; }
      if (blackBishops >= 2) { mgScore -= 28; egScore -= 42; }

      // Pawn structure (doubled, isolated) & Rook open files
      for (let c = 0; c < 8; c += 1) {
        if (wPawnCols[c] > 1) {
          mgScore -= 12 * (wPawnCols[c] - 1);
          egScore -= 18 * (wPawnCols[c] - 1);
        }
        if (bPawnCols[c] > 1) {
          mgScore += 12 * (bPawnCols[c] - 1);
          egScore += 18 * (bPawnCols[c] - 1);
        }

        const wHasNeighbor = (c > 0 && wPawnCols[c - 1] > 0) || (c < 7 && wPawnCols[c + 1] > 0);
        const bHasNeighbor = (c > 0 && bPawnCols[c - 1] > 0) || (c < 7 && bPawnCols[c + 1] > 0);
        if (wPawnCols[c] > 0 && !wHasNeighbor) {
          mgScore -= 14;
          egScore -= 16;
        }
        if (bPawnCols[c] > 0 && !bHasNeighbor) {
          mgScore += 14;
          egScore += 16;
        }
      }

      // Passed pawns & Rook open/semi-open files
      for (let r = 0; r < 8; r += 1) {
        for (let c = 0; c < 8; c += 1) {
          const piece = board[r][c];
          if (!piece) continue;
          if (piece === 'wR') {
            if (wPawnCols[c] === 0 && bPawnCols[c] === 0) {
              mgScore += 22; egScore += 14;
            } else if (wPawnCols[c] === 0) {
              mgScore += 11; egScore += 7;
            }
          } else if (piece === 'bR') {
            if (wPawnCols[c] === 0 && bPawnCols[c] === 0) {
              mgScore -= 22; egScore -= 14;
            } else if (bPawnCols[c] === 0) {
              mgScore -= 11; egScore -= 7;
            }
          } else if (piece === 'wP') {
            let passed = true;
            for (let pr = r - 1; pr >= 1; pr -= 1) {
              for (let pc = Math.max(0, c - 1); pc <= Math.min(7, c + 1); pc += 1) {
                if (board[pr][pc] === 'bP') { passed = false; break; }
              }
              if (!passed) break;
            }
            if (passed) {
              const rankBonus = (7 - r) * 10;
              mgScore += rankBonus * 0.6;
              egScore += rankBonus * 1.4;
            }
          } else if (piece === 'bP') {
            let passed = true;
            for (let pr = r + 1; pr <= 6; pr += 1) {
              for (let pc = Math.max(0, c - 1); pc <= Math.min(7, c + 1); pc += 1) {
                if (board[pr][pc] === 'wP') { passed = false; break; }
              }
              if (!passed) break;
            }
            if (passed) {
              const rankBonus = r * 10;
              mgScore -= rankBonus * 0.6;
              egScore -= rankBonus * 1.4;
            }
          }
        }
      }

      // King pawn shield in middlegame
      if (wKingR >= 6) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const fc = wKingC + dc;
          if (fc >= 0 && fc < 8) {
            if (board[6][fc] === 'wP') mgScore += 14;
            else if (board[5][fc] === 'wP') mgScore += 7;
          }
        }
      }
      if (bKingR <= 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const fc = bKingC + dc;
          if (fc >= 0 && fc < 8) {
            if (board[1][fc] === 'bP') mgScore -= 14;
            else if (board[2][fc] === 'bP') mgScore -= 7;
          }
        }
      }
    }

    const clampedPhase = Math.min(24, phase);
    const total = Math.round((mgScore * clampedPhase + egScore * (24 - clampedPhase)) / 24);
    return pos.turn === 'w' ? total : -total;
  }

  // Search Control State
  const MAX_PLY = 32;
  const killerMoves = Array.from({ length: MAX_PLY }, () => [0, 0]);
  const historyHeuristic = new Int32Array(12 * 64);

  let nodesVisited = 0;
  let searchDeadline = 0;
  let searchAborted = false;

  function scoreMove(pos, move, ttBestPacked, ply) {
    const packed = packMove(move);
    if (packed === ttBestPacked) return 10000000;

    let score = 0;
    if (move.promotion) {
      score += 900000 + PIECE_VALUES_MG[move.promotion];
    }
    if (move.isCapture) {
      const attacker = pos.board[move.fromR][move.fromC];
      const victim = move.isEnPassant ? 'wP' : pos.board[move.toR][move.toC];
      const victimVal = victim ? PIECE_VALUES_MG[victim[1]] : 100;
      const attackerVal = attacker ? PIECE_VALUES_MG[attacker[1]] : 100;
      score += 1000000 + victimVal * 10 - attackerVal;
    } else {
      if (ply < MAX_PLY) {
        if (killerMoves[ply][0] === packed) score += 90000;
        else if (killerMoves[ply][1] === packed) score += 80000;
      }
      const p = pos.board[move.fromR][move.fromC];
      if (p) {
        score += historyHeuristic[PIECE_IDX[p] * 64 + (move.toR * 8 + move.toC)];
      }
    }
    return score;
  }

  function orderMoves(pos, moves, ttBestPacked, ply) {
    const scored = moves.map((m) => ({ m, s: scoreMove(pos, m, ttBestPacked, ply) }));
    scored.sort((a, b) => b.s - a.s);
    return scored.map((item) => item.m);
  }

  function checkTimeout() {
    nodesVisited += 1;
    if ((nodesVisited & 1023) === 0) {
      if (performance.now() >= searchDeadline) {
        searchAborted = true;
      }
    }
    return searchAborted;
  }

  function quiescence(pos, alpha, beta, fullEval, qDepth) {
    if (checkTimeout()) return 0;

    const standPat = evaluateBoard(pos, fullEval);
    if (standPat >= beta) return beta;
    if (alpha < standPat) alpha = standPat;
    if (qDepth >= 6) return alpha;

    const captures = generateLegalMoves(pos, true);
    if (captures.length === 0) return alpha;

    const ordered = orderMoves(pos, captures, 0, MAX_PLY - 1);
    for (let i = 0; i < ordered.length; i += 1) {
      const m = ordered[i];
      // Delta pruning for hopeless captures
      const victim = m.isEnPassant ? 'wP' : pos.board[m.toR][m.toC];
      const victimVal = victim ? PIECE_VALUES_MG[victim[1]] : 0;
      if (!m.promotion && standPat + victimVal + 200 < alpha) continue;

      const next = applyMove(pos, m);
      const score = -quiescence(next, -beta, -alpha, fullEval, qDepth + 1);
      if (searchAborted) return 0;

      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }

    return alpha;
  }

  function alphabeta(pos, depth, ply, alpha, beta, config, allowNull, posHistorySet) {
    if (checkTimeout()) return 0;

    // Draw by 50-move rule or repetition in search
    if (ply > 0 && pos.halfmoveClock >= 100) return 0;

    const hash = hashPosition(pos);
    const hashStr = `${hash.hi}:${hash.lo}`;
    if (ply > 0 && posHistorySet.has(hashStr)) {
      return 0;
    }

    const idx = hash.lo & TT_MASK;
    let ttBestPacked = 0;
    if (ttHi[idx] === hash.hi && ttLo[idx] === hash.lo) {
      ttBestPacked = ttMove[idx];
      if (ttDepth[idx] >= depth && ply > 0) {
        const storedScore = ttScore[idx];
        const flag = ttFlag[idx];
        if (flag === TT_EXACT) return storedScore;
        if (flag === TT_LOWER && storedScore >= beta) return storedScore;
        if (flag === TT_UPPER && storedScore <= alpha) return storedScore;
      }
    }

    const inCheck = isKingInCheck(pos.board, pos.turn);
    const effectiveDepth = inCheck && ply < 16 ? depth + 1 : depth;

    if (effectiveDepth <= 0) {
      return config.quiescence
        ? quiescence(pos, alpha, beta, config.fullEval, 0)
        : evaluateBoard(pos, config.fullEval);
    }

    // Null-move pruning (for deeper levels, when not in check and non-pawn material exists)
    if (
      allowNull &&
      effectiveDepth >= 3 &&
      !inCheck &&
      ply > 0 &&
      config.maxDepth >= 5
    ) {
      const nullPos = clonePosition(pos);
      nullPos.turn = opponentOf(pos.turn);
      nullPos.enPassant = null;
      const R = effectiveDepth >= 6 ? 3 : 2;
      const nullScore = -alphabeta(nullPos, effectiveDepth - 1 - R, ply + 1, -beta, -beta + 1, config, false, posHistorySet);
      if (searchAborted) return 0;
      if (nullScore >= beta) return beta;
    }

    const legalMoves = generateLegalMoves(pos, false);
    if (legalMoves.length === 0) {
      if (inCheck) return -100000 + ply;
      return 0; // Stalemate
    }

    const ordered = orderMoves(pos, legalMoves, ttBestPacked, ply);
    const origAlpha = alpha;
    let bestScore = -999999;
    let bestMove = ordered[0];

    for (let i = 0; i < ordered.length; i += 1) {
      const m = ordered[i];
      const next = applyMove(pos, m);

      let score;
      // Principal Variation Search + Late Move Reductions (LMR)
      if (i === 0) {
        score = -alphabeta(next, effectiveDepth - 1, ply + 1, -beta, -alpha, config, true, posHistorySet);
      } else {
        const canReduce =
          effectiveDepth >= 3 &&
          i >= 3 &&
          !m.isCapture &&
          !m.promotion &&
          !inCheck &&
          config.maxDepth >= 5;
        const reduction = canReduce ? (i >= 7 && effectiveDepth >= 5 ? 2 : 1) : 0;

        score = -alphabeta(
          next,
          effectiveDepth - 1 - reduction,
          ply + 1,
          -alpha - 1,
          -alpha,
          config,
          true,
          posHistorySet
        );

        if (!searchAborted && score > alpha && reduction > 0) {
          score = -alphabeta(next, effectiveDepth - 1, ply + 1, -alpha - 1, -alpha, config, true, posHistorySet);
        }
        if (!searchAborted && score > alpha && score < beta) {
          score = -alphabeta(next, effectiveDepth - 1, ply + 1, -beta, -alpha, config, true, posHistorySet);
        }
      }

      if (searchAborted) return 0;

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (score > alpha) {
        alpha = score;
        if (!m.isCapture && ply < MAX_PLY) {
          const p = pos.board[m.fromR][m.fromC];
          if (p) {
            historyHeuristic[PIECE_IDX[p] * 64 + (m.toR * 8 + m.toC)] += effectiveDepth * effectiveDepth;
          }
        }
      }
      if (alpha >= beta) {
        if (!m.isCapture && ply < MAX_PLY) {
          const packed = packMove(m);
          if (killerMoves[ply][0] !== packed) {
            killerMoves[ply][1] = killerMoves[ply][0];
            killerMoves[ply][0] = packed;
          }
        }
        break;
      }
    }

    let flag = TT_EXACT;
    if (bestScore <= origAlpha) flag = TT_UPPER;
    else if (bestScore >= beta) flag = TT_LOWER;

    ttHi[idx] = hash.hi;
    ttLo[idx] = hash.lo;
    ttDepth[idx] = effectiveDepth;
    ttFlag[idx] = flag;
    ttScore[idx] = bestScore;
    ttMove[idx] = packMove(bestMove);

    return bestScore;
  }

  function toCoordStr(m) {
    const files = 'abcdefgh';
    const base = `${files[m.fromC]}${8 - m.fromR}${files[m.toC]}${8 - m.toR}`;
    return m.promotion ? `${base}${m.promotion.toLowerCase()}` : base;
  }

  function chooseBestMove(pos, level, moveCoords, positionHashes) {
    const config = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[5];
    const legalMoves = generateLegalMoves(pos, false);
    if (legalMoves.length === 0) return null;
    if (legalMoves.length === 1) return legalMoves[0];

    // Opening book check for intermediate to Grandmaster levels
    if (config.useBook && Array.isArray(moveCoords) && moveCoords.length < 10) {
      const key = moveCoords.join(' ');
      const bookChoices = OPENING_BOOK[key];
      if (bookChoices && bookChoices.length > 0) {
        const pickedStr = bookChoices[Math.floor(Math.random() * bookChoices.length)];
        const matched = legalMoves.find((m) => toCoordStr(m) === pickedStr);
        if (matched) return matched;
      }
    }

    // Level 1-4 occasional random/blunder choice
    if (config.randomChance > 0 && Math.random() < config.randomChance) {
      return legalMoves[Math.floor(Math.random() * legalMoves.length)];
    }

    // Reset killer/history softly for fresh search
    for (let i = 0; i < MAX_PLY; i += 1) {
      killerMoves[i][0] = 0;
      killerMoves[i][1] = 0;
    }
    historyHeuristic.fill(0);

    const posHistorySet = new Set();
    if (Array.isArray(positionHashes)) {
      for (const h of positionHashes) {
        posHistorySet.add(h);
      }
    }

    nodesVisited = 0;
    searchAborted = false;
    const startTime = performance.now();
    searchDeadline = startTime + config.timeMs;

    let globalBestMove = legalMoves[0];
    let rootScored = legalMoves.map((m) => ({ move: m, score: 0 }));

    // Iterative Deepening
    for (let depth = 1; depth <= config.maxDepth; depth += 1) {
      if (depth > 1 && performance.now() >= searchDeadline) break;

      const hash = hashPosition(pos);
      const idx = hash.lo & TT_MASK;
      const ttBestPacked = ttHi[idx] === hash.hi && ttLo[idx] === hash.lo ? ttMove[idx] : 0;
      const ordered = orderMoves(pos, legalMoves, ttBestPacked, 0);

      let bestMoveThisDepth = ordered[0];
      let bestScoreThisDepth = -999999;
      let alpha = -999999;
      const beta = 999999;
      const currentScores = [];

      for (let i = 0; i < ordered.length; i += 1) {
        const m = ordered[i];
        const next = applyMove(pos, m);

        // Avoid threefold repetition if ahead
        const nextHash = hashPosition(next);
        const nextHashStr = `${nextHash.hi}:${nextHash.lo}`;
        const repeatCount = Array.isArray(positionHashes)
          ? positionHashes.filter((h) => h === nextHashStr).length
          : 0;

        let score;
        if (i === 0) {
          score = -alphabeta(next, depth - 1, 1, -beta, -alpha, config, true, posHistorySet);
        } else {
          score = -alphabeta(next, depth - 1, 1, -alpha - 1, -alpha, config, true, posHistorySet);
          if (!searchAborted && score > alpha && score < beta) {
            score = -alphabeta(next, depth - 1, 1, -beta, -alpha, config, true, posHistorySet);
          }
        }

        if (searchAborted) break;

        if (repeatCount >= 2 && score > 0) {
          score = 0; // Repetition draw is 0
        }

        currentScores.push({ move: m, score });
        if (score > bestScoreThisDepth) {
          bestScoreThisDepth = score;
          bestMoveThisDepth = m;
        }
        if (score > alpha) alpha = score;
      }

      if (searchAborted) {
        if (depth === 1 && currentScores.length > 0) {
          globalBestMove = bestMoveThisDepth;
          rootScored = currentScores;
        }
        break;
      }

      globalBestMove = bestMoveThisDepth;
      rootScored = currentScores;

      // Save root TT entry
      ttHi[idx] = hash.hi;
      ttLo[idx] = hash.lo;
      ttDepth[idx] = depth;
      ttFlag[idx] = TT_EXACT;
      ttScore[idx] = bestScoreThisDepth;
      ttMove[idx] = packMove(bestMoveThisDepth);

      // Stop early if forced mate is found
      if (bestScoreThisDepth > 90000) break;
    }

    // Apply Elo-calibrated noise for levels 1-7
    if (config.noiseCp > 0 && rootScored.length > 1) {
      let noisyBest = globalBestMove;
      let noisyBestScore = -9999999;
      for (const item of rootScored) {
        // Never add noise to a forced mate-in-1 on levels 4+
        const jitter =
          item.score > 90000 && level >= 4
            ? 0
            : (Math.random() * 2 - 1) * config.noiseCp;
        const val = item.score + jitter;
        if (val > noisyBestScore) {
          noisyBestScore = val;
          noisyBest = item.move;
        }
      }
      return noisyBest;
    }

    return globalBestMove;
  }

  // Worker message listener
  if (typeof self !== 'undefined' && typeof self.postMessage === 'function' && typeof window === 'undefined') {
    self.onmessage = (event) => {
      const { id, pos, level, moveCoords, snapshots } = event.data;
      const hashes = Array.isArray(snapshots)
        ? snapshots.map((s) => {
            const h = hashPosition(s);
            return `${h.hi}:${h.lo}`;
          })
        : [];
      const bestMove = chooseBestMove(pos, level, moveCoords, hashes);
      self.postMessage({ id, move: bestMove });
    };
  } else if (typeof window !== 'undefined') {
    // Fallback if loaded directly in window
    window.NightBoardEngine = {
      chooseBestMove: (pos, level, moveCoords, snapshots) => {
        const hashes = Array.isArray(snapshots)
          ? snapshots.map((s) => {
              const h = hashPosition(s);
              return `${h.hi}:${h.lo}`;
            })
          : [];
        return chooseBestMove(pos, level, moveCoords, hashes);
      },
    };
  }
})();
