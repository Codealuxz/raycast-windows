// Briques des visuels du README, calées sur la DA de l'app (MainWindow.xaml, App.xaml, thèmes de MainWindow.xaml.cs, logo.ico).
import fs from 'node:fs';

const FONTS_DIR = new URL('./fonts/', import.meta.url);

export const C = {
  // Thème sombre (ApplyTheme) et App.xaml
  night: '#1e1e1e',
  surface: '#222222',
  border: '#3c3c3c',
  hover: '#323232',
  select: '#505050',
  subDark: '#b4b4b4',
  fgDark: '#f0f0f0',
  // Thème clair (MainWindow.xaml, App.xaml)
  white: '#ffffff',
  paper: '#f5f5f5',
  line: '#e0e0e0',
  ink: '#000000',
  text: '#333333',
  sub: '#666666',
  selectBlue: '#e3f2fd',
  // Focus de la barre (MainWindow.xaml)
  focus: '#ee8c8c',
  glow: '#f8bfbf',
  focusBg: '#fff5f5',
  placeholder: '#ce9797',
  // Teintes de logo.ico, en aplat
  green: '#74de53',
  blue: '#2064e4',
};

export const EASE = 'cubic-bezier(0.22,1,0.36,1)';
export const R = 25;
export const R2 = 15;

// Segoe UI n'est pas libre : Open Sans, du même dessinateur, en sous-ensemble.
const metrics = JSON.parse(fs.readFileSync(new URL('metrics.json', FONTS_DIR), 'utf8'));
const FONT_FILES = { sans400: 'OpenSans-Regular', sans600: 'OpenSans-SemiBold' };
const fontData = Object.fromEntries(
  Object.entries(FONT_FILES).map(([k, f]) => [k, fs.readFileSync(new URL(`${f}.woff`, FONTS_DIR)).toString('base64')]),
);

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

const FAMILY = { sans400: 400, sans600: 600 };
const CLASS_FONT = { s4: 'sans400', s6: 'sans600' };

const fontCss = used => [...used].map(k => `@font-face{font-family:'O';font-weight:${FAMILY[k]};src:url(data:font/woff;base64,${fontData[k]}) format('woff')}`).join('');

const BASE_CSS = `
.s4{font-family:'O','Segoe UI',Arial,sans-serif;font-weight:400}
.s6{font-family:'O','Segoe UI',Arial,sans-serif;font-weight:600}
.fb{transform-box:fill-box}
.ic{fill:none;stroke-linecap:round;stroke-linejoin:round}
@keyframes rise{from{opacity:0;transform:translateY(16px)}}
@keyframes fade{from{opacity:0}}
@keyframes pop{from{opacity:0;transform:scale(.5)}}
@keyframes wipe{from{transform:scaleX(0)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

export function svg(w, h, body, { css = '', title = '' } = {}) {
  const used = new Set([...body.matchAll(/class="(s4|s6)\b/g)].map(m => CLASS_FONT[m[1]]));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>
${title ? `<title>${esc(title)}</title>` : ''}<defs><style>${fontCss(used)}${BASE_CSS}${css}</style></defs>
${body}
</svg>
`;
}

export const anim = (name, dur, delay = 0, extra = 'both') =>
  `animation:${name} ${dur}s ${EASE} ${delay.toFixed(3)}s ${extra}`;

export function text(str, { x = 0, y = 0, cls = 's4', size = 16, fill = C.ink, tracking = 0, anchor = 'start', style = '', extra = '' } = {}) {
  measure(str, CLASS_FONT[cls], size);
  const ls = tracking ? ` letter-spacing="${(tracking * size).toFixed(2)}"` : '';
  const an = anchor !== 'start' ? ` text-anchor="${anchor}"` : '';
  const st = style ? ` style="${style}"` : '';
  return `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}"${ls}${an}${st}${extra}>${esc(str)}</text>`;
}

