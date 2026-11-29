function inBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
function toAlg(r, c) { return 'abcdefgh'[c] + (8 - r); }

const PARASITE_COLORS = { wFill: '#e4f7c8', wStroke: '#3f6212', bFill: '#1c2a14', bStroke: '#a3e635' };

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

  // ===== ALIEN PARASITE ARMIES (from "Chess, But My Pieces Are ALIEN PARASITES") =====
  'Larvae': {
    name: 'Larvae Brood',
    desc: '<b>Infect:</b> Pawns are Larvae. They crawl 1 square in any direction and infect every adjacent enemy (not kings). Two of your turns later, the host switches sides.',
    ...PARASITE_COLORS, customMoves: () => [], parasites: { p: 'larva' }
  },
  'Mind Worm': {
    name: 'Mind Worm Cult',
    desc: '<b>Puppet:</b> Knights are Mind Worms. Every 3rd turn, press 🪱 Puppet to force an enemy piece to move for you, even onto its own allies.',
    ...PARASITE_COLORS, customMoves: () => [], parasites: { n: 'worm' }
  },
  'Splitter': {
    name: 'Splitter Brood',
    desc: '<b>Burst:</b> Bishops are Splitters. When captured they burst into 2 smaller blobs; blobs split again until they are tiny. Blobs crawl and capture.',
    ...PARASITE_COLORS, customMoves: () => [], parasites: { b: 'splitter' }
  },
  'Hive Mother': {
    name: 'Hive Mother Colony',
    desc: '<b>Brood:</b> The Queen is the Hive Mother. She crawls 1 square, lays an egg every 3 turns, and each egg hatches into a Larva after 2 turns.',
    ...PARASITE_COLORS, customMoves: () => [], parasites: { q: 'mother' }
  },
  'Quarantine Breach': {
    name: 'Quarantine Breach (all 4)',
    desc: '<b>Everything at once:</b> Larva pawns, Mind Worm knights, Splitter bishops and a Hive Mother queen, like the video finale.',
    ...PARASITE_COLORS, customMoves: () => [],
    parasites: { p: 'larva', n: 'worm', b: 'splitter', q: 'mother' }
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
// Parasite state
let puppetCharge = { w: 0, b: 0 };   // Mind Worm: ready when >= 2 (every 3rd turn)
let puppetMode = null;                // null | {stage:'pick'} | {stage:'dest', r, c}
let conversions = 0;

function stopAuto() {
  autoRunning = false;
  clearTimeout(autoTimer);
  const btn = document.getElementById('autoBattle');
  if (btn) {
    btn.textContent = '▶ Auto-Battle: OFF';
    btn.classList.remove('active');
  }
}

function armyKeyOf(color) {
  const sel = document.getElementById(color === 'w' ? 'armyWhite' : 'armyBlack');
  const fallback = color === 'w' ? 'Stone Age' : 'Classic';
  return (sel && sel.value && ARMIES[sel.value]) ? sel.value : fallback;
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
  // Tag parasite pieces according to each side's army
  for (const color of ['w', 'b']) {
    const loadout = ARMIES[armyKeyOf(color)].parasites || {};
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && loadout[p.type]) {
        p.para = loadout[p.type];
        if (p.para === 'splitter') p.size = 3;
      }
    }
  }
  turn = 'w'; selected = null; legalMoves = []; lastMove = null;
  history = []; moveLog = []; specialCount = 0; gameOver = false;
  puppetCharge = { w: 0, b: 0 }; puppetMode = null; conversions = 0;
  const movesEl = document.getElementById('moves');
  if (movesEl) movesEl.textContent = 'Awaiting opening move...';
  updateStats();
  setStatus('Arena ready! White opens the battle.');
  render();
}

function updateStats() {
  const mc = document.getElementById('moveCounter');
  const sc = document.getElementById('specialCounter');
  const ic = document.getElementById('infectCounter');
  if (mc) mc.textContent = `Turns: ${moveLog.filter(l => !l.startsWith('   ')).length}`;
  if (sc) sc.textContent = `Powers Used: ${specialCount}`;
  if (ic) ic.textContent = `☣ Converted: ${conversions}`;
}

