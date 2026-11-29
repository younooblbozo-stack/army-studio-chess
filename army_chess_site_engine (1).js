function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
function toAlg(r, c) { return 'abcdefgh'[c] + (8 - r); }

const ARMIES = {
  'Stone Age': {
    name: 'Stone Age Tribe',
    desc: '<b>Flint & Club:</b> Pawns sidestep 1 square or hurl 2 squares forward; Knights strike 1 square diagonally.',
    wFill: '#d6c7b2', wStroke: '#3d2c1e', bFill: '#4a3b2c', bStroke: '#e5b869',
    customMoves(b, r, c, p) {
      const out = [], dir = p.color === 'w' ? -1 : 1;
      if (p.type === 'p') {
        for (const dc of [-1, 1]) if (inBounds(r, c + dc) && !b[r][c + dc]) out.push({ toR: r, toC: c + dc, special: true, tag: 'Flint Shift' });
        if (inBounds(r + 2 * dir, c) && !b[r + 2 * dir][c]) out.push({ toR: r + 2 * dir, toC: c, special: true, tag: 'Stone Hurl' });
      }
      if (p.type === 'n') for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc].color !== p.color)) out.push({ toR: nr, toC: nc, special: true, tag: 'Club Slam' });
      }
      return out;
    }
  },
  'Medieval': {
    name: 'Medieval Knights',
    desc: '<b>Shield Wall & Lance:</b> Pawns sidestep 1 square; Knights also charge 1 square orthogonally.',
    wFill: '#f4ead5', wStroke: '#1f3a5f', bFill: '#2c1e1e', bStroke: '#e06352',
    customMoves(b, r, c, p) {
      const out = [];
      if (p.type === 'p') for (const dc of [-1, 1]) if (inBounds(r, c + dc) && !b[r][c + dc]) out.push({ toR: r, toC: c + dc, special: true, tag: 'Shield Step' });
      if (p.type === 'n') for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc].color !== p.color)) out.push({ toR: nr, toC: nc, special: true, tag: 'Lance Step' });
      }
      return out;
    }
  },
  'Future': {
    name: 'Future Vanguard',
    desc: '<b>Phase Blink & Rail Jump:</b> Bishops blink 1 square orthogonally; Rooks fire/leap over 1 friendly unit.',
    wFill: '#dff6fa', wStroke: '#095c6b', bFill: '#182232', bStroke: '#22d3ee',
    customMoves(b, r, c, p) {
      const out = [];
      if (p.type === 'b') for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && !b[nr][nc]) out.push({ toR: nr, toC: nc, special: true, tag: 'Phase Blink' });
      }
      if (p.type === 'r') for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        let nr = r + dr, nc = c + dc, jumped = false;
        while (inBounds(nr, nc)) {
          const t = b[nr][nc];
          if (!t) { if (jumped) out.push({ toR: nr, toC: nc, special: true, tag: 'Rail Jump' }); }
          else if (!jumped && t.color === p.color) jumped = true;
          else { if (jumped && t.color !== p.color) out.push({ toR: nr, toC: nc, special: true, tag: 'Rail Shot' }); break; }
          nr += dr; nc += dc;
        }
      }
      return out;
    }
  },
  'Undead': {
    name: 'Undead Legion',
    desc: '<b>Grave Lurch & Soul Swap:</b> Pawns retreat diagonally; King swaps with a friendly pawn within 2 squares.',
    wFill: '#e6ece8', wStroke: '#2b4c3b', bFill: '#201b2c', bStroke: '#a855f7',
    customMoves(b, r, c, p) {
      const out = [], back = p.color === 'w' ? 1 : -1;
      if (p.type === 'p') for (const dc of [-1, 1]) {
        const nr = r + back, nc = c + dc;
        if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc].color !== p.color)) out.push({ toR: nr, toC: nc, special: true, tag: 'Grave Lurch' });
      }
      if (p.type === 'k') for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
        const nr = r + dr, nc = c + dc, t = inBounds(nr, nc) ? b[nr][nc] : null;
        if (t && t.color === p.color && t.type === 'p') out.push({ toR: nr, toC: nc, special: true, swap: true, tag: 'Soul Swap' });
      }
      return out;
    }
  },
  'Alien': {
    name: 'Alien Swarm',
    desc: '<b>Hive Leap:</b> Queens leap 2 squares orthogonally or diagonally over obstacles.',
    wFill: '#e3f9e5', wStroke: '#1b6b3a', bFill: '#1d1829', bStroke: '#4ade80',
    customMoves(b, r, c, p) {
      const out = [];
      if (p.type === 'q') for (const [dr, dc] of [[2,0],[-2,0],[0,2],[0,-2],[2,2],[2,-2],[-2,2],[-2,-2]]) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc].color !== p.color)) out.push({ toR: nr, toC: nc, special: true, tag: 'Hive Leap' });
      }
      return out;
    }
  },
  'Fantasy': {
    name: 'Fantasy Realms',
    desc: '<b>Arcane Step:</b> Bishops warp 2 squares orthogonally onto any open or enemy square.',
    wFill: '#f6ecff', wStroke: '#5b21b6', bFill: '#291720', bStroke: '#f472b6',
    customMoves(b, r, c, p) {
      const out = [];
      if (p.type === 'b') for (const [dr, dc] of [[2,0],[-2,0],[0,2],[0,-2]]) {
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && (!b[nr][nc] || b[nr][nc].color !== p.color)) out.push({ toR: nr, toC: nc, special: true, tag: 'Arcane Step' });
      }
      return out;
    }
  },
  'Classic': {
    name: 'Classic Standard',
    desc: 'Pure standard chess rules with no special army abilities.',
    wFill: '#f9f5ec', wStroke: '#222222', bFill: '#2b2623', bStroke: '#eab308',
    customMoves: () => []
  }
};

