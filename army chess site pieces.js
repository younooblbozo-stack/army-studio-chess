const PIECE_SHAPES = {
  p: `<path d="M22.5 9.5a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z"/><path d="M18.2 17.5h8.6l1.4 3.2H16.8l1.4-3.2z"/><path d="M17.5 21.5h10l1.8 9.5H15.7l1.8-9.5z"/><path d="M12.5 32h20l2.5 5.5h-25L12.5 32z"/><rect x="10" y="37.5" width="25" height="3" rx="1"/>`,
  r: `<path d="M11 9h4v3.5h3V9h4v3.5h3V9h4v3.5h3V9h1v6.5l-3 2.5v13l3 2.5V37H11v-3.5l3-2.5V18l-3-2.5V9z"/><rect x="9.5" y="37" width="26" height="3.5" rx="1"/><line x1="15" y1="18" x2="30" y2="18"/><line x1="15" y1="31" x2="30" y2="31"/>`,
  n: `<path d="M14 37.5c0-6 2.2-10.5 6.8-14.2-2.8-1-4.8-3.4-4.8-6.6 0-3.8 2.9-6.8 6.8-7.7l1.4-2.5 2.4 2.7c4.4 1.2 7.4 5.2 7.4 10.6 0 6.5-2.2 11.7-3.5 17.7H14z"/><circle cx="19.5" cy="14.2" r="1.4" fill="currentColor" stroke="none"/><rect x="11.5" y="37.5" width="22" height="3" rx="1"/>`,
  b: `<circle cx="22.5" cy="7.5" r="2.2"/><path d="M22.5 10.5c-5.5 3.8-7.5 9.5-5.2 15.5l-2.3 5h15l-2.3-5c2.3-6 .3-11.7-5.2-15.5z"/><path d="M16.5 16.5l11 5.5M22.5 13.5v10" fill="none"/><path d="M12.5 32.5h20l2.5 4.5h-25l2.5-4.5z"/><rect x="10" y="37" width="25" height="3.5" rx="1"/>`,
  q: `<circle cx="9.5" cy="12" r="2"/><circle cx="16" cy="9.5" r="2"/><circle cx="22.5" cy="8.2" r="2.3"/><circle cx="29" cy="9.5" r="2"/><circle cx="35.5" cy="12" r="2"/><path d="M10.5 14l4.5 11.5 2-13.5 5.5 12.5 5.5-12.5 2 13.5L34.5 14l-1.5 18.5H12L10.5 14z"/><path d="M12 32.5h21l2.5 4.5h-26l2.5-4.5z"/><rect x="9.5" y="37" width="26" height="3.5" rx="1"/>`,
  k: `<path d="M22.5 5.5v6.5M19.5 8.5h6" stroke-width="2.4"/><path d="M16.5 14c0-1.7 2.7-2.5 6-2.5s6 .8 6 2.5c0 1.4-1.5 2.4-3.2 2.8l3.7 15.7H16l3.7-15.7C18 16.4 16.5 15.4 16.5 14z"/><path d="M12 32.5h21l2.5 4.5h-26l2.5-4.5z"/><rect x="9.5" y="37" width="26" height="3.5" rx="1"/>`
};

PIECE_SHAPES.egg = `<path d="M22.5 8c6 0 10 8.5 10 16.5 0 6-4.5 10.5-10 10.5s-10-4.5-10-10.5C12.5 16.5 16.5 8 22.5 8z"/><circle cx="18.5" cy="22" r="1.6" fill="currentColor" stroke="none"/><circle cx="25.5" cy="27" r="1.3" fill="currentColor" stroke="none"/><circle cx="23" cy="16.5" r="1.1" fill="currentColor" stroke="none"/><rect x="11" y="37" width="23" height="3" rx="1"/>`;

const PARA_INFO = {
  larva:    { label: 'Larva',       icon: '🐛' },
  worm:     { label: 'Mind Worm',   icon: '🪱' },
  splitter: { label: 'Splitter',    icon: '🫧' },
  blob:     { label: 'Blob',        icon: '🟢' },
  mother:   { label: 'Hive Mother', icon: '👑' },
  egg:      { label: 'Egg',         icon: '🥚' }
};