// hitFriendly = true lets a piece "capture" its own side (used only by Mind Worm puppeting)
function getStandardMoves(b, r, c, hitFriendly = false) {
  const p = b[r][c];
  if (!p) return [];
  const moves = [];
  const canHit = t => t.color !== p.color || (hitFriendly && t.type !== 'k');
  const step = (nr, nc) => {
    if (!inBounds(nr, nc)) return false;
    const t = b[nr][nc];
    if (!t) { moves.push({ toR: nr, toC: nc }); return true; }
    if (canHit(t)) moves.push({ toR: nr, toC: nc });
    return false;
  };
  if (p.type === 'p') {
    const dir = p.color === 'w' ? -1 : 1, start = p.color === 'w' ? 6 : 1;
    if (inBounds(r + dir, c) && !b[r + dir][c]) {
      moves.push({ toR: r + dir, toC: c });
      if (r === start && inBounds(r + 2 * dir, c) && !b[r + 2 * dir][c]) moves.push({ toR: r + 2 * dir, toC: c });
    }
    for (const dc of [-1, 1]) {
      const nr = r + dir, nc = c + dc;
      if (inBounds(nr, nc) && b[nr][nc] && canHit(b[nr][nc])) moves.push({ toR: nr, toC: nc });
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

// Crawler movement: 1..range squares in any of 8 directions (Hive Mother = 1, Blobs = size)
function stepMoves(b, r, c, p, range, hitFriendly = false) {
  const out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    for (let k = 1; k <= range; k++) {
      const nr = r + dr * k, nc = c + dc * k;
      if (!inBounds(nr, nc)) break;
      const t = b[nr][nc];
      if (!t) { out.push({ toR: nr, toC: nc }); continue; }
      if (t.color !== p.color || (hitFriendly && t.type !== 'k')) out.push({ toR: nr, toC: nc });
      break;
    }
  }
  return out;
}

function dedupeMoves(list) {
  const dedup = new Map();
  for (const m of list) dedup.set(`${m.toR},${m.toC}`, m);
  return Array.from(dedup.values());
}

// Physical movement rules (includes parasite bodies, excludes army "powers").
// The blind AI uses this too: it can't use powers, but a Hive Mother still can't slide like a queen.
function getBaseMoves(b, r, c, hitFriendly = false) {
  const p = b[r][c];
  if (!p || p.para === 'egg') return [];
  if (p.para === 'mother') return stepMoves(b, r, c, p, 1, hitFriendly);
  if (p.para === 'blob') return stepMoves(b, r, c, p, p.size || 1, hitFriendly);
  const moves = getStandardMoves(b, r, c, hitFriendly);
  if (p.para === 'larva') {
    const have = new Set(moves.map(m => `${m.toR},${m.toC}`));
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && !b[nr][nc] && !have.has(`${nr},${nc}`)) moves.push({ toR: nr, toC: nc, special: true, tag: 'Crawl' });
    }
  }
  return moves;
}

function getMovesFor(r, c) {
  const p = board[r][c];
  if (!p) return [];
  const base = getBaseMoves(board, r, c);
  const noArmyPowers = p.para === 'egg' || p.para === 'blob' || p.para === 'mother';
  const custom = noArmyPowers ? [] : ARMIES[armyKeyOf(p.color)].customMoves(board, r, c, p);
  return dedupeMoves([...base, ...custom]);
}

// ---------- Mind Worm ----------
function hasPara(color, para) {
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = board[r][c];
    if (p && p.color === color && p.para === para) return true;
  }
  return false;
}
function puppetReady(color) { return puppetCharge[color] >= 2 && hasPara(color, 'worm'); }

// Moves the enemy piece at (r,c) can be forced to make: empty squares or its OWN allies' squares (never my pieces, never kings)
function getPuppetMoves(r, c) {
  const e = board[r][c];
  if (!e || e.type === 'k') return [];
  return getBaseMoves(board, r, c, true)
    .filter(m => { const t = board[m.toR][m.toC]; return !t || t.color === e.color; })
    .map(m => ({ toR: m.toR, toC: m.toC, special: true, tag: 'Puppet' }));
}

