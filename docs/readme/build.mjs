// Génère les visuels du README : node docs/readme/build.mjs
import fs from 'node:fs';
import { C, EASE, R, svg, text, splitTitle, monoLabel, pill, keycap, icon, mark, measure, wrap, anim } from './lib.mjs';

const OUT = new URL('./', import.meta.url);
const W = 1000;
const TILE = 320;

const THEMES = {
  dark: { bg: C.ink, fg: '#fff', muted: C.mutedDark, line: C.lineDark, stroke: 'none', soft: C.ink2, key: C.bg, keyUnder: C.ink3 },
  light: { bg: C.bg, fg: C.ink, muted: C.muted, line: C.line, stroke: C.line, soft: '#fff', key: '#fff', keyUnder: C.bg2 },
  lime: { bg: C.accent, fg: C.ink, muted: '#3e4f10', line: 'rgba(11,11,12,0.18)', stroke: 'none', soft: 'rgba(11,11,12,0.08)', key: C.ink, keyUnder: '#3e4f10' },
};

const write = (name, content) => {
  fs.writeFileSync(new URL(name, OUT), content);
  console.log(`${name.padEnd(24)} ${(content.length / 1024).toFixed(1)} Ko`);
};

const frame = (w, h, t) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${R}" fill="${t.bg}" stroke="${t.stroke}"/>`;

const KEY_CSS = `@keyframes keyp{0%,8%,100%{transform:translateY(0)}3%{transform:translateY(4px)}}`;

// ---------- Bannière ----------

function hero() {
  const h = 480, t = THEMES.dark;
  const head = splitTitle(['Tout lancer', 'depuis une', 'seule barre.'], { x: 48, y: 186, size: 60, lh: 64, fill: '#fff', delay: 0.25, highlight: new Set(['barre']) });
  const sub = wrap("Applications, recherche web et IA, au bout d'un raccourci clavier.", 'sans400', 18, 440);
  const subSvg = sub.map((l, i) => text(l, { x: 48, y: 378 + i * 27, size: 18, fill: C.mutedDark, style: anim('rise', 0.8, head.end + i * 0.06) })).join('');

  const ky = 168;
  const ctrl = keycap('Ctrl', { x: 560, y: ky, h: 84, size: 24, minW: 128, fill: C.bg, under: C.ink3, delay: 0.5, press: true });
  const plusX = 560 + ctrl.w + 26;
  const space = keycap('Espace', { x: plusX + 40, y: ky, h: 84, size: 24, minW: 0, fill: C.accent, under: '#3e4f10', delay: 0.62, press: true });
  const keys = `${ctrl.svg}${text('+', { x: plusX + 7, y: ky + 54, size: 30, cls: 'm5', fill: C.mutedDark, style: anim('fade', 0.6, 0.6) })}${space.svg}`;

  const dest = [['app', 'Applications'], ['globe', 'Web'], ['spark', 'IA']];
  let dx = 560;
  const chips = dest.map(([ic, label], i) => {
    const w = measure(label.toUpperCase(), 'mono500', 12, 0.06) + 58;
    const g = `<g class="fb" style="${anim('rise', 0.7, 0.9 + i * 0.08)}"><rect x="${dx}" y="300" width="${w.toFixed(1)}" height="44" rx="22" fill="none" stroke="${C.lineDark}"/>${icon(ic, { x: dx + 16, y: 312, size: 20, color: C.accent })}${text(label.toUpperCase(), { x: (dx + 44).toFixed(1), y: 326.5, size: 12, cls: 'm5', fill: '#fff', tracking: 0.06 })}</g>`;
    dx += w + 10;
    return g;
  }).join('');

  const body = `${frame(W, h, t)}
<g style="${anim('rise', 0.7, 0)}">${mark(48, 36, 40)}${text('RayCast', { x: 100, y: 63, size: 22, cls: 's5', fill: '#fff', tracking: -0.02 })}</g>
${monoLabel('Lanceur pour Windows · v1.1.0', { x: W - 48, y: 61, fill: C.mutedDark, anchor: 'end', delay: 0.15 })}
${head.svg}
${subSvg}
${monoLabel('Raccourci global', { x: 560, y: 146, fill: C.mutedDark, delay: 0.45 })}
${keys}
${chips}
${monoLabel('Ouvre, filtre, lance. Échap pour fermer.', { x: 560, y: 400, fill: C.mutedDark, delay: 1.2 })}`;
  write('hero.svg', svg(W, h, body, { css: KEY_CSS, title: "RayCast : tout lancer depuis une seule barre. Applications, recherche web et IA, au bout du raccourci Ctrl + Espace." }));
}