// Titre mot par mot. Le mot mis en avant prend le style de la barre au focus : fond #fff5f5, bord #ee8c8c, rayon plein.
export function splitTitle(lines, { x, y, size, lh, cls = 's6', fill = C.ink, delay = 0, step = 0.06, highlight = null, anchor = 'start' }) {
  const font = CLASS_FONT[cls];
  const tracking = -0.02;
  const space = measure(' ', font, size);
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
    const lineX = cx;
    const flush = () => {
      if (!hl) return;
      const hh = size * 1.18;
      marks += `<rect x="${(hl.x - size * 0.32).toFixed(1)}" y="${(ly - size * 0.9).toFixed(1)}" width="${(hl.end - hl.x + size * 0.64).toFixed(1)}" height="${hh.toFixed(1)}" rx="${(hh / 2).toFixed(1)}" fill="${C.focusBg}" stroke="${C.focus}" stroke-width="2" class="fb" style="transform-origin:left;animation:wipe .8s ${EASE} ${(hl.d + 0.3).toFixed(3)}s both"/>`;
      hl = null;
    };
    for (const word of ws) {
      const w = wordW(word);
      const d = delay + i * step;
      const isHl = highlight && highlight.has(word.replace(/[.,!?:]/g, ''));
      // Le cadre déborde du mot : on lui laisse de la place de chaque côté.
      if (isHl && !hl && cx > lineX) cx += size * 0.34;
      if (!isHl && hl) { flush(); cx += size * 0.34; }
      if (isHl) { if (!hl) hl = { x: cx, d }; hl.end = cx + w; }
      words += `<text x="${cx.toFixed(1)}" y="${ly}" class="${cls}" font-size="${size}" fill="${isHl ? C.ink : fill}" letter-spacing="${(tracking * size).toFixed(2)}" style="animation:rise .9s ${EASE} ${d.toFixed(3)}s both">${esc(word)}</text>`;
      cx += w + space;
      i++;
    }
    flush();
  });
  return { svg: marks + words, end: delay + i * step };
}

// Petit label en majuscules espacées, dans la police de l'app.
export function label(str, { x, y, size = 11, fill = C.sub, delay = 0, anchor = 'start', tracking = 0.1 } = {}) {
  return text(str.toUpperCase(), { x, y, size, cls: 's6', fill, anchor, tracking, style: anim('fade', 0.6, delay) });
}

export function pill(str, { x, y, h = 30, size = 13, fill = 'none', stroke = C.line, color = C.text, delay = 0 } = {}) {
  const w = measure(str, 'sans600', size) + 28;
  const g = `<g class="fb" style="${anim('rise', 0.7, delay)}"><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}"/>${text(str, { x: (x + w / 2).toFixed(1), y: y + h / 2 + size * 0.36, size, cls: 's6', fill: color, anchor: 'middle' })}</g>`;
  return { svg: g, w };
}

// Touche de clavier : bloc plein et ombre nette en dessous. glyph remplace le texte par un picto (flèches).
export function keycap(str, { x, y, h = 44, size = 15, fill = C.white, ink = C.text, under = C.line, minW = 44, delay = 0, press = false, glyph = null }) {
  const w = Math.max(minW, glyph ? h : measure(str, 'sans600', size) + 28);
  const pressAnim = press ? `;animation:keyp 2.4s ${EASE} ${(delay + 1).toFixed(2)}s infinite` : '';
  const inner = glyph
    ? icon(glyph, { x: x + w / 2 - size * 0.6, y: y + h / 2 - size * 0.6, size: size * 1.2, color: ink, width: 2 })
    : text(str, { x: (x + w / 2).toFixed(1), y: y + h / 2 + size * 0.36, size, cls: 's6', fill: ink, anchor: 'middle' });
  return {
    w,
    svg: `<g class="fb" style="${anim('rise', 0.7, delay)}"><rect x="${x}" y="${y + 4}" width="${w.toFixed(1)}" height="${h}" rx="8" fill="${under}"/><g class="fb" style="transform-origin:center${pressAnim}"><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="8" fill="${fill}"/>${inner}</g></g>`,
  };
}

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  app: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/><path d="M6.5 6.5h.01M9 6.5h.01"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2z"/>',
  keyboard: '<rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M8 14h8"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
};

export function icon(name, { x, y, size = 24, color = C.ink, width = 2 }) {
  if (!ICONS[name]) throw new Error(`Icône inconnue : ${name}`);
  return `<g class="ic" transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})" stroke="${color}" stroke-width="${width}">${ICONS[name]}</g>`;
}

// Le logo (une sphère en dégradé vert vers bleu) réduit à ses deux teintes en aplat, coupées en diagonale.
export const mark = (x, y, size) => {
  const r = size / 2, cx = x + r, cy = y + r, k = r * Math.SQRT1_2;
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.green}"/><path d="M${(cx - k).toFixed(2)} ${(cy - k).toFixed(2)}A${r} ${r} 0 0 0 ${(cx + k).toFixed(2)} ${(cy + k).toFixed(2)}Z" fill="${C.blue}"/></g>`;
};