// ---------- Logging ----------
function pieceName(p) {
  if (p.para && PARA_INFO[p.para]) return PARA_INFO[p.para].label;
  return p.type.toUpperCase();
}
function sideName(color) { return color === 'w' ? 'White' : 'Black'; }
function refreshLog() {
  const movesEl = document.getElementById('moves');
  if (movesEl) {
    movesEl.textContent = moveLog.length ? moveLog.join('\n') : 'Awaiting opening move...';
    movesEl.scrollTop = movesEl.scrollHeight;
  }
}
function logEvent(msg) { moveLog.push('   ' + msg); }

function snapshot() {
  return JSON.stringify({ board, turn, lastMove, moveLog: [...moveLog], specialCount, puppetCharge, conversions });
}

function promoteIfNeeded(p, toR) {
  if (p.type === 'p' && p.para !== 'blob' && p.para !== 'egg' &&
      ((p.color === 'w' && toR === 0) || (p.color === 'b' && toR === 7))) {
    p.type = 'q';
    p.para = null;
  }
}

// ---------- Parasite engine ----------
function onCapture(cap, r, c) {
  if ((cap.para === 'splitter' || cap.para === 'blob') && (cap.size || 1) > 1) {
    const spots = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && !board[nr][nc]) spots.push([nr, nc]);
    }
    spots.sort(() => Math.random() - 0.5);
    let n = 0;
    for (const [nr, nc] of spots.slice(0, 2)) {
      board[nr][nc] = { type: 'p', color: cap.color, para: 'blob', size: cap.size - 1 };
      n++;
    }
    logEvent(`🫧 ${sideName(cap.color)} ${pieceName(cap)} burst into ${n} blob${n === 1 ? '' : 's'} (size ${cap.size - 1})`);
  } else if (cap.para === 'egg') {
    logEvent(`🥚 ${sideName(cap.color)} egg crushed`);
  }
}

function runParasitePhase(color) {
  const enemy = color === 'w' ? 'b' : 'w';
  // 1) eggs hatch
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = board[r][c];
    if (p && p.color === color && p.para === 'egg') {
      p.hatch--;
      if (p.hatch <= 0) {
        p.para = 'larva'; delete p.hatch;
        logEvent(`🐛 ${sideName(color)} egg at ${toAlg(r, c)} hatched into a Larva`);
      }
    }
  }
  // 2) infections ripen
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = board[r][c];
    if (p && p.infected && p.infected.by === color) {
      p.infected.turns--;
      if (p.infected.turns <= 0) {
        const old = p.color;
        p.color = color; p.infected = null; conversions++;
        logEvent(`☣ ${sideName(old)} ${pieceName(p)} at ${toAlg(r, c)} was consumed and now fights for ${sideName(color)}!`);
      }
    }
  }
  // 3) larvae infect neighbours
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const l = board[r][c];
    if (!l || l.color !== color || l.para !== 'larva') continue;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      const t = board[nr][nc];
      if (t && t.color === enemy && t.type !== 'k' && t.para !== 'egg' && !t.infected) {
        t.infected = { by: color, turns: 2 };
        logEvent(`🐛 Larva at ${toAlg(r, c)} infected ${sideName(enemy)} ${pieceName(t)} at ${toAlg(nr, nc)} (2 turns)`);
      }
    }
  }
  // 4) Hive Mothers lay eggs every 3rd turn
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const m = board[r][c];
    if (!m || m.color !== color || m.para !== 'mother') continue;
    m.lay = (m.lay || 0) + 1;
    if (m.lay >= 3) {
      const dir = color === 'w' ? -1 : 1;
      const spots = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && !board[nr][nc]) spots.push({ nr, nc, k: dr * dir + Math.random() * 0.5 });
      }
      if (spots.length) {
        spots.sort((a, b) => b.k - a.k);
        const s = spots[0];
        board[s.nr][s.nc] = { type: 'p', color, para: 'egg', hatch: 2 };
        m.lay = 0;
        logEvent(`🥚 ${sideName(color)} Hive Mother laid an egg at ${toAlg(s.nr, s.nc)}`);
      } else {
        m.lay = 2; // boxed in: try again next turn
      }
    }
  }
  // 5) Mind Worm charge
  puppetCharge[color] = Math.min(2, puppetCharge[color] + 1);
}