// ---------- Maquette de la barre, d'après MainWindow.xaml ----------

function mockup() {
  const h = 424, t = THEMES.light;
  const ax = 40, aw = 620;
  const app = { bg: C.ink2, fg: '#f0f0ec', line: '#34353a', sub: C.mutedDark, sel: C.ink3 };

  // Barre : CornerRadius 25, padding gauche 32, bouton réglages rond de 36 à droite.
  const by = 96, bh = 56;
  const typed = 'bloc';
  let tx = ax + 32;
  const letters = [...typed].map((ch, i) => {
    const s = text(ch, { x: tx.toFixed(1), y: by + 35, size: 17, fill: app.fg, style: `animation:fade .01s linear ${(0.9 + i * 0.16).toFixed(2)}s backwards` });
    tx += measure(ch, 'sans400', 17);
    return s;
  }).join('');
  const caretX = tx + 2;
  const bar = `<g style="${anim('rise', 0.8, 0.3)}"><rect x="${ax}" y="${by}" width="${aw}" height="${bh}" rx="25" fill="${app.bg}" stroke="${C.accent}" stroke-width="1.5"/>
${letters}<rect x="${caretX.toFixed(1)}" y="${by + 17}" width="2" height="22" fill="${C.accent}" style="animation:blink 1s steps(1) 1.6s infinite"/>
<circle cx="${ax + aw - 10 - 18}" cy="${by + bh / 2}" r="18" fill="${app.sel}"/>${icon('gear', { x: ax + aw - 10 - 18 - 10, y: by + bh / 2 - 10, size: 20, color: app.fg, width: 1.8 })}</g>`;

  // Liste : CornerRadius 25, icône 24, titre en semi-gras, description grise en 12, séparateurs.
  const ly = by + bh + 14, rowH = 64, pad = 12;
  const rows = [
    ['spark', '[IA] bloc', "Générer avec l'IA"],
    ['app', '[Application] Bloc-notes', 'notepad.exe'],
    ['globe', '[Web] bloc', 'Rechercher sur le web'],
  ];
  const lh = pad * 2 + rows.length * rowH;
  const selY = i => ly + pad + i * rowH + 3;
  const sel = `<g style="animation:selmove 6s ${EASE} 2.4s infinite"><rect x="${ax + 10}" y="${selY(0)}" width="${aw - 20}" height="${rowH - 6}" rx="14" fill="${app.sel}"/><rect x="${ax + 10}" y="${selY(0) + 16}" width="3" height="${rowH - 38}" rx="1.5" fill="${C.accent}"/></g>`;
  const items = rows.map(([ic, title, desc], i) => {
    const ry = ly + pad + i * rowH;
    const sep = i < rows.length - 1 ? `<rect x="${ax + 20}" y="${ry + rowH - 1}" width="${aw - 40}" height="1" fill="${app.line}"/>` : '';
    return `<g style="${anim('rise', 0.6, 1.5 + i * 0.08)}">${icon(ic, { x: ax + 28, y: ry + 20, size: 24, color: ic === 'spark' ? C.accent : app.fg, width: 1.8 })}${text(title, { x: ax + 72, y: ry + 28, size: 15, cls: 's5', fill: app.fg })}${text(desc, { x: ax + 72, y: ry + 47, size: 12.5, fill: app.sub })}${sep}</g>`;
  }).join('');
  const list = `<g style="${anim('fade', 0.5, 1.4)}"><rect x="${ax}" y="${ly}" width="${aw}" height="${lh}" rx="25" fill="${app.bg}" stroke="${app.line}"/>${sel}</g>${items}`;

  // Raccourcis à droite.
  const kx = 712;
  const shortcuts = [
    [['Ctrl', 'Espace'], 'Ouvrir'],
    [['↑', '↓'], 'Choisir'],
    [['Entrée'], 'Lancer'],
    [['Échap'], 'Masquer'],
  ];
  const keys = shortcuts.map(([ks, label], i) => {
    const y = 100 + i * 66;
    let x = kx;
    const caps = ks.map((k, j) => {
      const c = keycap(k, { x, y, h: 38, size: 13, minW: 38, fill: '#fff', under: C.bg2, delay: 0.5 + i * 0.08 + j * 0.03 });
      x += c.w + 6;
      return c.svg;
    }).join('');
    return `${caps}${text(label, { x: kx + 172, y: y + 24, size: 14, fill: C.ink, style: anim('rise', 0.7, 0.6 + i * 0.08) })}`;
  }).join('');

  const body = `${frame(W, h, t)}
${monoLabel("Illustration · redessinée d'après MainWindow.xaml", { x: ax, y: 58, fill: C.muted })}
${monoLabel('Au clavier', { x: kx, y: 58, fill: C.muted, delay: 0.1 })}
${bar}${list}${keys}`;
  const css = `@keyframes selmove{0%,28%{transform:translateY(0)}33%,61%{transform:translateY(${rowH}px)}66%,94%{transform:translateY(${rowH * 2}px)}100%{transform:translateY(0)}}`;
  write('mockup.svg', svg(W, h, body, { css, title: "Illustration de la barre de RayCast redessinée d'après MainWindow.xaml : la saisie « bloc » propose [IA] bloc, [Application] Bloc-notes et [Web] bloc." }));
}

