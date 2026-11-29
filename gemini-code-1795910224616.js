function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}
function toAlg(r, c) {
  return 'abcdefgh'[c] + (8 - r);
}

const ARMIES = {
  'Stone Age': {
    name: 'Stone Age Tribe',
    desc: '<b>Flint & Club:</b> Pawns can step 1 square sideways (non-capturing) or hurl/step 2 squares forward. Knights can step 1 square diagonally.',
    wFill: '#d6c7b2', wStroke: '#3d2c1e',
    bFill: '#4a3b2c', bStroke: '#e5b869',
    customMoves(board, r, c, p) {
      const out = [];
      const dir = p.color === 'w' ? -1 : 1;
      if (p.type === 'p') {
        for (const dc of [-1, 1]) {
          if (inBounds(r, c + dc) && !board[r][c + dc]) {
            out.push({ toR: r, toC: c + dc, special: true, tag: 'Flint Shift' });
          }
        }
        const nr = r + 2 * dir;
        if (inBounds(nr, c) && !board[nr][c]) {
          out.push({ toR: nr, toC: c, special: true, tag: 'Stone Hurl' });
        }
      }
      if (p.type === 'n') {
        for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== p.color)) {
            out.push({ toR: nr, toC: nc, special: true, tag: 'Club Slam' });
          }
        }
      }
      return out;
    }
  },
  'Medieval': {
    name: 'Medieval Knights',
    desc: '<b>Shield Wall & Charge:</b> Pawns can step sideways 1 square (non-capturing). Knights can also step 1 square orthogonally.',
    wFill: '#f4ead5', wStroke: '#1f3a5f',
    bFill: '#2c1e1e', bStroke: '#e06352',
    customMoves(board, r, c, p) {
      const out = [];
      if (p.type === 'p') {
        for (const dc of [-1, 1]) {
          if (inBounds(r, c + dc) && !board[r][c + dc]) {
            out.push({ toR: r, toC: c + dc, special: true, tag: 'Shield Step' });
          }
        }
      }
      if (p.type === 'n') {
        for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== p.color)) {
            out.push({ toR: nr, toC: nc, special: true, tag: 'Lance Step' });
          }
        }
      }
      return out;
    }
  },
  'Future': {
    name: 'Future Vanguard',
    desc: '<b>Phase Blink & Rail Jump:</b> Bishops can blink 1 square orthogonally to an empty square. Rooks can jump over 1 friendly piece.',
    wFill: '#dff6fa', wStroke: '#095c6b',
    bFill: '#182232', bStroke: '#22d3ee',
    customMoves(board, r, c, p) {
      const out = [];
      if (p.type === 'b') {
        for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && !board[nr][nc]) {
            out.push({ toR: nr, toC: nc, special: true, tag: 'Phase Blink' });
          }
        }
      }
      if (p.type === 'r') {
        for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          let nr = r + dr, nc = c + dc, jumped = false;
          while (inBounds(nr, nc)) {
            const t = board[nr][nc];
            if (!t) {
              if (jumped) out.push({ toR: nr, toC: nc, special: true, tag: 'Rail Jump' });
            } else if (!jumped && t.color === p.color) {
              jumped = true;
            } else {
              if (jumped && t.color !== p.color) {
                out.push({ toR: nr, toC: nc, special: true, tag: 'Rail Shot' });
              }
              break;
            }
            nr += dr; nc += dc;
          }
        }
      }
      return out;
    }
  },
  'Undead': {
    name: 'Undead Legion',
    desc: '<b>Grave Lurch & Soul Swap:</b> Pawns can step/capture diagonally backward 1 square. King can swap places with a friendly pawn within 2 squares.',
    wFill: '#e6ece8', wStroke: '#2b4c3b',
    bFill: '#201b2c', bStroke: '#a855f7',
    customMoves(board, r, c, p) {
      const out = [];
      const back = p.color === 'w' ? 1 : -1;
      if (p.type === 'p') {
        for (const dc of [-1, 1]) {
          const nr = r + back, nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== p.color)) {
            out.push({ toR: nr, toC: nc, special: true, tag: 'Grave Lurch' });
          }
        }
      }
      if (p.type === 'k') {
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = r + dr, nc = c + dc;
            const t = inBounds(nr, nc) ? board[nr][nc] : null;
            if (t && t.color === p.color && t.type === 'p') {
              out.push({ toR: nr, toC: nc, special: true, swap: true, tag: 'Soul Swap' });
            }
          }
        }
      }
      return out;
    }
  },
  'Alien': {
    name: 'Alien Swarm',
    desc: '<b>Hive Leap:</b> Queens can jump 2 squares orthogonally or diagonally over blocking pieces.',
    wFill: '#e3f9e5', wStroke: '#1b6b3a',
    bFill: '#1d1829', bStroke: '#4ade80',
    customMoves(board, r, c, p) {
      const out = [];
      if (p.type === 'q') {
        for (const [dr, dc] of [[2,0],[-2,0],[0,2],[0,-2],[2,2],[2,-2],[-2,2],[-2,-2]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== p.color)) {
            out.push({ toR: nr, toC: nc, special: true, tag: 'Hive Leap' });
          }
        }
      }
      return out;
    }
  },
  'Fantasy': {
    name: 'Fantasy Realms',
    desc: '<b>Arcane Step:</b> Bishops can jump 2 squares orthogonally onto any empty or enemy square.',
    wFill: '#f6ecff', wStroke: '#5b21b6',
    bFill: '#291720', bStroke: '#f472b6',
    customMoves(board, r, c, p) {
      const out = [];
      if (p.type === 'b') {
        for (const [dr, dc] of [[2,0],[-2,0],[0,2],[0,-2]]) {
          const nr = r + dr, nc = c + dc;
          if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc].color !== p.color)) {
            out.push({ toR: nr, toC: nc, special: true, tag: 'Arcane Step' });
          }
        }
      }
      return out;
    }
  },
  'Classic': {
    name: 'Classic Standard',
    desc: 'Standard piece movement only—useful as a baseline comparison.',
    wFill: '#f9f5ec', wStroke: '#222222',
    bFill: '#2b2623', bStroke: '#eab308',
    customMoves: () => []
  }
};