function checkKings() {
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
    puppetMode = null;
    setStatus(!bKing ? '🏆 Victory! White Army defeated the Black King.' : '💀 Defeat! Classic AI captured the White King.');
    render();
    return true;
  }
  return false;
}

function finishTurn(color, captured, capR, capC) {
  if (captured) onCapture(captured, capR, capC);
  refreshLog();
  updateStats();
  if (checkKings()) return;
  runParasitePhase(color);
  refreshLog();
  updateStats();
  turn = color === 'w' ? 'b' : 'w';
  selected = null;
  legalMoves = [];
  puppetMode = null;
  render();
  scheduleNextTurn();
}

function applyMove(fromR, fromC, move) {
  history.push(snapshot());
  const p = board[fromR][fromC], target = board[move.toR][move.toC];
  let captured = null;
  if (move.swap && target) {
    board[move.toR][move.toC] = p;
    board[fromR][fromC] = target;
  } else {
    captured = target;
    board[move.toR][move.toC] = p;
    board[fromR][fromC] = null;
    promoteIfNeeded(p, move.toR);
  }
  if (move.special) specialCount++;
  lastMove = { fromR, fromC, toR: move.toR, toC: move.toC };
  moveLog.push(`${sideName(p.color)} ${pieceName(p)} ${toAlg(fromR, fromC)}→${toAlg(move.toR, move.toC)}${move.tag ? ` [${move.tag}]` : ''}${captured ? ' ✕' : ''}`);
  finishTurn(p.color, captured, move.toR, move.toC);
}

// Mind Worm: the current player forces enemy piece (er,ec) to make `move`
function applyPuppet(er, ec, move) {
  history.push(snapshot());
  const mover = turn;
  const e = board[er][ec], target = board[move.toR][move.toC];
  const captured = target;
  board[move.toR][move.toC] = e;
  board[er][ec] = null;
  promoteIfNeeded(e, move.toR);
  puppetCharge[mover] = -1;   // phase adds +1; ready again on the 3rd turn from now
  specialCount++;
  lastMove = { fromR: er, fromC: ec, toR: move.toR, toC: move.toC };
  moveLog.push(`${sideName(mover)} 🪱 Mind Worm puppets ${sideName(e.color)} ${pieceName(e)} ${toAlg(er, ec)}→${toAlg(move.toR, move.toC)} [Puppet]${captured ? ` — it devours its own ${pieceName(captured)}!` : ''}`);
  finishTurn(mover, captured, move.toR, move.toC);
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
        // Blind AI: physical body rules only (no army powers, no puppeting)
        for (const m of getBaseMoves(board, r, c)) {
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
    render();
    return;
  }
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  turn = 'b';
  applyMove(best.fromR, best.fromC, { toR: best.toR, toC: best.toC, tag: 'Classic AI' });
  if (!gameOver && !autoRunning) setStatus('Your turn (White) — use your army powers!');
}

function adjacentEnemies(r, c, color) {
  let n = 0;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const t = inBounds(r + dr, c + dc) ? board[r + dr][c + dc] : null;
    if (t && t.color !== color && t.type !== 'k' && !t.infected) n++;
  }
  return n;
}