// ---------- Tuiles de fonctionnalités ----------

const MINI = {
  hotkey: t => {
    const a = keycap('Ctrl', { x: 24, y: 64, h: 56, size: 17, minW: 82, fill: t.key, under: t.keyUnder, delay: 0.2, press: true });
    const b = keycap('Espace', { x: 24 + a.w + 40, y: 64, h: 56, size: 17, minW: 0, fill: C.accent, under: '#3e4f10', delay: 0.3, press: true });
    return `${monoLabel('Partout dans Windows', { x: 24, y: 42, fill: t.muted, size: 10 })}${a.svg}${text('+', { x: 24 + a.w + 13, y: 101, size: 20, cls: 'm5', fill: t.muted })}${b.svg}`;
  },

  apps: t => {
    const apps = [['Bloc-notes', 'notepad.exe'], ['Paint', 'mspaint.exe'], ['PowerShell', 'powershell.exe']];
    return apps.map(([name, exe], i) => {
      const y = 26 + i * 46;
      return `<g style="${anim('rise', 0.7, 0.2 + i * 0.08)}"><rect x="20" y="${y}" width="280" height="38" rx="12" fill="${i === 0 ? C.ink : t.soft}"/>${icon('app', { x: 32, y: y + 10, size: 18, color: i === 0 ? C.accent : C.ink, width: 1.8 })}${text(name, { x: 60, y: y + 24, size: 14, cls: 's5', fill: i === 0 ? '#fff' : C.ink })}${text(exe, { x: 288, y: y + 24, size: 10.5, cls: 'm4', fill: i === 0 ? C.mutedDark : C.muted, anchor: 'end' })}</g>`;
    }).join('');
  },

  web: t => {
    const engines = ['Google', 'Bing', 'DuckDuckGo', 'Ecosia', 'Qwant'];
    let x = 20, y = 34;
    return engines.map((e, i) => {
      const w = measure(e.toUpperCase(), 'mono500', 11, 0.06) + 26;
      if (x + w > 300) { x = 20; y += 40; }
      const active = i === 4;
      const g = `<g class="fb" style="${anim('rise', 0.7, 0.2 + i * 0.06)}"><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="32" rx="16" fill="${active ? C.ink : 'none'}" stroke="${active ? C.ink : t.line}"/>${text(e.toUpperCase(), { x: (x + w / 2).toFixed(1), y: y + 20, size: 11, cls: 'm5', fill: active ? C.accent : C.ink, anchor: 'middle', tracking: 0.06 })}</g>`;
      x += w + 8;
      return g;
    }).join('') + `<g style="${anim('fade', 0.6, 0.7)}">${icon('globe', { x: 20, y: 124, size: 18, color: C.ink, width: 1.8 })}${text('qwant.com/?q=bloc', { x: 46, y: 138, size: 12, cls: 'm4', fill: t.muted })}</g>`;
  },

  ai: t => {
    const lines = [[0, 140, 8, C.ink], [1, 230, 6, t.muted], [2, 196, 6, t.muted], [3, 120, 6, t.muted]];
    const bars = lines.map(([i, w, hh, c]) => {
      const y = 70 + i * 18 + (i > 0 ? 6 : 0);
      const bullet = i >= 2 ? `<circle cx="40" cy="${y + hh / 2}" r="2.5" fill="${C.ink}"/>` : '';
      const x = i >= 2 ? 50 : 34;
      return `${bullet}<rect x="${x}" y="${y}" width="${i >= 2 ? w - 16 : w}" height="${hh}" rx="${hh / 2}" fill="${c}" class="fb" style="transform-origin:left;animation:wipe .7s ${EASE} ${(0.7 + i * 0.25).toFixed(2)}s both"/>`;
    }).join('');
    const q = '[IA] bloc';
    const qw = measure(q, 'mono500', 12) + 40;
    const chip = `<g style="${anim('rise', 0.7, 0.2)}"><rect x="20" y="14" width="${qw.toFixed(1)}" height="30" rx="15" fill="${C.ink}"/>${icon('spark', { x: 30, y: 20, size: 18, color: C.accent, width: 1.8 })}${text(q, { x: 54, y: 33.5, size: 12, cls: 'm5', fill: '#fff' })}</g>`;
    return `<g style="${anim('rise', 0.7, 0.4)}"><rect x="20" y="56" width="280" height="96" rx="16" fill="#fff" stroke="${t.line}"/></g>${bars}${chip}
${monoLabel('Gemini', { x: 300, y: 34, fill: t.muted, size: 10, anchor: 'end', delay: 0.3 })}`;
  },

  order: t => {
    const kinds = [['spark', 'IA'], ['app', 'Application'], ['globe', 'Web']];
    // Chaque ligne fait le tour des trois places : une combinaison sur deux du menu des paramètres.
    return kinds.map(([ic, label], i) => {
      const y = 26 + i * 44;
      return `<g style="animation:ord${i} 7.5s ${EASE} 1.2s infinite"><g style="${anim('rise', 0.7, 0.2 + i * 0.08)}"><rect x="20" y="${y}" width="280" height="36" rx="12" fill="${i === 0 ? C.accent : t.soft}"/>${icon(ic, { x: 32, y: y + 9, size: 18, color: i === 0 ? C.ink : C.accent, width: 1.8 })}${text(label.toUpperCase(), { x: 60, y: y + 22.5, size: 11, cls: 'm5', fill: i === 0 ? C.ink : '#fff', tracking: 0.06 })}</g></g>`;
    }).join('');
  },

  tray: t => {
    const menu = ['Ouvrir', 'Paramètres', 'Quitter'];
    const mx = 132, my = 18;
    const items = menu.map((m, i) => `<g style="${anim('rise', 0.6, 0.45 + i * 0.07)}">${i === 1 ? `<rect x="${mx + 8}" y="${my + 8 + i * 28}" width="152" height="26" rx="8" fill="${C.accent}"/>` : ''}${text(m, { x: mx + 20, y: my + 26 + i * 28, size: 13.5, cls: i === 1 ? 's5' : 's4', fill: i === 1 ? C.ink : '#fff' })}</g>`).join('');
    const dots = [0, 1, 2].map(i => `<rect x="${44 + i * 30}" y="132" width="16" height="16" rx="5" fill="${C.ink3}"/>`).join('');
    return `<g style="${anim('rise', 0.7, 0.2)}"><rect x="20" y="122" width="280" height="36" rx="12" fill="${C.ink}"/>${dots}${text('14:02', { x: 286, y: 144.5, size: 11, cls: 'm5', fill: C.mutedDark, anchor: 'end' })}</g>
<g class="fb" style="transform-origin:center;${anim('pop', 0.6, 0.35)}">${mark(222, 129, 22)}</g>
<g style="${anim('rise', 0.7, 0.35)}"><rect x="${mx}" y="${my}" width="168" height="96" rx="14" fill="${C.ink}"/></g>${items}`;
  },
};