let board = [], turn = 'w', selected = null, legalMoves = [], lastMove = null;
let flipped = false, history = [], moveLog = [], specialCount = 0, gameOver = false;
let autoRunning = false, autoTimer = null;

function stopAuto() {
  autoRunning = false;
  clearTimeout(autoTimer);
  const btn = document.getElementById('autoBattle');
  if (btn) {
    btn.textContent = '▶ Auto-Battle: OFF';
    btn.classList.remove('active');
  }
}

function resetGame() {
  stopAuto();
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  board = Array.from({ length: 8 }, () => Array(8).fill(null));
  for (let c = 0; c < 8; c++) {
    board[0][c] = { type: back[c], color: 'b' };
    board[1][c] = { type: 'p', color: 'b' };
    board[6][c] = { type: 'p', color: 'w' };
    board[7][c] = { type: back[c], color: 'w' };
  }
  turn = 'w'; selected = null; legalMoves = []; lastMove = null;
  history = []; moveLog = []; specialCount = 0; gameOver = false;
  const movesEl = document.getElementById('moves');
  if (movesEl) movesEl.textContent = 'Awaiting opening move...';
  updateStats();
  setStatus('Arena ready! White opens the battle.');
  render();
}

function updateStats() {
  const mc = document.getElementById('moveCounter');
  const sc = document.getElementById('specialCounter');
  if (mc) mc.textContent = `Turns: ${moveLog.length}`;
  if (sc) sc.textContent = `Powers Used: ${specialCount}`;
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
    const dir = p.color === 'w' ? -1 : 1, start = p.color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !b[r + dir][c]) {
      moves.push({ toR: r + dir, toC: c });
      if (r === start && !b[r + 2 * dir][c]) moves.push({ toR: r + 2 * dir, toC: c });
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir, nc = c + dc;
      if (inBounds(nr, nc) && b[nr][nc] && b[nr][nc].color !== p.color) moves.push({ toR: nr, toC: nc });
    }
  } else if (p.type === 'n') {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) step(r + dr, c + dc);
  } else if (p.type === 'k') {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) step(r + dr, c + dc);
  } else {
    const dirs = [];
    if (p.type === 'r' || p.type === 'q') dirs.push([1,0],[-1,0],[0,1],[0,-1]);
    if (p.type === 'b' || p.type === 'q') dirs.push([1,1],[1,-1],[-1,1],[-1,-1]);
    for (const [dr, dc] of dirs) { let nr = r + dr, nc = c + dc; while (step(nr, nc)) { nr += dr; nc += dc; } }
  }
  return moves;
}

function getMovesFor(r, c) {
  const p = board[r][c];
  if (!p) return [];
  const armySel = document.getElementById(p.color === 'w' ? 'armyWhite' : 'armyBlack');
  const armyKey = (armySel && armySel.value && ARMIES[armySel.value]) ? armySel.value : 'Stone Age';
  const dedup = new Map();
  for (const m of [...getStandardMoves(board, r, c), ...ARMIES[armyKey].customMoves(board, r, c, p)]) {
    dedup.set(`${m.toR},${m.toC}`, m);
  }
  return Array.from(dedup.values());
}