function pickWhiteAutoMove() {
  const candidates = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c]?.color === 'w') {
    const p = board[r][c];
    for (const m of getMovesFor(r, c)) {
      const cap = board[m.toR][m.toC];
      let score = (cap ? (cap.type === 'k' ? 100 : cap.type === 'q' ? 9 : 4) : 0) + (m.special ? 2.5 : Math.random());
      // Larvae want to end their crawl next to fresh victims
      if (p.para === 'larva') score += adjacentEnemies(m.toR, m.toC, 'w') * 3 + (r - m.toR) * 0.3;
      if (p.para === 'blob' || p.para === 'mother') score += Math.random();
      candidates.push({ fromR: r, fromC: c, move: m, score });
    }
  }
  // Mind Worm: look for forced moves where the enemy eats its own pieces
  if (puppetReady('w')) {
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const e = board[r][c];
      if (!e || e.color !== 'b' || e.type === 'k') continue;
      for (const m of getPuppetMoves(r, c)) {
        const victim = board[m.toR][m.toC];
        if (victim) candidates.push({ fromR: r, fromC: c, move: m, puppet: true, score: 3 + PIECE_VAL[victim.type] / 100 * 1.2 });
      }
    }
  }
  if (!candidates.length) { stopAuto(); return; }
  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.slice(0, Math.min(3, candidates.length));
  const choice = top[Math.floor(Math.random() * top.length)];
  if (choice.puppet) applyPuppet(choice.fromR, choice.fromC, choice.move);
  else applyMove(choice.fromR, choice.fromC, choice.move);
}

function scheduleNextTurn() {
  if (gameOver) return;
  const modeEl = document.getElementById('sideMode');
  const speedEl = document.getElementById('battleSpeed');
  const mode = modeEl ? modeEl.value : 'vs_ai';
  const speed = speedEl ? parseInt(speedEl.value, 10) : 350;
  if (autoRunning) {
    clearTimeout(autoTimer);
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

function updatePuppetButton() {
  const btn = document.getElementById('puppetBtn');
  if (!btn) return;
  const modeEl = document.getElementById('sideMode');
  const mode = modeEl ? modeEl.value : 'vs_ai';
  const humanTurn = !gameOver && !autoRunning && (mode !== 'vs_ai' || turn === 'w');
  if (!humanTurn || !hasPara(turn, 'worm')) { btn.hidden = true; return; }
  btn.hidden = false;
  if (puppetReady(turn)) {
    btn.disabled = false;
    btn.classList.add('ready');
    btn.textContent = puppetMode ? '✖ Cancel Puppet' : '🪱 Puppet an Enemy (READY)';
  } else {
    btn.disabled = true;
    btn.classList.remove('ready');
    const left = Math.max(1, 2 - puppetCharge[turn]);
    btn.textContent = `🪱 Puppet ready in ${left} turn${left === 1 ? '' : 's'}`;
  }
}

function render() {
  const boardEl = document.getElementById('board');
  if (!boardEl) return;
  const frag = document.createDocumentFragment();
  const ranks = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const cols = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7];
  const wArmy = armyKeyOf('w');
  const bArmy = armyKeyOf('b');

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
    const p = board[r][c];
    if (puppetMode && puppetMode.stage === 'pick' && p && p.color !== turn && p.type !== 'k') sq.classList.add('puppet-target');
    if ((!flipped && c === 0) || (flipped && c === 7)) {
      const rk = document.createElement('span'); rk.className = 'coord-rank'; rk.textContent = 8 - r; sq.appendChild(rk);
    }
    if ((!flipped && r === 7) || (flipped && r === 0)) {
      const fl = document.createElement('span'); fl.className = 'coord-file'; fl.textContent = 'abcdefgh'[c]; sq.appendChild(fl);
    }
    if (p) {
      const extra = { para: p.para || null, size: p.size || 0, infected: p.infected ? p.infected.turns : 0, hatch: p.hatch || 0 };
      const pieceHtml = (typeof renderPieceSVG === 'function')
        ? renderPieceSVG(p.type, p.color, p.color === 'w' ? wArmy : bArmy, extra)
        : fallbackPieceBadge(p.type, p.color);
      sq.insertAdjacentHTML('beforeend', pieceHtml);
    }
    sq.onclick = () => onSquareClick(r, c);
    frag.appendChild(sq);
  }
  boardEl.replaceChildren(frag);
  updatePuppetButton();
}

function cancelPuppet(msg) {
  puppetMode = null; selected = null; legalMoves = [];
  setStatus(msg || 'Puppet cancelled.');
}