const FEATURES = [
  { slug: 'hotkey', title: 'Un raccourci, partout', sub: 'Ctrl + Espace ouvre et ferme la barre', theme: 'dark' },
  { slug: 'apps', title: 'Vos applications', sub: 'Registre, Program Files, menu Démarrer', theme: 'light' },
  { slug: 'web', title: 'Recherche web', sub: 'Cinq moteurs, celui de votre choix', theme: 'lime' },
  { slug: 'ai', title: 'Mode IA', sub: 'Réponse de Gemini, rendue en Markdown', theme: 'light' },
  { slug: 'order', title: 'Ordre au choix', sub: 'IA, applications et web, à votre goût', theme: 'dark' },
  { slug: 'tray', title: 'En arrière-plan', sub: 'Zone de notification, clair ou sombre', theme: 'lime' },
];

const FEATURE_CSS = `${KEY_CSS}
@keyframes ord0{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(44px)}70%,96%{transform:translateY(88px)}100%{transform:translateY(0)}}
@keyframes ord1{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(44px)}70%,96%{transform:translateY(-44px)}100%{transform:translateY(0)}}
@keyframes ord2{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(-88px)}70%,96%{transform:translateY(-44px)}100%{transform:translateY(0)}}`;

function feature(f) {
  const t = THEMES[f.theme], h = 280, pad = 24;
  const lines = wrap(f.title, 'sans500', 26, TILE - pad * 2);
  const head = splitTitle(lines, { x: pad, y: 222 - (lines.length - 1) * 28, size: 26, lh: 28, fill: t.fg, delay: 0.35 });
  const body = `${frame(TILE, h, t)}${MINI[f.slug](t)}${head.svg}${text(f.sub, { x: pad, y: 254, size: 14, fill: t.muted, style: anim('rise', 0.7, head.end) })}`;
  write(`feature-${f.slug}.svg`, svg(TILE, h, body, { css: FEATURE_CSS, title: `${f.title} : ${f.sub}` }));
}