let board = [];
let turn = 'w';
let selected = null;
let legalMoves = [];
let lastMove = null;
let flipped = false;
let history = [];
let moveLog = [];
let gameOver = false;

function resetGame() {
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let c = 0; c < 8; c++) {
    board[0][c] = { type: back[c], color: 'b' };
    board[1][c] = { type: 'p', color: 'b' };
    board[6][c] = { type: 'p', color: 'w' };
    board[7][c] = { type: back[c], color: 'w' };
  }
  turn = 'w';
  selected = null;
  legalMoves = [];
  lastMove = null;
  history = [];
  moveLog = [];
  gameOver = false;
  document.getElementById('moves').textContent = 'No moves yet.';
  setStatus('White to move! Stockfish only knows standard chess.');
  render();
}

function getStandardMoves(b, r, c) {
  const p = b[r][c];
  if (!p) return [];
  const moves = [];
  const step = (nr, nc) => {
    if (!inBounds(nr, nc)) return false;
    const t = b[nr][nc];
    if (!t) { moves.push({ toR: nr, toC: nc }); return true; }
    if (t.color !== p.color) moves.push({ toR: nr, toC: nc });
    return false;
  };

  if (p.type === 'p') {
    const dir = p.color === 'w' ? -1 : 1;
    const start = p.color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !b[r + dir][c]) {
      moves.push({ toR: r + dir, toC: c });
      if (r === start && !b[r + 2 * dir][c]) {
        moves.push({ toR: r + 2 * dir, toC: c });
      }
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir, nc = c + dc;
      if (inBounds(nr, nc) && b[nr][nc] && b[nr][nc].color !== p.color) {
        moves.push({ toR: nr, toC: nc });
      }
    }
  } else if (p.type === 'n') {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) step(r + dr, c + dc);
  } else if (p.type === 'k') {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) step(r + dr, c + dc);
  } else {
    const dirs = [];
    if (p.type === 'r' || p.type === 'q') dirs.push([1,0],[-1,0],[0,1],[0,-1]);
    if (p.type === 'b' || p.type === 'q') dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr, nc = c + dc;
      while (step(nr, nc)) { nr += dr; nc += dc; }
    }
  }
  return moves;
}