function handlePuppetClick(r, c) {
  const enemy = turn === 'w' ? 'b' : 'w';
  if (puppetMode.stage === 'dest') {
    const chosen = legalMoves.find(mv => mv.toR === r && mv.toC === c);
    if (chosen) { applyPuppet(puppetMode.r, puppetMode.c, chosen); return; }
  }
  const p = board[r][c];
  if (p && p.color === enemy && p.type !== 'k') {
    const mv = getPuppetMoves(r, c);
    if (mv.length) {
      puppetMode = { stage: 'dest', r, c };
      selected = { r, c };
      legalMoves = mv;
      setStatus(`🪱 Controlling ${sideName(enemy)} ${pieceName(p)}. Choose where it must go.`);
    } else {
      setStatus('That piece has no legal moves to force. Pick another.');
    }
  } else {
    cancelPuppet();
  }
  render();
}

function onSquareClick(r, c) {
  if (gameOver || autoRunning) return;
  const modeEl = document.getElementById('sideMode');
  if (turn === 'b' && modeEl && modeEl.value === 'vs_ai') return;
  if (puppetMode) { handlePuppetClick(r, c); return; }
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
  const w = ARMIES[armyKeyOf('w')];
  const b = ARMIES[armyKeyOf('b')];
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
  if (wSel) wSel.value = 'Quarantine Breach';
  if (bSel) bSel.value = 'Classic';

  // Parasites are assigned at match start, so changing an army starts a fresh match
  const onArmyChange = () => { resetGame(); refreshArmyCards(); };
  if (wSel) wSel.onchange = onArmyChange;
  if (bSel) bSel.onchange = onArmyChange;
  const resetBtn = document.getElementById('reset');
  if (resetBtn) resetBtn.onclick = resetGame;
  const flipBtn = document.getElementById('flip');
  if (flipBtn) flipBtn.onclick = () => { flipped = !flipped; render(); };
  const aiBtn = document.getElementById('aiMoveBtn');
  if (aiBtn) aiBtn.onclick = () => { if (!gameOver) { puppetMode = null; turn = 'b'; runBlindStandardAI(); } };
  const puppetBtn = document.getElementById('puppetBtn');
  if (puppetBtn) puppetBtn.onclick = () => {
    if (gameOver || autoRunning || !puppetReady(turn)) return;
    if (puppetMode) { cancelPuppet(); render(); return; }
    puppetMode = { stage: 'pick' }; selected = null; legalMoves = [];
    setStatus('🪱 Mind Worm engaged: tap an enemy piece to take control of it.');
    render();
  };
  const autoBtn = document.getElementById('autoBattle');
  if (autoBtn) autoBtn.onclick = () => {
    if (gameOver) resetGame();
    if (autoRunning) {
      stopAuto();
      setStatus('Auto-battle paused.');
      render();
    } else {
      puppetMode = null; selected = null; legalMoves = [];
      autoRunning = true;
      autoBtn.textContent = '⏸ Auto-Battle: ON';
      autoBtn.classList.add('active');
      setStatus('Auto-battle running...');
      render();
      scheduleNextTurn();
    }
  };
  const sideModeEl = document.getElementById('sideMode');
  if (sideModeEl) sideModeEl.onchange = () => {
    if (sideModeEl.value === 'auto' && !autoRunning && !gameOver) {
      puppetMode = null; selected = null; legalMoves = [];
      autoRunning = true;
      if (autoBtn) {
        autoBtn.textContent = '⏸ Auto-Battle: ON';
        autoBtn.classList.add('active');
      }
      render();
      scheduleNextTurn();
    } else {
      render();
    }
  };
  const undoBtn = document.getElementById('undo');
  if (undoBtn) undoBtn.onclick = () => {
    stopAuto();
    if (!history.length) return;
    const prev = JSON.parse(history.pop());
    board = prev.board; turn = prev.turn; lastMove = prev.lastMove;
    moveLog = prev.moveLog; specialCount = prev.specialCount;
    puppetCharge = prev.puppetCharge || { w: 0, b: 0 };
    conversions = prev.conversions || 0;
    puppetMode = null; selected = null; legalMoves = []; gameOver = false;
    refreshLog();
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