// ---------- Schéma : du raccourci à l'action ----------

function flow() {
  const h = 470, t = THEMES.dark;
  const cy = 250, r = 46;
  const n1 = { x: 110, icon: 'keyboard', name: 'Raccourci', sub: 'Ctrl + Espace' };
  const n2 = { x: 330, icon: 'search', name: 'Barre', sub: 'filtre à chaque frappe' };
  const outs = [
    { y: 150, icon: 'app', name: 'Application', sub: 'lancée par Windows' },
    { y: 250, icon: 'globe', name: 'Web', sub: 'ouvert dans le navigateur' },
    { y: 350, icon: 'spark', name: 'IA', sub: 'API Gemini, réponse en Markdown' },
  ];
  const ox = 640;

  const node = (n, fill, ink, i) => `<g class="fb" style="transform-origin:center;${anim('pop', 0.7, 0.2 + i * 0.12)}"><circle cx="${n.x}" cy="${cy}" r="${r}" fill="${fill}"/>${icon(n.icon, { x: n.x - 17, y: cy - 17, size: 34, color: ink, width: 2 })}</g>
${text(n.name, { x: n.x, y: cy + r + 36, size: 20, cls: 's5', fill: '#fff', anchor: 'middle', tracking: -0.02, style: anim('rise', 0.8, 0.4 + i * 0.12) })}
${text(n.sub, { x: n.x, y: cy + r + 60, size: 14, fill: C.mutedDark, anchor: 'middle', style: anim('rise', 0.8, 0.5 + i * 0.12) })}`;

  // Liaison 1 : ligne droite. Liaisons 2 : coudes, avec un paquet qui suit le tracé en CSS pur.
  const x1 = n1.x + r + 12, x2 = n2.x - r - 12;
  let paths = `<path d="M${x1} ${cy}H${x2}" stroke="${C.ink3}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>`;
  let packets = '';
  for (let k = 0; k < 2; k++) packets += `<rect x="${x1 - 5}" y="${cy - 5}" width="10" height="10" rx="3" fill="${C.accent}" style="animation:seg 2.4s linear ${(-k * 1.2).toFixed(1)}s infinite"/>`;
  let css = `@keyframes seg{from{transform:translateX(0);opacity:0}12%{opacity:1}88%{opacity:1}to{transform:translateX(${x2 - x1}px);opacity:0}}`;

  const sx = n2.x + r + 12, mx = 500, ex = ox - 12;
  outs.forEach((o, i) => {
    const dy = o.y - cy;
    paths += `<path d="M${sx} ${cy}H${mx - 14}${dy ? `Q${mx} ${cy} ${mx} ${cy + Math.sign(dy) * 14}V${o.y - Math.sign(dy) * 14}Q${mx} ${o.y} ${mx + 14} ${o.y}` : ''}H${ex}" stroke="${C.ink3}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round" fill="none"/>`;
    const a = mx - sx, b = Math.abs(dy), c = ex - mx;
    const total = a + b + c;
    const p1 = (a / total * 100).toFixed(1), p2 = ((a + b) / total * 100).toFixed(1);
    css += `@keyframes br${i}{0%{transform:translate(0,0);opacity:0}6%{opacity:1}${p1}%{transform:translate(${a}px,0)}${p2}%{transform:translate(${a}px,${dy}px)}94%{opacity:1}100%{transform:translate(${a + c}px,${dy}px);opacity:0}}`;
    packets += `<rect x="${sx - 5}" y="${cy - 5}" width="10" height="10" rx="3" fill="${i === 2 ? C.accent : '#fff'}" style="animation:br${i} 3s linear ${(0.4 * i - 3).toFixed(1)}s infinite"/>`;
  });

  const outNodes = outs.map((o, i) => `<g style="${anim('rise', 0.7, 0.6 + i * 0.1)}"><rect x="${ox}" y="${o.y - 34}" width="${W - 48 - ox}" height="68" rx="${R}" fill="${C.ink2}"/>
<circle cx="${ox + 34}" cy="${o.y}" r="20" fill="${i === 2 ? C.accent : C.ink3}"/>${icon(o.icon, { x: ox + 24, y: o.y - 10, size: 20, color: i === 2 ? C.ink : '#fff', width: 1.8 })}
${text(o.name, { x: ox + 68, y: o.y - 3, size: 17, cls: 's5', fill: '#fff' })}${text(o.sub, { x: ox + 68, y: o.y + 18, size: 13, fill: C.mutedDark })}</g>`).join('');

  const head = splitTitle(["Du raccourci à l'action"], { x: 48, y: 98, size: 32, lh: 32, fill: '#fff', delay: 0.1 });
  const body = `${frame(W, h, t)}
${monoLabel('Comment ça marche', { x: 48, y: 54, fill: C.mutedDark })}
${head.svg}
${paths}${packets}
${node(n1, C.bg, C.ink, 0)}${node(n2, C.accent, C.ink, 1)}
${outNodes}
<g style="${anim('fade', 0.8, 1.2)}"><rect x="48" y="${h - 50}" width="${W - 96}" height="1" fill="${C.lineDark}"/></g>
${monoLabel('Au démarrage : index des applications (registre, Program Files, menu Démarrer) et cache exe_cache.json', { x: 48, y: h - 22, fill: C.mutedDark, size: 10.5, delay: 1.3 })}`;
  write('flow.svg', svg(W, h, body, { css, title: "Du raccourci à l'action : Ctrl + Espace ouvre la barre, qui filtre à chaque frappe, puis lance une application, ouvre une recherche web ou interroge l'API Gemini." }));
}