function applyMove(fromR, fromC, move) {
  history.push(JSON.stringify({ board, turn, lastMove, moveLog: [...moveLog], specialCount }));
  const p = board[fromR][fromC], target = board[move.toR][move.toC];
  if (move.swap && target) {
    board[move.toR][move.toC] = p;
    board[fromR][fromC] = target;
  } else {
    board[move.toR][move.toC] = p;
    board[fromR][fromC] = null;
    if (p.type === 'p' && (move.toR === 0 || move.toR === 7)) p.type = 'q';
  }
  if (move.special) specialCount++;
  lastMove = { fromR, fromC, toR: move.toR, toC: move.toC };
  moveLog.push(`${p.color === 'w' ? 'White' : 'Black'} ${p.type.toUpperCase()} ${toAlg(fromR, fromC)}→${toAlg(move.toR, move.toC)}${move.tag ? ` [${move.tag}]` : ''}`);
  const movesEl = document.getElementById('moves');
  if (movesEl) {
    movesEl.textContent = moveLog.join('\n');
    movesEl.scrollTop = movesEl.scrollHeight;
  }
  updateStats();

  let wKing = false, bKing = false;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    if (board[r][c]?.type === 'k') {
      if (board[r][c].color === 'w') wKing = true;
      if (board[r][c].color === 'b') bKing = true;
    }
  }
  if (!wKing || !bKing) {
    gameOver = true;
    stopAuto();
    selected = null;
    legalMoves = [];
    setStatus(!bKing ? '🏆 Victory! White Army defeated the Black King.' : '💀 Defeat! Classic AI captured the White King.');
    render();
    return;
  }
  turn = turn === 'w' ? 'b' : 'w';
  selected = null;
  legalMoves = [];
  render();
  scheduleNextTurn();
}

// Fast Zero-Latency Blind AI (knows standard chess only, runs locally in <15ms)
const PIECE_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

function cloneBoard(b) {
  return b.map(row => row.map(cell => cell ? { ...cell } : null));
}

function evalStandardBoard(b) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p) continue;
      const centerBonus = (3.5 - Math.abs(3.5 - r)) * 4 + (3.5 - Math.abs(3.5 - c)) * 4;
      const val = PIECE_VAL[p.type] + (p.type === 'k' ? 0 : centerBonus);
      score += p.color === 'b' ? val : -val;
    }
  }
  return score;
}

function minimaxStandard(b, depth, alpha, beta, maximizingBlack) {
  if (depth === 0) return evalStandardBoard(b);
  const color = maximizingBlack ? 'b' : 'w';
  const moves = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (b[r][c]?.color === color) {
        for (const m of getStandardMoves(b, r, c)) {
          const cap = b[m.toR][m.toC];
          moves.push({ fromR: r, fromC: c, toR: m.toR, toC: m.toC, order: cap ? PIECE_VAL[cap.type] : 0 });
        }
      }
    }
  }
  if (!moves.length) return evalStandardBoard(b);
  moves.sort((a, b2) => b2.order - a.order);

  if (maximizingBlack) {
    let best = -Infinity;
    for (const m of moves) {
      const nb = cloneBoard(b);
      const moving = nb[m.fromR][m.fromC];
      if (nb[m.toR][m.toC]?.type === 'k') return 19000 + depth * 100;
      nb[m.toR][m.toC] = moving;
      nb[m.fromR][m.fromC] = null;
      if (moving.type === 'p' && m.toR === 7) moving.type = 'q';
      const val = minimaxStandard(nb, depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const nb = cloneBoard(b);
      const moving = nb[m.fromR][m.fromC];
      if (nb[m.toR][m.toC]?.type === 'k') return -19000 - depth * 100;
      nb[m.toR][m.toC] = moving;
      nb[m.fromR][m.fromC] = null;
      if (moving.type === 'p' && m.toR === 0) moving.type = 'q';
      const val = minimaxStandard(nb, depth - 1, alpha, beta, true);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function runBlindStandardAI() {
  if (gameOver) return;
  const depthEl = document.getElementById('aiDepth');
  const depth = depthEl ? parseInt(depthEl.value, 10) : 3;
  const candidates = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]?.color === 'b') {
        for (const m of getStandardMoves(board, r, c)) {
          const nb = cloneBoard(board);
          const moving = nb[r][c];
          if (nb[m.toR][m.toC]?.type === 'k') {
            turn = 'b';
            applyMove(r, c, { toR: m.toR, toC: m.toC, tag: 'Classic AI' });
            return;
          }
          nb[m.toR][m.toC] = moving;
          nb[r][c] = null;
          if (moving.type === 'p' && m.toR === 7) moving.type = 'q';
          const score = minimaxStandard(nb, depth - 1, -Infinity, Infinity, false) + (Math.random() * 6 - 3);
          candidates.push({ fromR: r, fromC: c, toR: m.toR, toC: m.toC, score });
        }
      }
    }
  }
  if (!candidates.length) {
    gameOver = true;
    stopAuto();
    setStatus('🏆 Classic AI has no legal moves left — White Army wins!');
    return;
  }
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  turn = 'b';
  applyMove(best.fromR, best.fromC, { toR: best.toR, toC: best.toC, tag: 'Classic AI' });
  if (!gameOver && !autoRunning) setStatus('Your turn (White) — use your army powers!');
}