function getMovesFor(r, c) {
  const p = board[r][c];
  if (!p) return [];
  const armyKey = document.getElementById(p.color === 'w' ? 'armyWhite' : 'armyBlack').value;
  const combined = [
    ...getStandardMoves(board, r, c),
    ...ARMIES[armyKey].customMoves(board, r, c, p)
  ];
  const dedup = new Map();
  for (const m of combined) {
    dedup.set(`${m.toR},${m.toC}`, m);
  }
  return Array.from(dedup.values());
}

function applyMove(fromR, fromC, move) {
  history.push(JSON.stringify({ board, turn, lastMove, moveLog: [...moveLog] }));
  const p = board[fromR][fromC];
  const target = board[move.toR][move.toC];

  if (move.swap && target) {
    board[move.toR][move.toC] = p;
    board[fromR][fromC] = target;
  } else {
    board[move.toR][move.toC] = p;
    board[fromR][fromC] = null;
    if (p.type === 'p' && (move.toR === 0 || move.toR === 7)) {
      p.type = 'q';
    }
  }

  lastMove = { fromR, fromC, toR: move.toR, toC: move.toC };
  const entry = `${p.color === 'w' ? 'White' : 'Black'} ${p.type.toUpperCase()} ${toAlg(fromR, fromC)}→${toAlg(move.toR, move.toC)}${move.tag ? ` (${move.tag})` : ''}`;
  moveLog.push(entry);
  document.getElementById('moves').textContent = moveLog.join('\n');
  document.getElementById('moves').scrollTop = document.getElementById('moves').scrollHeight;

  let wKing = false, bKing = false;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.type === 'k') {
        if (board[r][c].color === 'w') wKing = true;
        if (board[r][c].color === 'b') bKing = true;
      }
    }
  }
  if (!wKing || !bKing) {
    gameOver = true;
    selected = null;
    legalMoves = [];
    setStatus(!bKing ? '🏆 White wins by capturing the Black King!' : '💀 Black wins by capturing the White King!');
    render();
    return;
  }

  turn = turn === 'w' ? 'b' : 'w';
  selected = null;
  legalMoves = [];
  render();

  if (!gameOver && turn === 'b' && document.getElementById('sideMode').value === 'vs_sf') {
    runBlindStockfish();
  }
}

let sfWorker = null;
let sfReady = false;

async function initStockfish() {
  try {
    const res = await fetch('https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js');
    const src = await res.text();
    const blob = new Blob([src], { type: 'application/javascript' });
    sfWorker = new Worker(URL.createObjectURL(blob));
    sfWorker.onmessage = (ev) => {
      const msg = String(ev.data);
      if (msg === 'uciok') {
        sfReady = true;
        setStatus('Ready! White to move. Stockfish is blind to your custom army rules.');
      } else if (msg.startsWith('bestmove') && !gameOver) {
        const uci = msg.split(' ')[1];
        if (uci && uci !== '(none)') {
          const fc = 'abcdefgh'.indexOf(uci[0]);
          const fr = 8 - parseInt(uci[1], 10);
          const tc = 'abcdefgh'.indexOf(uci[2]);
          const tr = 8 - parseInt(uci[3], 10);
          if (inBounds(fr, fc) && inBounds(tr, tc) && board[fr][fc]) {
            turn = 'b';
            applyMove(fr, fc, { toR: tr, toC: tc, tag: 'Stockfish' });
            if (!gameOver) setStatus('Your turn (White)!');
          }
        }
      }
    };
    sfWorker.postMessage('uci');
  } catch (_) {
    setStatus('Stockfish worker offline—switch Match Setup to 2-Player Local or check connection.');
  }
}

function toBlindFEN() {
  let rows = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0, row = '';
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) empty++;
      else {
        if (empty) { row += empty; empty = 0; }
        row += p.color === 'w' ? p.type.toUpperCase() : p.type.toLowerCase();
      }
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return `${rows.join('/')} ${turn} - - 0 1`;
}