// ---------- Stack ----------

function stack() {
  const t = THEMES.light, pad = 48;
  const cols = [
    ['Application', ['C#', '.NET 7', 'WPF', 'Windows Forms']],
    ['Système', ['RegisterHotKey', 'Hook clavier', 'Registre', 'Windows Search']],
    ['Données', ['config.json', 'exe_cache.json', 'Newtonsoft.Json', 'HttpClient']],
    ['Services et outils', ['API Gemini', 'Inno Setup', 'Visual Studio', 'dotnet CLI']],
  ];
  const colW = (W - pad * 2) / cols.length;
  const h = 150 + 4 * 40 + 36;
  const head = splitTitle(['La stack'], { x: pad, y: 98, size: 32, lh: 32, delay: 0.1 });
  let k = 0;
  const grid = cols.map(([label, items], ci) => {
    const x = pad + ci * colW;
    return monoLabel(label, { x, y: 146, fill: C.muted, size: 10.5, delay: 0.2 + ci * 0.06 })
      + items.map((it, ri) => pill(it, { x, y: 164 + ri * 40, h: 30, size: 11, stroke: C.line, delay: 0.25 + (k++) * 0.03, fill: ri === 0 && ci === 0 ? C.accent : 'none' }).svg).join('');
  }).join('');
  const body = `${frame(W, h, t)}${monoLabel('Sous le capot', { x: pad, y: 54, fill: C.muted })}${head.svg}${grid}`;
  write('stack.svg', svg(W, h, body, { title: `Stack : ${cols.flatMap(c => c[1]).join(', ')}` }));
}

hero();
mockup();
FEATURES.forEach(feature);
flow();
stack();