function pickWhiteAutoMove() {
  const candidates = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c]?.color === 'w') {
    for (const m of getMovesFor(r, c)) {
      const cap = board[m.toR][m.toC];
      const score = (cap ? (cap.type === 'k' ? 100 : cap.type === 'q' ? 9 : 4) : 0) + (m.special ? 2.5 : Math.random());
      candidates.push({ fromR: r, fromC: c, move: m, score });
    }
  }
  if (!candidates.length) { stopAuto(); return; }
  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.slice(0, Math.min(3, candidates.length));
  const choice = top[Math.floor(Math.random() * top.length)];
  applyMove(choice.fromR, choice.fromC, choice.move);
}

function scheduleNextTurn() {
  if (gameOver) return;
  const modeEl = document.getElementById('sideMode');
  const speedEl = document.getElementById('battleSpeed');
  const mode = modeEl ? modeEl.value : 'vs_ai';
  const speed = speedEl ? parseInt(speedEl.value, 10) : 350;
  if (autoRunning) {
    autoTimer = setTimeout(() => {
      if (!autoRunning || gameOver) return;
      if (turn === 'w') pickWhiteAutoMove();
      else runBlindStandardAI();
    }, speed);
  } else if (turn === 'b' && mode === 'vs_ai') {
    setTimeout(runBlindStandardAI, 40);
  }
}

function setStatus(msg) {
  const el = document.getElementById('status');
  if (el) el.textContent = msg;
}