function runBlindStockfish() {
  if (!sfWorker || !sfReady) {
    setStatus('Stockfish not ready yet.');
    return;
  }
  setStatus('♟ Blind Stockfish is thinking using standard chess rules only...');
  sfWorker.postMessage(`position fen ${toBlindFEN()}`);
  sfWorker.postMessage('go depth 10');
}

function setStatus(msg) {
  document.getElementById('status').textContent = msg;
}

function render() {
  const boardEl = document.getElementById('board');
  boardEl.innerHTML = '';
  const ranks = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const wArmy = document.getElementById('armyWhite').value;
  const bArmy = document.getElementById('armyBlack').value;

  for (const r of ranks) {
    for (const c of cols) {
      const sq = document.createElement('button');
      sq.className = `sq ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
      if (selected && selected.r === r && selected.c === c) sq.classList.add('selected');
      if (lastMove && ((lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c))) {
        sq.classList.add('last-move');
      }
      const m = legalMoves.find(mv => mv.toR === r && mv.toC === c);
      if (m) {
        if (m.special) sq.classList.add('special');
        else if (board[r][c]) sq.classList.add('capture');
        else sq.classList.add('target');
      }
      if ((!flipped && c === 0) || (flipped && c === 7)) {
        const rk = document.createElement('span');
        rk.className = 'coord-rank';
        rk.textContent = 8 - r;
        sq.appendChild(rk);
      }
      if ((!flipped && r === 7) || (flipped && r === 0)) {
        const fl = document.createElement('span');
        fl.className = 'coord-file';
        fl.textContent = 'abcdefgh'[c];
        sq.appendChild(fl);
      }
      const p = board[r][c];
      if (p) {
        sq.innerHTML += renderPieceSVG(p.type, p.color, p.color === 'w' ? wArmy : bArmy);
      }
      sq.onclick = () => onSquareClick(r, c);
      boardEl.appendChild(sq);
    }
  }
}

function onSquareClick(r, c) {
  if (gameOver) return;
  if (turn === 'b' && document.getElementById('sideMode').value === 'vs_sf') return;

  if (selected) {
    const chosen = legalMoves.find(mv => mv.toR === r && mv.toC === c);
    if (chosen) {
      applyMove(selected.r, selected.c, chosen);
      return;
    }
  }

  const p = board[r][c];
  if (p && p.color === turn) {
    selected = { r, c };
    legalMoves = getMovesFor(r, c);
  } else {
    selected = null;
    legalMoves = [];
  }
  render();
}

for (const id of ['armyWhite', 'armyBlack']) {
  const sel = document.getElementById(id);
  Object.keys(ARMIES).forEach(key => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = ARMIES[key].name;
    sel.appendChild(opt);
  });
}
document.getElementById('armyWhite').value = 'Stone Age';
document.getElementById('armyBlack').value = 'Classic';

function refreshArmyCards() {
  const w = ARMIES[document.getElementById('armyWhite').value];
  const b = ARMIES[document.getElementById('armyBlack').value];
  document.getElementById('whiteInfo').innerHTML = `<strong>${w.name}:</strong> ${w.desc}`;
  document.getElementById('blackInfo').innerHTML = `<strong>${b.name}:</strong> ${b.desc}`;
  render();
}

document.getElementById('armyWhite').onchange = refreshArmyCards;
document.getElementById('armyBlack').onchange = refreshArmyCards;
document.getElementById('reset').onclick = resetGame;
document.getElementById('flip').onclick = () => { flipped = !flipped; render(); };
document.getElementById('stockfishMove').onclick = () => { if (!gameOver) { turn = 'b'; runBlindStockfish(); } };
document.getElementById('undo').onclick = () => {
  if (!history.length) return;
  const prev = JSON.parse(history.pop());
  board = prev.board;
  turn = prev.turn;
  lastMove = prev.lastMove;
  moveLog = prev.moveLog;
  selected = null;
  legalMoves = [];
  gameOver = false;
  document.getElementById('moves').textContent = moveLog.length ? moveLog.join('\n') : 'No moves yet.';
  setStatus(`${turn === 'w' ? 'White' : 'Black'} to move.`);
  render();
};

resetGame();
refreshArmyCards();
initStockfish();