const SVG_CACHE = new Map();

function armyEmblemSVG(armyKey, color) {
  const accent = color === 'w' ? '#b45309' : '#fbbf24';
  switch (armyKey) {
    case 'Stone Age': return `<circle cx="22.5" cy="27.5" r="3.4" fill="none" stroke="${accent}" stroke-width="1.6"/>`;
    case 'Medieval': return `<path d="M22.5 24l3 3-3 3.5-3-3.5z" fill="${accent}" stroke="none"/>`;
    case 'Future': return `<rect x="19.5" y="25" width="6" height="4.5" rx="1" fill="none" stroke="${accent}" stroke-width="1.6"/>`;
    case 'Undead': return `<circle cx="20.8" cy="27" r="1.1" fill="${accent}" stroke="none"/><circle cx="24.2" cy="27" r="1.1" fill="${accent}" stroke="none"/>`;
    case 'Alien': return `<ellipse cx="22.5" cy="27.2" rx="3.8" ry="1.8" fill="none" stroke="${accent}" stroke-width="1.5"/>`;
    case 'Fantasy': return `<polygon points="22.5,24 23.6,26.3 26,26.6 24.2,28.3 24.7,30.7 22.5,29.5 20.3,30.7 20.8,28.3 19,26.6 21.4,26.3" fill="${accent}" stroke="none"/>`;
    case 'Larvae': case 'Mind Worm': case 'Splitter': case 'Hive Mother': case 'Quarantine Breach':
      return `<ellipse cx="22.5" cy="27.2" rx="3.6" ry="2.2" fill="none" stroke="${accent}" stroke-width="1.4"/><circle cx="22.5" cy="27.2" r="1" fill="${accent}" stroke="none"/>`;
    default: return '';
  }
}

function renderPieceSVG(type, color, armyKey, extra) {
  const ex = extra || {};
  const cacheKey = `${type}:${color}:${armyKey}:${ex.para || ''}:${ex.size || 0}:${ex.infected || 0}:${ex.hatch || 0}`;
  if (SVG_CACHE.has(cacheKey)) return SVG_CACHE.get(cacheKey);
  const army = (typeof ARMIES !== 'undefined' && ARMIES[armyKey]) ? ARMIES[armyKey] : {
    wFill: '#f9f5ec', wStroke: '#222222', bFill: '#2b2623', bStroke: '#eab308'
  };
  const fill = color === 'w' ? army.wFill : army.bFill;
  const stroke = color === 'w' ? army.wStroke : army.bStroke;
  const shape = ex.para === 'egg' ? PIECE_SHAPES.egg : PIECE_SHAPES[type];
  const scale = ex.para === 'blob' ? (ex.size >= 2 ? 0.8 : 0.62) : 1;
  const classes = ['piece-wrap'];
  if (ex.para) classes.push(`para-${ex.para}`);
  if (ex.infected) classes.push('infected');
  let overlay = '';
  if (ex.para && PARA_INFO[ex.para] && ex.para !== 'egg') overlay += `<span class="para-badge" title="${PARA_INFO[ex.para].label}">${PARA_INFO[ex.para].icon}</span>`;
  if ((ex.para === 'splitter' || ex.para === 'blob') && ex.size) overlay += `<span class="size-badge">${ex.size}</span>`;
  if (ex.para === 'egg' && ex.hatch) overlay += `<span class="egg-badge">⏳${ex.hatch}</span>`;
  if (ex.infected) overlay += `<span class="infect-badge" title="Converts in ${ex.infected} turn(s)">☣${ex.infected}</span>`;
  const html = `<div class="${classes.join(' ')}"><svg class="piece-svg" viewBox="0 0 45 45" style="color:${stroke};${scale !== 1 ? `transform:scale(${scale});transform-origin:50% 90%;` : ''}"><g fill="${fill}" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${shape}</g>${armyEmblemSVG(armyKey, color)}</svg>${overlay}</div>`;
  SVG_CACHE.set(cacheKey, html);
  return html;
}
