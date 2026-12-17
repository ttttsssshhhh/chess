(() => {
  'use strict';

  const STORAGE_KEY = 'nightboard_classic_chess_v2';
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const PIECE_VALUES = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
  const CAPTURE_ORDER = { Q: 1, R: 2, B: 3, N: 4, P: 5 };

  const LEVEL_META = {
    1: { elo: '100 Elo', label: 'Novice', short: 'Lvl 1 · 100' },
    2: { elo: '350 Elo', label: 'Beginner', short: 'Lvl 2 · 350' },
    3: { elo: '650 Elo', label: 'Casual', short: 'Lvl 3 · 650' },
    4: { elo: '950 Elo', label: 'Club Novice', short: 'Lvl 4 · 950' },
    5: { elo: '1250 Elo', label: 'Intermediate', short: 'Lvl 5 · 1250' },
    6: { elo: '1550 Elo', label: 'Club Player', short: 'Lvl 6 · 1550' },
    7: { elo: '1850 Elo', label: 'Advanced', short: 'Lvl 7 · 1850' },
    8: { elo: '2150 Elo', label: 'Expert', short: 'Lvl 8 · 2150' },
    9: { elo: '2450 Elo', label: 'Intl. Master', short: 'Lvl 9 · 2450' },
    10: { elo: '2750+ Elo', label: 'Grandmaster', short: 'Lvl 10 · GM' },
  };

  function getPieceSvg(piece) {
    if (!piece) return '';
    const color = piece[0];
    const type = piece[1];
    const isWhite = color === 'w';
    const fill = isWhite ? '#F4F1EA' : '#1B1F27';
    const stroke = isWhite ? '#1D222B' : '#D9DFE8';
    const detail = isWhite ? '#1D222B' : '#9AA4B2';

    const shapes = {
      P: `
        <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
          fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      `,
      R: `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/>
          <path d="M34 14l-3 3H14l-3-3"/>
          <path d="M31 17v12.5H14V17"/>
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/>
          <path d="M11 14h23" fill="none" stroke="${detail}"/>
        </g>
      `,
      N: `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/>
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/>
          <circle cx="15" cy="15.5" r="1" fill="${detail}" stroke="none"/>
          <path d="M10.5 25.5l.8-1.2" stroke="${detail}"/>
        </g>
      `,
      B: `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/>
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
          <circle cx="22.5" cy="8" r="2.2"/>
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke="${detail}"/>
        </g>
      `,
      Q: `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="6" cy="12" r="2.2"/>
          <circle cx="14" cy="9" r="2.2"/>
          <circle cx="22.5" cy="8" r="2.2"/>
          <circle cx="31" cy="9" r="2.2"/>
          <circle cx="39" cy="12" r="2.2"/>
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/>
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${detail}"/>
        </g>
      `,
      K: `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22.5 11.63V6M20 8h5" fill="none"/>
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/>
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/>
          <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}"/>
        </g>
      `,
    };

    return `<svg class="piece-svg" viewBox="0 0 45 45" aria-hidden="true">${shapes[type] || ''}</svg>`;
  }

  let audioCtx = null;
  function playTone(kind) {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'capture') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
      } else if (kind === 'check') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.155);
      } else if (kind === 'gameover') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.setValueAtTime(440, now + 0.08);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.065);
      }
    } catch {
      // Ignore audio restrictions
    }
  }

  function createInitialBoard() {
    return [
      ['bR', 'bN', 'bB', 'bQ', 'bK', 'bB', 'bN', 'bR'],
      ['bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP', 'bP'],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null],
      ['wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP', 'wP'],
      ['wR', 'wN', 'wB', 'wQ', 'wK', 'wB', 'wN', 'wR'],
    ];
  }

  function cloneBoard(board) {
    return board.map((row) => row.slice());
  }

  function clonePosition(pos) {
    return {
      board: cloneBoard(pos.board),
      turn: pos.turn,
      castling: { ...pos.castling },
      enPassant: pos.enPassant ? { ...pos.enPassant } : null,
      halfmoveClock: pos.halfmoveClock,
      fullmoveNumber: pos.fullmoveNumber,
    };
  }

  function createInitialPosition() {
    return {
      board: createInitialBoard(),
      turn: 'w',
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      enPassant: null,
      halfmoveClock: 0,
      fullmoveNumber: 1,
    };
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function opponentOf(color) {
    return color === 'w' ? 'b' : 'w';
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
    for (const dc of [-1, 1]) {
      const pr = targetR + pawnDir;
      const pc = targetC + dc;
      if (inBounds(pr, pc) && board[pr][pc] === `${byColor}P`) {
        return true;
      }
    }

    const knightDeltas = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of knightDeltas) {
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (inBounds(nr, nc) && board[nr][nc] === `${byColor}N`) {
        return true;
      }
    }

    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const kr = targetR + dr;
        const kc = targetC + dc;
        if (inBounds(kr, kc) && board[kr][kc] === `${byColor}K`) {
          return true;
        }
      }
    }

    const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dr, dc] of orthoDirs) {
      let r = targetR + dr;
      let c = targetC + dc;
      while (inBounds(r, c)) {
        const piece = board[r][c];
        if (piece) {
          if (piece === `${byColor}R` || piece === `${byColor}Q`) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    for (const [dr, dc] of diagDirs) {
      let r = targetR + dr;
      let c = targetC + dc;
      while (inBounds(r, c)) {
        const piece = board[r][c];
        if (piece) {
          if (piece === `${byColor}B` || piece === `${byColor}Q`) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }

    return false;
  }

  function isKingInCheck(board, color) {
    const king = findKing(board, color);
    if (!king) return false;
    return isSquareAttacked(board, king.r, king.c, opponentOf(color));
  }

  function applyMoveToPosition(pos, move) {
    const next = clonePosition(pos);
    const board = next.board;
    const movingPiece = board[move.fromR][move.fromC];
    const color = movingPiece[0];
    const type = movingPiece[1];
    const opp = opponentOf(color);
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
      next.enPassant = {
        r: (move.fromR + move.toR) / 2,
        c: move.fromC,
      };
    } else {
      next.enPassant = null;
    }

    if (type === 'P' || capturedPiece) {
      next.halfmoveClock = 0;
    } else {
      next.halfmoveClock += 1;
    }

    if (color === 'b') {
      next.fullmoveNumber += 1;
    }

    next.turn = opp;
    return { next, capturedPiece };
  }

  function generateLegalMovesForSquare(pos, r, c) {
    const piece = pos.board[r][c];
    if (!piece || piece[0] !== pos.turn) return [];

    const color = piece[0];
    const type = piece[1];
    const opp = opponentOf(color);
    const board = pos.board;
    const candidates = [];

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
        } else {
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
          candidates.push({
            fromR: r,
            fromC: c,
            toR: capR,
            toC: capC,
            isEnPassant: true,
            isCapture: true,
          });
        }
      }
    } else if (type === 'N') {
      const deltas = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      for (const [dr, dc] of deltas) {
        const nr = r + dr;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = board[nr][nc];
        if (!target || target[0] === opp) {
          candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: Boolean(target) });
        }
      }
    } else if (type === 'B' || type === 'R' || type === 'Q') {
      const dirs = [];
      if (type === 'B' || type === 'Q') dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      if (type === 'R' || type === 'Q') dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = board[nr][nc];
          if (!target) {
            candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc });
          } else {
            if (target[0] === opp) {
              candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: true });
            }
            break;
          }
          nr += dr;
          nc += dc;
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
          if (!target || target[0] === opp) {
            candidates.push({ fromR: r, fromC: c, toR: nr, toC: nc, isCapture: Boolean(target) });
          }
        }
      }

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

    return candidates.filter((move) => {
      const { next } = applyMoveToPosition(pos, move);
      return !isKingInCheck(next.board, color);
    });
  }

  function generateAllLegalMoves(pos) {
    const moves = [];
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        if (pos.board[r][c] && pos.board[r][c][0] === pos.turn) {
          moves.push(...generateLegalMovesForSquare(pos, r, c));
        }
      }
    }
    return moves;
  }

  function formatSquare(r, c) {
    return `${FILES[c]}${8 - r}`;
  }

  function moveToCoord(move) {
    const base = `${FILES[move.fromC]}${8 - move.fromR}${FILES[move.toC]}${8 - move.toR}`;
    return move.promotion ? `${base}${move.promotion.toLowerCase()}` : base;
  }

  function computeSan(pos, move, allLegalMoves, nextPos, isCheck, isCheckmate) {
    if (move.isCastle === 'K') {
      return `O-O${isCheckmate ? '#' : isCheck ? '+' : ''}`;
    }
    if (move.isCastle === 'Q') {
      return `O-O-O${isCheckmate ? '#' : isCheck ? '+' : ''}`;
    }

    const piece = pos.board[move.fromR][move.fromC];
    const type = piece[1];
    const dest = formatSquare(move.toR, move.toC);
    const capture = move.isCapture || move.isEnPassant ? 'x' : '';
    let notation = '';

    if (type === 'P') {
      if (capture) {
        notation = `${FILES[move.fromC]}x${dest}`;
      } else {
        notation = dest;
      }
      if (move.promotion) {
        notation += `=${move.promotion}`;
      }
    } else {
      const ambiguous = allLegalMoves.filter(
        (m) =>
          m.toR === move.toR &&
          m.toC === move.toC &&
          (m.fromR !== move.fromR || m.fromC !== move.fromC) &&
          pos.board[m.fromR][m.fromC] === piece
      );

      let disambig = '';
      if (ambiguous.length > 0) {
        const sameFile = ambiguous.some((m) => m.fromC === move.fromC);
        const sameRank = ambiguous.some((m) => m.fromR === move.fromR);
        if (!sameFile) {
          disambig = FILES[move.fromC];
        } else if (!sameRank) {
          disambig = String(8 - move.fromR);
        } else {
          disambig = `${FILES[move.fromC]}${8 - move.fromR}`;
        }
      }
      notation = `${type}${disambig}${capture}${dest}`;
    }

    if (isCheckmate) notation += '#';
    else if (isCheck) notation += '+';

    return notation;
  }

  function positionKey(pos) {
    const rows = pos.board.map((r) => r.map((c) => c || '.').join(',')).join('/');
    const c = pos.castling;
    const castlingStr = `${c.wK ? 'K' : ''}${c.wQ ? 'Q' : ''}${c.bK ? 'k' : ''}${c.bQ ? 'q' : ''}` || '-';
    const epStr = pos.enPassant ? formatSquare(pos.enPassant.r, pos.enPassant.c) : '-';
    return `${rows}|${pos.turn}|${castlingStr}|${epStr}`;
  }

  function hasInsufficientMaterial(board) {
    const pieces = [];
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const p = board[r][c];
        if (p && p[1] !== 'K') {
          pieces.push({ p, sqColor: (r + c) % 2 });
        }
      }
    }
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0].p[1] === 'B' || pieces[0].p[1] === 'N')) return true;
    if (
      pieces.length === 2 &&
      pieces[0].p[1] === 'B' &&
      pieces[1].p[1] === 'B' &&
      pieces[0].p[0] !== pieces[1].p[0] &&
      pieces[0].sqColor === pieces[1].sqColor
    ) {
      return true;
    }
    return false;
  }

  function evaluateOutcome(pos, positionHistory) {
    const legalMoves = generateAllLegalMoves(pos);
    const inCheck = isKingInCheck(pos.board, pos.turn);

    if (legalMoves.length === 0) {
      if (inCheck) {
        const winner = pos.turn === 'w' ? 'Black' : 'White';
        return {
          status: 'checkmate',
          inCheck: true,
          winner,
          title: 'Checkmate',
          subtitle: `${winner} wins the game`,
          resultCode: pos.turn === 'w' ? '0-1' : '1-0',
        };
      }
      return {
        status: 'stalemate',
        inCheck: false,
        winner: null,
        title: 'Draw by Stalemate',
        subtitle: 'No legal moves remaining',
        resultCode: '1/2-1/2',
      };
    }

    if (pos.halfmoveClock >= 100) {
      return {
        status: 'draw',
        inCheck,
        winner: null,
        title: 'Draw by Fifty-Move Rule',
        subtitle: '50 moves without pawn advance or capture',
        resultCode: '1/2-1/2',
      };
    }

    if (hasInsufficientMaterial(pos.board)) {
      return {
        status: 'draw',
        inCheck,
        winner: null,
        title: 'Draw by Insufficient Material',
        subtitle: 'Checkmate is not possible',
        resultCode: '1/2-1/2',
      };
    }

    const currentKey = positionKey(pos);
    const repeatCount = positionHistory.filter((k) => k === currentKey).length;
    if (repeatCount >= 3) {
      return {
        status: 'draw',
        inCheck,
        winner: null,
        title: 'Draw by Threefold Repetition',
        subtitle: 'Same position occurred three times',
        resultCode: '1/2-1/2',
      };
    }

    return {
      status: 'playing',
      inCheck,
      winner: null,
      title: '',
      subtitle: inCheck
        ? `${pos.turn === 'w' ? 'White' : 'Black'} is in check`
        : `${pos.turn === 'w' ? 'White' : 'Black'} to move`,
      resultCode: '*',
    };
  }

  // Application State
  let state = {
    snapshots: [],
    moves: [], // { san, coord, fromR, fromC, toR, toC, capturedPiece, color }
    positionKeys: [],
    viewIndex: 0,
    selected: null,
    legalTargets: [],
    flipped: false,
    soundEnabled: true,
    pendingPromotion: null,
    dismissedGameOver: false,
    mode: 'bot', // 'bot' | 'local'
    botLevel: 3, // 1..10
    humanColor: 'w', // 'w' | 'b'
    botThinking: false,
  };

  let botSearchToken = 0;
  let botTimerId = null;
  let engineWorker = null;

  function ensureWorker() {
    if (engineWorker) return engineWorker;
    if (typeof Worker !== 'undefined') {
      try {
        engineWorker = new Worker('./engine.js');
      } catch {
        engineWorker = null;
      }
    }
    return engineWorker;
  }

  function cancelBotSearch() {
    botSearchToken += 1;
    state.botThinking = false;
    if (botTimerId !== null) {
      clearTimeout(botTimerId);
      botTimerId = null;
    }
  }

  function initFreshState() {
    cancelBotSearch();
    const startPos = createInitialPosition();
    state.snapshots = [startPos];
    state.moves = [];
    state.positionKeys = [positionKey(startPos)];
    state.viewIndex = 0;
    state.selected = null;
    state.legalTargets = [];
    state.pendingPromotion = null;
    state.dismissedGameOver = false;
    if (state.mode === 'bot') {
      state.flipped = state.humanColor === 'b';
    }
  }

  function saveState() {
    try {
      const payload = {
        snapshots: state.snapshots,
        moves: state.moves,
        positionKeys: state.positionKeys,
        flipped: state.flipped,
        soundEnabled: state.soundEnabled,
        mode: state.mode,
        botLevel: state.botLevel,
        humanColor: state.humanColor,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.snapshots) || parsed.snapshots.length === 0) return false;
      state.snapshots = parsed.snapshots;
      state.moves = Array.isArray(parsed.moves) ? parsed.moves : [];
      state.positionKeys = Array.isArray(parsed.positionKeys)
        ? parsed.positionKeys
        : state.snapshots.map(positionKey);
      state.viewIndex = state.snapshots.length - 1;
      state.flipped = Boolean(parsed.flipped);
      state.soundEnabled = parsed.soundEnabled !== undefined ? Boolean(parsed.soundEnabled) : true;
      state.mode = parsed.mode === 'local' ? 'local' : 'bot';
      state.botLevel =
        typeof parsed.botLevel === 'number' && parsed.botLevel >= 1 && parsed.botLevel <= 10
          ? parsed.botLevel
          : 3;
      state.humanColor = parsed.humanColor === 'b' ? 'b' : 'w';
      state.selected = null;
      state.legalTargets = [];
      state.pendingPromotion = null;
      state.dismissedGameOver = false;
      state.botThinking = false;
      return true;
    } catch {
      return false;
    }
  }

  // DOM References
  const elBoard = document.getElementById('chessboard');
  const elTopSwatch = document.getElementById('top-player-swatch');
  const elTopName = document.getElementById('top-player-name');
  const elTopState = document.getElementById('top-player-state');
  const elTopCaptured = document.getElementById('top-captured');
  const elTopMaterial = document.getElementById('top-material');

  const elBottomSwatch = document.getElementById('bottom-player-swatch');
  const elBottomName = document.getElementById('bottom-player-name');
  const elBottomState = document.getElementById('bottom-player-state');
  const elBottomCaptured = document.getElementById('bottom-captured');
  const elBottomMaterial = document.getElementById('bottom-material');

  const elPromoOverlay = document.getElementById('promotion-overlay');
  const elPromoChoices = document.getElementById('promotion-choices');
  const elGameOverOverlay = document.getElementById('gameover-overlay');
  const elGameOverKicker = document.getElementById('gameover-kicker');
  const elGameOverTitle = document.getElementById('gameover-title');
  const elGameOverSubtitle = document.getElementById('gameover-subtitle');

  const elPlyCounter = document.getElementById('ply-counter');
  const elStatusText = document.getElementById('game-status-text');
  const elHistoryScroll = document.getElementById('history-scroll');
  const elHistoryEmpty = document.getElementById('history-empty');
  const elHistoryEmptyDesc = document.getElementById('history-empty-desc');
  const elHistoryTable = document.getElementById('history-table');
  const elHistoryTbody = document.getElementById('history-tbody');
  const elViewNote = document.getElementById('history-view-note');

  const btnModeBot = document.getElementById('mode-bot');
  const btnModeLocal = document.getElementById('mode-local');
  const elBotSettings = document.getElementById('bot-settings');
  const selectBotLevel = document.getElementById('select-bot-level');
  const selectHumanColor = document.getElementById('select-human-color');

  const btnNewGame = document.getElementById('btn-new-game');
  const btnUndo = document.getElementById('btn-undo');
  const btnFlip = document.getElementById('btn-flip');
  const btnSound = document.getElementById('btn-sound');
  const btnReturnLive = document.getElementById('btn-return-live');
  const btnCopyPgn = document.getElementById('btn-copy-pgn');
  const btnOverlayPlayAgain = document.getElementById('overlay-play-again');
  const btnOverlayReview = document.getElementById('overlay-review-board');

  const navFirst = document.getElementById('nav-first');
  const navPrev = document.getElementById('nav-prev');
  const navNext = document.getElementById('nav-next');
  const navLast = document.getElementById('nav-last');

  function getCapturedAndMaterial(uptoPly) {
    const capturedByWhite = [];
    const capturedByBlack = [];
    let whiteScore = 0;
    let blackScore = 0;

    for (let i = 0; i < uptoPly; i += 1) {
      const m = state.moves[i];
      if (!m || !m.capturedPiece) continue;
      const capType = m.capturedPiece[1];
      const val = PIECE_VALUES[capType] || 0;
      if (m.color === 'w') {
        capturedByWhite.push(m.capturedPiece);
        whiteScore += val;
      } else {
        capturedByBlack.push(m.capturedPiece);
        blackScore += val;
      }
    }

    capturedByWhite.sort((a, b) => (CAPTURE_ORDER[a[1]] || 9) - (CAPTURE_ORDER[b[1]] || 9));
    capturedByBlack.sort((a, b) => (CAPTURE_ORDER[a[1]] || 9) - (CAPTURE_ORDER[b[1]] || 9));

    return {
      capturedByWhite,
      capturedByBlack,
      whiteLead: whiteScore > blackScore ? whiteScore - blackScore : 0,
      blackLead: blackScore > whiteScore ? blackScore - whiteScore : 0,
    };
  }

  function buildPgn() {
    const pairs = [];
    for (let i = 0; i < state.moves.length; i += 2) {
      const num = Math.floor(i / 2) + 1;
      const w = state.moves[i]?.san || '';
      const b = state.moves[i + 1]?.san || '';
      pairs.push(b ? `${num}. ${w} ${b}` : `${num}. ${w}`);
    }
    return pairs.join(' ');
  }

  function notifyParent() {
    if (window.parent && window.parent !== window) {
      const livePos = state.snapshots[state.snapshots.length - 1];
      const outcome = evaluateOutcome(livePos, state.positionKeys);
      const meta = LEVEL_META[state.botLevel];
      const modeSummary =
        state.mode === 'bot'
          ? `vs Computer · Level ${state.botLevel} (${meta.elo})`
          : '2 Players Local';
      window.parent.postMessage(
        {
          type: 'NIGHTBOARD_STATE',
          ply: state.moves.length,
          turn: livePos.turn === 'w' ? 'White' : 'Black',
          status: outcome.status,
          subtitle: state.botThinking
            ? `Computer (${meta.elo}) is thinking...`
            : outcome.subtitle,
          lastMove: state.moves[state.moves.length - 1]?.san || null,
          modeSummary,
        },
        '*'
      );
    }
  }

  function executeMove(move) {
    const liveIndex = state.snapshots.length - 1;
    const pos = state.snapshots[liveIndex];
    const allLegal = generateAllLegalMoves(pos);
    const { next, capturedPiece } = applyMoveToPosition(pos, move);
    const nextInCheck = isKingInCheck(next.board, next.turn);
    const oppMoves = generateAllLegalMoves(next);
    const isCheckmate = oppMoves.length === 0 && nextInCheck;
    const san = computeSan(pos, move, allLegal, next, nextInCheck, isCheckmate);

    state.snapshots.push(next);
    state.positionKeys.push(positionKey(next));
    state.moves.push({
      san,
      coord: moveToCoord(move),
      fromR: move.fromR,
      fromC: move.fromC,
      toR: move.toR,
      toC: move.toC,
      capturedPiece,
      color: pos.turn,
    });
    state.viewIndex = state.snapshots.length - 1;
    state.selected = null;
    state.legalTargets = [];
    state.pendingPromotion = null;
    state.dismissedGameOver = false;

    const outcome = evaluateOutcome(next, state.positionKeys);
    if (outcome.status !== 'playing') {
      playTone('gameover');
    } else if (nextInCheck) {
      playTone('check');
    } else if (capturedPiece) {
      playTone('capture');
    } else {
      playTone('move');
    }

    saveState();
    render();
    notifyParent();
    maybeTriggerBotMove();
  }

  function maybeTriggerBotMove() {
    if (state.mode !== 'bot') return;
    const liveIndex = state.snapshots.length - 1;
    if (state.viewIndex !== liveIndex) return;
    if (state.pendingPromotion || state.botThinking) return;

    const pos = state.snapshots[liveIndex];
    if (pos.turn === state.humanColor) return;

    const outcome = evaluateOutcome(pos, state.positionKeys);
    if (outcome.status !== 'playing') return;

    const token = ++botSearchToken;
    state.botThinking = true;
    renderStatusAndOverlays(pos, outcome);
    renderPlayerBars(pos, outcome, true);
    notifyParent();

    const moveCoords = state.moves.map((m) => m.coord || moveToCoord(m));
    const startedAt = performance.now();
    const minVisualDelay = 420;

    const finishWithMove = (move) => {
      if (token !== botSearchToken) return;
      const elapsed = performance.now() - startedAt;
      const remaining = Math.max(0, minVisualDelay - elapsed);
      botTimerId = setTimeout(() => {
        botTimerId = null;
        if (token !== botSearchToken) return;
        state.botThinking = false;
        if (move) {
          executeMove(move);
        } else {
          render();
        }
      }, remaining);
    };

    const worker = ensureWorker();
    if (worker) {
      worker.onmessage = (event) => {
        if (event.data && event.data.id === token) {
          finishWithMove(event.data.move);
        }
      };
      worker.onerror = () => {
        if (token !== botSearchToken) return;
        if (window.NightBoardEngine) {
          const fallbackMove = window.NightBoardEngine.chooseBestMove(
            pos,
            state.botLevel,
            moveCoords,
            state.snapshots
          );
          finishWithMove(fallbackMove);
        } else {
          state.botThinking = false;
          render();
        }
      };
      worker.postMessage({
        id: token,
        pos,
        level: state.botLevel,
        moveCoords,
        snapshots: state.snapshots,
      });
    } else if (window.NightBoardEngine) {
      botTimerId = setTimeout(() => {
        botTimerId = null;
        if (token !== botSearchToken) return;
        const move = window.NightBoardEngine.chooseBestMove(
          pos,
          state.botLevel,
          moveCoords,
          state.snapshots
        );
        state.botThinking = false;
        if (move) executeMove(move);
        else render();
      }, minVisualDelay);
    } else {
      state.botThinking = false;
    }
  }

  function handleSquareClick(r, c) {
    const liveIndex = state.snapshots.length - 1;
    if (state.viewIndex !== liveIndex) return;
    if (state.pendingPromotion || state.botThinking) return;

    const pos = state.snapshots[liveIndex];
    if (state.mode === 'bot' && pos.turn !== state.humanColor) return;

    const outcome = evaluateOutcome(pos, state.positionKeys);
    if (outcome.status !== 'playing') return;

    const matchingMoves = state.legalTargets.filter((m) => m.toR === r && m.toC === c);
    if (matchingMoves.length > 0) {
      if (matchingMoves.length > 1 && matchingMoves[0].promotion) {
        state.pendingPromotion = {
          color: pos.turn,
          options: matchingMoves,
        };
        renderPromotionModal();
        return;
      }
      executeMove(matchingMoves[0]);
      return;
    }

    const piece = pos.board[r][c];
    if (piece && piece[0] === pos.turn) {
      if (state.selected && state.selected.r === r && state.selected.c === c) {
        state.selected = null;
        state.legalTargets = [];
      } else {
        state.selected = { r, c };
        state.legalTargets = generateLegalMovesForSquare(pos, r, c);
      }
      renderBoard();
      return;
    }

    state.selected = null;
    state.legalTargets = [];
    renderBoard();
  }

  function renderPromotionModal() {
    if (!state.pendingPromotion) {
      elPromoOverlay.classList.add('hidden');
      return;
    }

    const { color, options } = state.pendingPromotion;
    const labels = { Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight' };
    elPromoChoices.innerHTML = '';

    for (const move of options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promo-btn';
      btn.innerHTML = `${getPieceSvg(`${color}${move.promotion}`)}<span>${labels[move.promotion]}</span>`;
      btn.addEventListener('click', () => executeMove(move));
      elPromoChoices.appendChild(btn);
    }

    elPromoOverlay.classList.remove('hidden');
  }

  function formatPlayerDisplayName(color) {
    if (state.mode === 'local') {
      return color === 'w' ? 'White' : 'Black';
    }
    if (color === state.humanColor) {
      return `You (${color === 'w' ? 'White' : 'Black'})`;
    }
    const meta = LEVEL_META[state.botLevel];
    return `Computer · ${meta.short}`;
  }

  function renderPlayerBars(displayPos, outcome, isLive) {
    const topColor = state.flipped ? 'w' : 'b';
    const bottomColor = state.flipped ? 'b' : 'w';
    const { capturedByWhite, capturedByBlack, whiteLead, blackLead } = getCapturedAndMaterial(state.viewIndex);

    function applyBar(color, swatchEl, nameEl, stateEl, capEl, matEl) {
      swatchEl.className = `player-swatch ${color === 'w' ? 'white' : 'black'}`;
      nameEl.textContent = formatPlayerDisplayName(color);

      const isTurn = displayPos.turn === color;
      const inCheck = isKingInCheck(displayPos.board, color);
      stateEl.className = 'player-state';

      if (isLive && outcome.status === 'checkmate') {
        if (outcome.winner === (color === 'w' ? 'White' : 'Black')) {
          stateEl.textContent = 'Winner';
          stateEl.classList.add('active-turn');
        } else {
          stateEl.textContent = 'Checkmated';
          stateEl.classList.add('in-check');
        }
      } else if (isLive && (outcome.status === 'stalemate' || outcome.status === 'draw')) {
        stateEl.textContent = 'Draw';
      } else if (isLive && state.botThinking && state.mode === 'bot' && color !== state.humanColor) {
        stateEl.textContent = 'Thinking...';
        stateEl.classList.add('active-turn');
      } else if (inCheck) {
        stateEl.textContent = 'In Check';
        stateEl.classList.add('in-check');
      } else if (isTurn) {
        stateEl.textContent = 'Turn';
        stateEl.classList.add('active-turn');
      } else {
        stateEl.textContent = '';
      }

      const list = color === 'w' ? capturedByWhite : capturedByBlack;
      capEl.innerHTML = list
        .map((p) => `<span class="captured-piece-icon">${getPieceSvg(p)}</span>`)
        .join('');

      const lead = color === 'w' ? whiteLead : blackLead;
      matEl.textContent = lead > 0 ? `+${lead}` : '';
    }

    applyBar(topColor, elTopSwatch, elTopName, elTopState, elTopCaptured, elTopMaterial);
    applyBar(bottomColor, elBottomSwatch, elBottomName, elBottomState, elBottomCaptured, elBottomMaterial);
  }

  function renderBoard() {
    const liveIndex = state.snapshots.length - 1;
    const isLive = state.viewIndex === liveIndex;
    const pos = state.snapshots[state.viewIndex];
    const lastMove = state.viewIndex > 0 ? state.moves[state.viewIndex - 1] : null;
    const kingCheckColor = isKingInCheck(pos.board, pos.turn) ? pos.turn : null;
    const kingPos = kingCheckColor ? findKing(pos.board, kingCheckColor) : null;

    elBoard.innerHTML = '';

    for (let vr = 0; vr < 8; vr += 1) {
      for (let vc = 0; vc < 8; vc += 1) {
        const r = state.flipped ? 7 - vr : vr;
        const c = state.flipped ? 7 - vc : vc;
        const isDark = (r + c) % 2 === 1;
        const piece = pos.board[r][c];

        const sq = document.createElement('button');
        sq.type = 'button';
        sq.className = `square ${isDark ? 'dark' : 'light'}`;
        sq.setAttribute('role', 'gridcell');
        sq.setAttribute('aria-label', `${formatSquare(r, c)}${piece ? ` ${piece}` : ''}`);

        if (
          lastMove &&
          ((lastMove.fromR === r && lastMove.fromC === c) ||
            (lastMove.toR === r && lastMove.toC === c))
        ) {
          sq.classList.add('last-move');
        }

        if (isLive && state.selected && state.selected.r === r && state.selected.c === c) {
          sq.classList.add('selected');
        }

        if (kingPos && kingPos.r === r && kingPos.c === c) {
          sq.classList.add('in-check');
        }

        if (vc === 0) {
          const rankLabel = document.createElement('span');
          rankLabel.className = 'coord-rank';
          rankLabel.textContent = String(8 - r);
          sq.appendChild(rankLabel);
        }

        if (vr === 7) {
          const fileLabel = document.createElement('span');
          fileLabel.className = 'coord-file';
          fileLabel.textContent = FILES[c];
          sq.appendChild(fileLabel);
        }

        if (piece) {
          const wrap = document.createElement('span');
          wrap.className = 'piece-wrap';
          wrap.innerHTML = getPieceSvg(piece);
          sq.appendChild(wrap);
        }

        if (isLive) {
          const isLegal = state.legalTargets.some((m) => m.toR === r && m.toC === c);
          if (isLegal) {
            const indicator = document.createElement('span');
            indicator.className = piece ? 'legal-ring' : 'legal-dot';
            sq.appendChild(indicator);
          }
        }

        sq.addEventListener('click', () => handleSquareClick(r, c));
        elBoard.appendChild(sq);
      }
    }
  }

  function renderSetupControls() {
    btnModeBot.classList.toggle('active', state.mode === 'bot');
    btnModeLocal.classList.toggle('active', state.mode === 'local');
    elBotSettings.classList.toggle('hidden', state.mode !== 'bot');
    selectBotLevel.value = String(state.botLevel);
    selectHumanColor.value = state.humanColor;
  }

  function renderHistory() {
    const totalMoves = state.moves.length;
    const fullMoves = Math.ceil(totalMoves / 2);
    elPlyCounter.textContent = `${fullMoves} ${fullMoves === 1 ? 'move' : 'moves'} · ${totalMoves} ply`;

    if (totalMoves === 0) {
      elHistoryEmpty.classList.remove('hidden');
      elHistoryTable.classList.add('hidden');
      elHistoryTbody.innerHTML = '';
      if (state.mode === 'bot' && state.humanColor === 'b') {
        elHistoryEmptyDesc.textContent = 'Computer plays White and will open the match.';
      } else {
        elHistoryEmptyDesc.textContent = 'Select a white piece on the board to begin the match.';
      }
    } else {
      elHistoryEmpty.classList.add('hidden');
      elHistoryTable.classList.remove('hidden');
      elHistoryTbody.innerHTML = '';

      for (let i = 0; i < totalMoves; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const tr = document.createElement('tr');

        const tdNum = document.createElement('td');
        tdNum.className = 'col-num';
        tdNum.textContent = `${moveNum}.`;
        tr.appendChild(tdNum);

        const tdWhite = document.createElement('td');
        tdWhite.className = 'col-move';
        const btnW = document.createElement('button');
        btnW.type = 'button';
        btnW.className = 'move-cell-btn';
        btnW.textContent = state.moves[i].san;
        if (state.viewIndex === i + 1) btnW.classList.add('active-ply');
        btnW.addEventListener('click', () => jumpToPly(i + 1));
        tdWhite.appendChild(btnW);
        tr.appendChild(tdWhite);

        const tdBlack = document.createElement('td');
        tdBlack.className = 'col-move';
        if (state.moves[i + 1]) {
          const btnB = document.createElement('button');
          btnB.type = 'button';
          btnB.className = 'move-cell-btn';
          btnB.textContent = state.moves[i + 1].san;
          if (state.viewIndex === i + 2) btnB.classList.add('active-ply');
          btnB.addEventListener('click', () => jumpToPly(i + 2));
          tdBlack.appendChild(btnB);
        }
        tr.appendChild(tdBlack);

        elHistoryTbody.appendChild(tr);
      }

      if (state.viewIndex === totalMoves) {
        elHistoryScroll.scrollTop = elHistoryScroll.scrollHeight;
      } else {
        const activeBtn = elHistoryTbody.querySelector('.active-ply');
        if (activeBtn) {
          activeBtn.scrollIntoView({ block: 'nearest' });
        }
      }
    }

    const liveIndex = state.snapshots.length - 1;
    const isLive = state.viewIndex === liveIndex;
    navFirst.disabled = state.viewIndex === 0;
    navPrev.disabled = state.viewIndex === 0;
    navNext.disabled = isLive;
    navLast.disabled = isLive;

    btnUndo.disabled = liveIndex === 0 || (state.mode === 'bot' && state.humanColor === 'b' && liveIndex <= 1);
    btnCopyPgn.disabled = totalMoves === 0;

    if (isLive) {
      btnReturnLive.classList.add('hidden');
      elViewNote.textContent = 'Live board';
    } else {
      btnReturnLive.classList.remove('hidden');
      elViewNote.textContent = `Reviewing ply ${state.viewIndex} of ${liveIndex}`;
    }
  }

  function renderStatusAndOverlays(livePos, outcome) {
    const isLive = state.viewIndex === state.snapshots.length - 1;
    elStatusText.className = 'game-status-text';

    if (!isLive) {
      const displayPos = state.snapshots[state.viewIndex];
      elStatusText.textContent = `Viewing ply ${state.viewIndex} · ${displayPos.turn === 'w' ? 'White' : 'Black'} to move`;
    } else if (outcome.status === 'checkmate') {
      if (state.mode === 'bot') {
        const humanWon =
          (outcome.winner === 'White' && state.humanColor === 'w') ||
          (outcome.winner === 'Black' && state.humanColor === 'b');
        elStatusText.textContent = humanWon
          ? `Checkmate · You defeated Level ${state.botLevel} (${outcome.resultCode})`
          : `Checkmate · Computer Level ${state.botLevel} wins (${outcome.resultCode})`;
      } else {
        elStatusText.textContent = `Checkmate · ${outcome.winner} wins (${outcome.resultCode})`;
      }
      elStatusText.classList.add('status-over');
    } else if (outcome.status === 'stalemate' || outcome.status === 'draw') {
      elStatusText.textContent = `${outcome.title} (${outcome.resultCode})`;
      elStatusText.classList.add('status-over');
    } else if (state.botThinking && state.mode === 'bot') {
      const meta = LEVEL_META[state.botLevel];
      elStatusText.textContent = `Computer (Level ${state.botLevel} · ${meta.elo}) is thinking...`;
    } else if (outcome.inCheck) {
      elStatusText.textContent = outcome.subtitle;
      elStatusText.classList.add('status-check');
    } else if (state.mode === 'bot') {
      const meta = LEVEL_META[state.botLevel];
      elStatusText.textContent =
        livePos.turn === state.humanColor
          ? `Your turn · vs Level ${state.botLevel} (${meta.elo})`
          : `Computer's turn · Level ${state.botLevel} (${meta.elo})`;
    } else {
      elStatusText.textContent = outcome.subtitle;
    }

    if (isLive && outcome.status !== 'playing' && !state.dismissedGameOver) {
      elGameOverKicker.textContent = outcome.resultCode === '*' ? 'Match Complete' : `Result · ${outcome.resultCode}`;
      elGameOverTitle.textContent = outcome.title;
      if (state.mode === 'bot' && outcome.status === 'checkmate') {
        const humanWon =
          (outcome.winner === 'White' && state.humanColor === 'w') ||
          (outcome.winner === 'Black' && state.humanColor === 'b');
        elGameOverSubtitle.textContent = humanWon
          ? `You defeated Level ${state.botLevel} (${LEVEL_META[state.botLevel].label})`
          : `Computer Level ${state.botLevel} (${LEVEL_META[state.botLevel].elo}) wins`;
      } else {
        elGameOverSubtitle.textContent = outcome.subtitle;
      }
      elGameOverOverlay.classList.remove('hidden');
    } else {
      elGameOverOverlay.classList.add('hidden');
    }

    btnSound.textContent = state.soundEnabled ? 'Sound: On' : 'Sound: Off';
  }

  function render() {
    const livePos = state.snapshots[state.snapshots.length - 1];
    const displayPos = state.snapshots[state.viewIndex];
    const isLive = state.viewIndex === state.snapshots.length - 1;
    const outcome = evaluateOutcome(livePos, state.positionKeys);

    renderSetupControls();
    renderBoard();
    renderPlayerBars(displayPos, outcome, isLive);
    renderHistory();
    renderStatusAndOverlays(livePos, outcome);
    renderPromotionModal();
  }

  function jumpToPly(index) {
    const maxIndex = state.snapshots.length - 1;
    state.viewIndex = Math.max(0, Math.min(index, maxIndex));
    state.selected = null;
    state.legalTargets = [];
    render();
    if (state.viewIndex === maxIndex) {
      maybeTriggerBotMove();
    }
  }

  function undoLastMove() {
    if (state.snapshots.length <= 1) return;
    cancelBotSearch();

    if (state.mode === 'bot') {
      const livePos = state.snapshots[state.snapshots.length - 1];
      const pliesToUndo = livePos.turn === state.humanColor && state.snapshots.length >= 3 ? 2 : 1;
      for (let i = 0; i < pliesToUndo; i += 1) {
        if (state.snapshots.length > 1) {
          state.snapshots.pop();
          state.moves.pop();
          state.positionKeys.pop();
        }
      }
    } else {
      state.snapshots.pop();
      state.moves.pop();
      state.positionKeys.pop();
    }

    state.viewIndex = state.snapshots.length - 1;
    state.selected = null;
    state.legalTargets = [];
    state.pendingPromotion = null;
    state.dismissedGameOver = false;
    saveState();
    render();
    notifyParent();
    maybeTriggerBotMove();
  }

  function resetGame() {
    initFreshState();
    saveState();
    render();
    notifyParent();
    maybeTriggerBotMove();
  }

  // Event Wiring
  btnModeBot.addEventListener('click', () => {
    if (state.mode === 'bot') return;
    state.mode = 'bot';
    resetGame();
  });

  btnModeLocal.addEventListener('click', () => {
    if (state.mode === 'local') return;
    state.mode = 'local';
    cancelBotSearch();
    state.flipped = false;
    resetGame();
  });

  selectBotLevel.addEventListener('change', (e) => {
    const val = Number(e.target.value);
    if (val >= 1 && val <= 10) {
      state.botLevel = val;
      saveState();
      render();
      notifyParent();
    }
  });

  selectHumanColor.addEventListener('change', (e) => {
    const color = e.target.value === 'b' ? 'b' : 'w';
    if (state.humanColor === color) return;
    state.humanColor = color;
    resetGame();
  });

  btnNewGame.addEventListener('click', resetGame);
  btnOverlayPlayAgain.addEventListener('click', resetGame);
  btnOverlayReview.addEventListener('click', () => {
    state.dismissedGameOver = true;
    render();
  });

  btnUndo.addEventListener('click', undoLastMove);

  btnFlip.addEventListener('click', () => {
    state.flipped = !state.flipped;
    saveState();
    render();
  });

  btnSound.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    render();
  });

  navFirst.addEventListener('click', () => jumpToPly(0));
  navPrev.addEventListener('click', () => jumpToPly(state.viewIndex - 1));
  navNext.addEventListener('click', () => jumpToPly(state.viewIndex + 1));
  navLast.addEventListener('click', () => jumpToPly(state.snapshots.length - 1));
  btnReturnLive.addEventListener('click', () => jumpToPly(state.snapshots.length - 1));

  btnCopyPgn.addEventListener('click', async () => {
    const pgn = buildPgn();
    if (!pgn) return;
    try {
      await navigator.clipboard.writeText(pgn);
      const original = btnCopyPgn.textContent;
      btnCopyPgn.textContent = 'Copied';
      setTimeout(() => {
        btnCopyPgn.textContent = original;
      }, 1500);
    } catch {
      btnCopyPgn.textContent = 'Copy Failed';
      setTimeout(() => {
        btnCopyPgn.textContent = 'Copy PGN';
      }, 1500);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.pendingPromotion) {
        state.pendingPromotion = null;
        render();
      } else if (state.selected) {
        state.selected = null;
        state.legalTargets = [];
        renderBoard();
      }
    } else if (e.key === 'ArrowLeft') {
      if (state.viewIndex > 0) jumpToPly(state.viewIndex - 1);
    } else if (e.key === 'ArrowRight') {
      if (state.viewIndex < state.snapshots.length - 1) jumpToPly(state.viewIndex + 1);
    }
  });

  // Boot
  if (!loadState()) {
    initFreshState();
  }
  render();
  notifyParent();
  maybeTriggerBotMove();
})();
