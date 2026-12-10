// Briques des visuels du README, calées sur la DA de codealuxz.fr.
import fs from 'node:fs';

const FONTS_DIR = new URL('./fonts/', import.meta.url);

export const C = {
  bg: '#f0f0ec',
  bg2: '#e4e5df',
  ink: '#0b0b0c',
  ink2: '#1c1d20',
  ink3: '#2a2b2f',
  muted: '#6b6e73',
  mutedDark: '#8a8d93',
  accent: '#c6ff3a',
  line: 'rgba(11,11,12,0.12)',
  lineDark: 'rgba(240,240,236,0.14)',
};

export const EASE = 'cubic-bezier(0.22,1,0.36,1)';
export const R = 20;

const metrics = JSON.parse(fs.readFileSync(new URL('metrics.json', FONTS_DIR), 'utf8'));
const FONT_FILES = {
  sans400: 'Geist-Regular',
  sans500: 'Geist-Medium',
  mono400: 'GeistMono-Regular',
  mono500: 'GeistMono-Medium',
};
const fontData = Object.fromEntries(
  Object.entries(FONT_FILES).map(([k, f]) => [k, fs.readFileSync(new URL(`${f}.woff2`, FONTS_DIR)).toString('base64')]),
);

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Les polices sont des sous-ensembles : un caractère absent tomberait sur la police de secours.
export function measure(str, font = 'sans400', size = 16, tracking = 0) {
  const m = metrics[FONT_FILES[font]];
  let w = 0;
  for (const ch of str) {
    if (m.adv[ch] === undefined) throw new Error(`Glyphe absent de ${FONT_FILES[font]} : « ${ch} » dans « ${str} »`);
    w += m.adv[ch] / m.upm * size;
  }
  return w + tracking * size * Math.max(0, [...str].length - 1);
}