function fallbackPieceBadge(type, color) {
  const map = { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' };
  const style = color === 'w'
    ? 'color:#fff;text-shadow:0 1px 3px #000;font-size:28px;font-weight:bold;'
    : 'color:#18181b;text-shadow:0 1px 2px rgba(255,255,255,0.5);font-size:28px;font-weight:bold;';
  return `<span style="${style}">${map[type] || type.toUpperCase()}</span>`;
}

function render() {
  const boardEl = document.getElementById('board');
  if (!boardEl) return;
  const frag = document.createDocumentFragment();
  const ranks = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const wSel = document.getElementById('armyWhite');
  const bSel = document.getElementById('armyBlack');
  const wArmy = (wSel && wSel.value && ARMIES[wSel.value]) ? wSel.value : 'Stone Age';
  const bArmy = (bSel && bSel.value && ARMIES[bSel.value]) ? bSel.value : 'Classic';

  for (const r of ranks) for (const c of cols) {
    const sq = document.createElement('button');
    sq.type = 'button';
    sq.className = `sq ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
    if (selected && selected.r === r && selected.c === c) sq.classList.add('selected');
    if (lastMove && ((lastMove.fromR === r && lastMove.fromC === c) || (lastMove.toR === r && lastMove.toC === c))) sq.classList.add('last-move');
    const m = legalMoves.find(mv => mv.toR === r && mv.toC === c);
    if (m) {
      if (m.special) sq.classList.add('special');
      else if (board[r][c]) sq.classList.add('capture');
      else sq.classList.add('target');
    }
    if ((!flipped && c === 0) || (flipped && c === 7)) {
      const rk = document.createElement('span'); rk.className = 'coord-rank'; rk.textContent = 8 - r; sq.appendChild(rk);
    }
    if ((!flipped && r === 7) || (flipped && r === 0)) {
      const fl = document.createElement('span'); fl.className = 'coord-file'; fl.textContent = 'abcdefgh'[c]; sq.appendChild(fl);
    }
    const p = board[r][c];
    if (p) {
      const pieceHtml = (typeof renderPieceSVG === 'function')
        ? renderPieceSVG(p.type, p.color, p.color === 'w' ? wArmy : bArmy)
        : fallbackPieceBadge(p.type, p.color);
      sq.insertAdjacentHTML('beforeend', pieceHtml);
    }
    sq.onclick = () => onSquareClick(r, c);
    frag.appendChild(sq);
  }
  boardEl.replaceChildren(frag);
}

function onSquareClick(r, c) {
  if (gameOver || autoRunning) return;
  const modeEl = document.getElementById('sideMode');
  if (turn === 'b' && modeEl && modeEl.value === 'vs_ai') return;
  if (selected) {
    const chosen = legalMoves.find(mv => mv.toR === r && mv.toC === c);
    if (chosen) { applyMove(selected.r, selected.c, chosen); return; }
  }
  const p = board[r][c];
  if (p && p.color === turn) { selected = { r, c }; legalMoves = getMovesFor(r, c); }
  else { selected = null; legalMoves = []; }
  render();
}

function refreshArmyCards() {
  const wKey = document.getElementById('armyWhite')?.value || 'Stone Age';
  const bKey = document.getElementById('armyBlack')?.value || 'Classic';
  const w = ARMIES[wKey] || ARMIES['Stone Age'];
  const b = ARMIES[bKey] || ARMIES['Classic'];
  const wInfo = document.getElementById('whiteInfo');
  const bInfo = document.getElementById('blackInfo');
  if (wInfo) wInfo.innerHTML = `<strong>${w.name}:</strong> ${w.desc}`;
  if (bInfo) bInfo.innerHTML = `<strong>${b.name}:</strong> ${b.desc}`;
  render();
}

function initArena() {
  for (const id of ['armyWhite', 'armyBlack']) {
    const sel = document.getElementById(id);
    if (!sel) continue;
    sel.innerHTML = '';
    Object.keys(ARMIES).forEach(k => {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = ARMIES[k].name;
      sel.appendChild(o);
    });
  }
  const wSel = document.getElementById('armyWhite');
  const bSel = document.getElementById('armyBlack');
  if (wSel) wSel.value = 'Stone Age';
  if (bSel) bSel.value = 'Classic';

  if (wSel) wSel.onchange = refreshArmyCards;
  if (bSel) bSel.onchange = refreshArmyCards;
  const resetBtn = document.getElementById('reset');
  if (resetBtn) resetBtn.onclick = resetGame;
  const flipBtn = document.getElementById('flip');
  if (flipBtn) flipBtn.onclick = () => { flipped = !flipped; render(); };
  const aiBtn = document.getElementById('aiMoveBtn');
  if (aiBtn) aiBtn.onclick = () => { if (!gameOver) { turn = 'b'; runBlindStandardAI(); } };
  const autoBtn = document.getElementById('autoBattle');
  if (autoBtn) autoBtn.onclick = () => {
    if (gameOver) resetGame();
    if (autoRunning) {
      stopAuto();
      setStatus('Auto-battle paused.');
    } else {
      autoRunning = true;
      autoBtn.textContent = '⏸ Auto-Battle: ON';
      autoBtn.classList.add('active');
      setStatus('Auto-battle running...');
      scheduleNextTurn();
    }
  };
  const sideModeEl = document.getElementById('sideMode');
  if (sideModeEl) sideModeEl.onchange = () => {
    if (sideModeEl.value === 'auto' && !autoRunning && !gameOver) {
      autoRunning = true;
      if (autoBtn) {
        autoBtn.textContent = '⏸ Auto-Battle: ON';
        autoBtn.classList.add('active');
      }
      scheduleNextTurn();
    }
  };
  const undoBtn = document.getElementById('undo');
  if (undoBtn) undoBtn.onclick = () => {
    stopAuto();
    if (!history.length) return;
    const prev = JSON.parse(history.pop());
    board = prev.board; turn = prev.turn; lastMove = prev.lastMove;
    moveLog = prev.moveLog; specialCount = prev.specialCount;
    selected = null; legalMoves = []; gameOver = false;
    const movesEl = document.getElementById('moves');
    if (movesEl) movesEl.textContent = moveLog.length ? moveLog.join('\n') : 'Awaiting opening move...';
    updateStats();
    setStatus(`${turn === 'w' ? 'White' : 'Black'} to move.`);
    render();
  };

  resetGame();
  refreshArmyCards();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initArena);
} else {
  initArena();
}