export function wrap(str, font, size, maxW) {
  const lines = [];
  let cur = '';
  for (const word of str.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(next, font, size) > maxW) { lines.push(cur); cur = word; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

const FAMILY = { sans400: ['G', 400], sans500: ['G', 500], mono400: ['M', 400], mono500: ['M', 500] };
const CLASS_FONT = { s4: 'sans400', s5: 'sans500', m4: 'mono400', m5: 'mono500' };

const fontCss = used => [...used].map(k => `@font-face{font-family:'${FAMILY[k][0]}';font-weight:${FAMILY[k][1]};src:url(data:font/woff2;base64,${fontData[k]}) format('woff2')}`).join('');

const BASE_CSS = `
.s4{font-family:'G',Helvetica,Arial,sans-serif;font-weight:400}
.s5{font-family:'G',Helvetica,Arial,sans-serif;font-weight:500}
.m4{font-family:'M',ui-monospace,monospace;font-weight:400}
.m5{font-family:'M',ui-monospace,monospace;font-weight:500}
.fb{transform-box:fill-box}
.ic{fill:none;stroke-linecap:round;stroke-linejoin:round}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
@keyframes fade{from{opacity:0}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes wipe{from{transform:scaleX(0)}}
@keyframes vis{0%,100%{opacity:1}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.sc{display:none}}
`;

// Seules les faces réellement utilisées sont embarquées.
export function svg(w, h, body, { css = '', title = '' } = {}) {
  const used = new Set([...body.matchAll(/class="(s4|s5|m4|m5)\b/g)].map(m => CLASS_FONT[m[1]]));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>
${title ? `<title>${esc(title)}</title>` : ''}<defs><style>${fontCss(used)}${BASE_CSS}${css}</style></defs>
${body}
</svg>
`;
}

export const anim = (name, dur, delay = 0, extra = 'both') =>
  `animation:${name} ${dur}s ${EASE} ${delay.toFixed(3)}s ${extra}`;

export function text(str, { x = 0, y = 0, cls = 's4', size = 16, fill = C.ink, tracking = 0, anchor = 'start', style = '', extra = '' } = {}) {
  measure(str, CLASS_FONT[cls.split(' ')[0]], size);
  const ls = tracking ? ` letter-spacing="${(tracking * size).toFixed(2)}"` : '';
  const an = anchor !== 'start' ? ` text-anchor="${anchor}"` : '';
  const st = style ? ` style="${style}"` : '';
  return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}"${ls}${an}${st}${extra}>${esc(str)}</text>`;
}

// Titre découpé mot par mot, apparition en stagger comme le SplitText du site.
export function splitTitle(lines, { x, y, size, lh, cls = 's5', fill = C.ink, delay = 0, step = 0.06, highlight = null, hlFill = C.accent, hlText = C.ink, anchor = 'start' }) {
  const font = CLASS_FONT[cls];
  const tracking = -0.035;
  const space = measure(' ', font, size) * 0.82;
  const wordW = w => measure(w, font, size, tracking);
  let marks = '';
  let words = '';
  let i = 0;
  lines.forEach((line, li) => {
    const ws = line.split(' ');
    const lineW = ws.reduce((a, w) => a + wordW(w), 0) + space * (ws.length - 1);
    let cx = anchor === 'middle' ? x - lineW / 2 : x;
    const ly = y + li * lh;
    let hl = null;
    const flush = () => {
      if (!hl) return;
      marks += `<rect x="${(hl.x - 8).toFixed(1)}" y="${(ly - size * 0.8).toFixed(1)}" width="${(hl.end - hl.x + 16).toFixed(1)}" height="${(size * 1.02).toFixed(1)}" rx="${(size * 0.14).toFixed(1)}" fill="${hlFill}" class="fb" style="transform-origin:left;animation:wipe .8s ${EASE} ${(hl.d + 0.3).toFixed(3)}s both"/>`;
      hl = null;
    };
    for (const word of ws) {
      const w = wordW(word);
      const d = delay + i * step;
      const isHl = highlight && highlight.has(word.replace(/[.,!?:]/g, ''));
      if (isHl) { if (!hl) hl = { x: cx, d }; hl.end = cx + w; } else flush();
      words += `<text x="${cx.toFixed(1)}" y="${ly}" class="${cls}" font-size="${size}" fill="${isHl ? hlText : fill}" letter-spacing="${(tracking * size).toFixed(2)}" style="animation:rise .9s ${EASE} ${d.toFixed(3)}s both">${esc(word)}</text>`;
      cx += w + space;
      i++;
    }
    flush();
  });
  return { svg: marks + words, end: delay + i * step };
}

const SCRAMBLE = '#%&@$*+=<>/\\|_-01';
function scrambled(str, seed) {
  let s = seed * 9301 + 49297;
  return [...str].map(ch => {
    if (ch === ' ') return ' ';
    s = (s * 9301 + 49297) % 233280;
    return SCRAMBLE[Math.floor(s / 233280 * SCRAMBLE.length)];
  }).join('');
}

// Label en Geist Mono majuscules, avec un bref brouillage avant le texte final.
export function monoLabel(str, { x, y, size = 11, fill = C.ink, delay = 0, anchor = 'start', cls = 'm5', tracking = 0.08 } = {}) {
  const up = str.toUpperCase();
  const frames = 4;
  const fd = 0.07;
  let out = '';
  for (let f = 0; f < frames; f++) {
    out += text(scrambled(up, f + up.length), { x, y, size, cls: `${cls} sc`, fill, anchor, tracking, extra: ' opacity="0"', style: `animation:vis ${fd}s steps(1) ${(delay + f * fd).toFixed(3)}s 1` });
  }
  out += text(up, { x, y, size, cls, fill, anchor, tracking, style: `animation:fade .01s linear ${(delay + frames * fd).toFixed(3)}s backwards` });
  return out;
}

export function pill(label, { x, y, h = 28, size = 10.5, fill = 'none', stroke = C.line, color = C.ink, delay = 0 } = {}) {
  const up = label.toUpperCase();
  const w = measure(up, 'mono500', size, 0.06) + 24;
  const g = `<g class="fb" style="${anim('rise', 0.7, delay)}"><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}"/>${text(up, { x: (x + w / 2).toFixed(1), y: y + h / 2 + size * 0.36, size, cls: 'm5', fill: color, anchor: 'middle', tracking: 0.06 })}</g>`;
  return { svg: g, w };
}

// Touche de clavier : un bloc plein, une ombre portée nette en dessous (pas de flou).
export function keycap(label, { x, y, h = 44, size = 15, fill = '#fff', ink = C.ink, under = C.bg2, minW = 44, delay = 0, press = false }) {
  const w = Math.max(minW, measure(label, 'mono500', size) + 28);
  const pressAnim = press ? `;animation:${'keyp'} 2.4s ${EASE} ${(delay + 1).toFixed(2)}s infinite` : '';
  return {
    w,
    svg: `<g class="fb" style="${anim('rise', 0.7, delay)}"><rect x="${x}" y="${y + 4}" width="${w.toFixed(1)}" height="${h}" rx="10" fill="${under}"/><g class="fb" style="transform-origin:center${pressAnim}"><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="10" fill="${fill}"/>${text(label, { x: (x + w / 2).toFixed(1), y: y + h / 2 + size * 0.36, size, cls: 'm5', fill: ink, anchor: 'middle' })}</g></g>`,
  };
}

// Pictos au trait, dessinés pour ces visuels (grille 24).
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  app: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/><path d="M6.5 6.5h.01M9 6.5h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2z"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M8 14h8"/>',
  tray: '<rect x="3" y="14" width="18" height="6" rx="2"/><path d="M12 3v8M8.5 7.5L12 11l3.5-3.5"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
};

export function icon(name, { x, y, size = 24, color = C.ink, width = 2 }) {
  if (!ICONS[name]) throw new Error(`Icône inconnue : ${name}`);
  return `<g class="ic" transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})" stroke="${color}" stroke-width="${width}">${ICONS[name]}</g>`;
}

// Marque de RayCast pour ces visuels : un disque citron et une loupe.
export const mark = (x, y, size, { disc = C.accent, ink = C.ink } = {}) =>
  `<g transform="translate(${x} ${y})"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${disc}"/>${icon('search', { x: size * 0.24, y: size * 0.24, size: size * 0.52, color: ink, width: 2.4 })}</g>`;
