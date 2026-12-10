// Génère les visuels du README : node docs/readme/build.mjs
// Une seule DA : le thème clair de MainWindow.xaml, avec la lueur rose de la barre comme seul accent.
import fs from 'node:fs';
import { C, EASE, R, R2, svg, text, splitTitle, label, pill, keycap, icon, mark, measure, wrap, anim } from './lib.mjs';

const OUT = new URL('./', import.meta.url);
const W = 1000;
const TILE = 320;

const write = (name, content) => {
  fs.writeFileSync(new URL(name, OUT), content);
  console.log(`${name.padEnd(24)} ${(content.length / 1024).toFixed(1)} Ko`);
};

// Fond de page #f5f5f5 (HoverColor), bordure #e0e0e0.
const page = (w, h) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${R}" fill="${C.paper}" stroke="${C.line}"/>`;
const card = (x, y, w, h, { r = R, glow = null, stroke = C.line, fill = C.white, style = '' } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"${glow ? ` filter="url(#${glow})"` : ''}${style ? ` style="${style}"` : ''}/>`;

const KEY_CSS = '@keyframes keyp{0%,8%,100%{transform:translateY(0)}3%{transform:translateY(4px)}}';
const ICON_INK = C.text;
const kindIcon = kind => (kind === 'ia' ? C.focus : ICON_INK);

// Barre de recherche de l'app : CornerRadius 25, texte à 32 px du bord, bouton réglages rond à droite.
function searchBar({ x, y, w, h = 56, size = 16, typed = '', focus = true, delay = 0.3, typeDelay = 0.9, placeholderAlways = false }) {
  let tx = x + 32;
  const ty = y + h / 2 + size * 0.36;
  const letters = [...typed].map((ch, i) => {
    const s = text(ch, { x: tx.toFixed(1), y: ty, size, fill: C.ink, style: `animation:fade .01s linear ${(typeDelay + i * 0.14).toFixed(2)}s backwards` });
    tx += measure(ch, 'sans400', size);
    return s;
  }).join('');
  const ph = text('Recherche ce dont tu as besoin', { x: x + 32, y: ty, size, fill: C.placeholder, style: typed && !placeholderAlways ? `animation:hide .01s linear ${typeDelay.toFixed(2)}s both` : '' });
  const caretX = typed ? tx + 2 : x + 31;
  const gx = x + w - 10 - h * 0.32;
  return `<g style="${anim('rise', 0.8, delay)}">${card(x, y, w, h, { r: Math.min(25, h / 2), glow: focus ? 'glowFocus' : 'glow', stroke: focus ? C.focus : C.line, fill: focus ? C.focusBg : C.white })}
${ph}${letters}<rect x="${caretX.toFixed(1)}" y="${y + h / 2 - size * 0.7}" width="1.5" height="${(size * 1.4).toFixed(1)}" fill="${C.ink}" style="animation:blink 1s steps(1) ${(typeDelay + 0.7).toFixed(2)}s infinite"/>
<circle cx="${gx.toFixed(1)}" cy="${y + h / 2}" r="${(h * 0.32).toFixed(1)}" fill="${C.paper}"/>${icon('gear', { x: gx - size * 0.62, y: y + h / 2 - size * 0.62, size: size * 1.24, color: C.ink, width: 1.8 })}</g>`;
}

// Liste des résultats : fond blanc, bordure #e0e0e0, CornerRadius 25, titre en semi-gras, description #666666, séparateurs, sélection #e0e0e0.
function resultList({ x, y, w, rows, rowH = 60, size = 15, delay = 1.4, selAnim = null, thumb = true }) {
  const pad = 10;
  const h = pad * 2 + rows.length * rowH;
  const sel = `<g${selAnim ? ` style="animation:${selAnim}"` : ''}><rect x="${x + 10}" y="${y + pad + 3}" width="${w - (thumb ? 34 : 20)}" height="${rowH - 6}" rx="12" fill="${C.line}"/></g>`;
  const items = rows.map(([kind, title, desc], i) => {
    const ry = y + pad + i * rowH;
    const ic = { ia: 'spark', app: 'app', web: 'globe' }[kind];
    const sep = i < rows.length - 1 ? `<rect x="${x + 20}" y="${ry + rowH - 1}" width="${w - (thumb ? 54 : 40)}" height="1" fill="${C.line}"/>` : '';
    return `<g style="${anim('rise', 0.6, delay + 0.1 + i * 0.08)}">${icon(ic, { x: x + 24, y: ry + rowH / 2 - 11, size: 22, color: kindIcon(kind), width: 1.8 })}${text(title, { x: x + 64, y: ry + rowH / 2 - 2, size, cls: 's6', fill: C.ink })}${text(desc, { x: x + 64, y: ry + rowH / 2 + size, size: size * 0.8, fill: C.sub })}${sep}</g>`;
  }).join('');
  const th = thumb ? `<rect x="${x + w - 14}" y="${y + 16}" width="6" height="${h - 32}" rx="3" fill="${C.glow}"/>` : '';
  return { h, svg: `<g style="${anim('fade', 0.5, delay)}">${card(x, y, w, h)}${sel}${th}</g>${items}` };
}

// ---------- Bannière ----------

function hero() {
  const h = 560;
  const head = splitTitle(['Tout lancer depuis', 'une seule barre.'], { x: W / 2, y: 132, size: 46, lh: 56, anchor: 'middle', delay: 0.2, highlight: new Set(['barre']) });
  const sub = text("Applications, recherche web et IA, au bout d'un raccourci clavier.", { x: W / 2, y: 222, size: 18, fill: C.sub, anchor: 'middle', style: anim('rise', 0.8, head.end) });
  const bx = 160, bw = 680;
  const bar = searchBar({ x: bx, y: 262, w: bw, h: 62, size: 18, typed: 'paint', delay: 0.5, typeDelay: 1.6 });
  const list = resultList({
    x: bx, y: 340, w: bw, rowH: 56, delay: 2.2, size: 15,
    rows: [['ia', '[IA] paint', "Générer avec l'IA"], ['app', '[Application] Paint', 'mspaint.exe'], ['web', '[Web] paint', 'Rechercher sur le web']],
    selAnim: `selmove 6s ${EASE} 3.2s infinite`,
  });
  const body = `${page(W, h)}
<g style="${anim('rise', 0.7, 0)}">${mark(40, 32, 30)}${text('RayCast', { x: 80, y: 54, size: 19, cls: 's6', fill: C.ink })}</g>
${label('Lanceur pour Windows · v1.1.0', { x: W - 40, y: 52, anchor: 'end', delay: 0.1 })}
${head.svg}${sub}${bar}${list.svg}`;
  const css = '@keyframes hide{to{opacity:0}}@keyframes selmove{0%,28%{transform:translateY(0)}33%,61%{transform:translateY(56px)}66%,94%{transform:translateY(112px)}100%{transform:translateY(0)}}';
  write('hero.svg', svg(W, h, body, { css, title: "RayCast : tout lancer depuis une seule barre. La barre de recherche, sa lueur rose et les résultats [IA], [Application] et [Web]." }));
}

// ---------- Maquette de la barre ----------

function mockup() {
  const h = 424;
  const ax = 40, aw = 620;
  const bar = searchBar({ x: ax, y: 96, w: aw, h: 56, typed: 'bloc' });
  const list = resultList({
    x: ax, y: 166, w: aw, rowH: 64, delay: 1.4,
    rows: [['ia', '[IA] bloc', "Générer avec l'IA"], ['app', '[Application] Bloc-notes', 'notepad.exe'], ['web', '[Web] bloc', 'Rechercher sur le web']],
    selAnim: `selmove 6s ${EASE} 2.4s infinite`,
  });

  const kx = 712;
  const shortcuts = [
    [[['Ctrl'], ['Espace']], 'Ouvrir'],
    [[[null, 'up'], [null, 'down']], 'Choisir'],
    [[['Entrée']], 'Lancer'],
    [[['Échap']], 'Masquer'],
  ];
  const keys = shortcuts.map(([ks, name], i) => {
    const y = 100 + i * 66;
    let x = kx;
    const caps = ks.map(([k, glyph], j) => {
      const c = keycap(k || '', { x, y, h: 38, size: 13, minW: 38, glyph, ink: C.ink, delay: 0.5 + i * 0.08 + j * 0.03 });
      x += c.w + 6;
      return c.svg;
    }).join('');
    return `${caps}${text(name, { x: kx + 172, y: y + 24, size: 14, fill: C.sub, style: anim('rise', 0.7, 0.6 + i * 0.08) })}`;
  }).join('');

  const body = `${page(W, h)}
${label("Illustration · redessinée d'après MainWindow.xaml", { x: ax, y: 58 })}
${label('Au clavier', { x: kx, y: 58, delay: 0.1 })}
${bar}${list.svg}${keys}`;
  const css = '@keyframes hide{to{opacity:0}}@keyframes selmove{0%,28%{transform:translateY(0)}33%,61%{transform:translateY(64px)}66%,94%{transform:translateY(128px)}100%{transform:translateY(0)}}';
  write('mockup.svg', svg(W, h, body, { css, title: "Illustration de la barre de RayCast redessinée d'après MainWindow.xaml : la saisie « bloc » propose [IA] bloc, [Application] Bloc-notes et [Web] bloc." }));
}

// ---------- Tuiles : même carte blanche, une mini-scène de l'app sur fond #f5f5f5 ----------

const SX = 16, SY = 16, SW = TILE - 32, SH = 156;

const MINI = {
  hotkey: () => {
    const a = keycap('Ctrl', { x: 56, y: 40, h: 46, size: 15, minW: 70, ink: C.ink, delay: 0.2, press: true });
    const b = keycap('Espace', { x: 56 + a.w + 36, y: 40, h: 46, size: 15, minW: 0, ink: C.ink, delay: 0.3, press: true });
    return `${a.svg}${text('+', { x: 56 + a.w + 12, y: 69, size: 18, cls: 's6', fill: C.sub })}${b.svg}
<g class="fb" style="transform-origin:center;${anim('pop', 0.6, 0.6)}">${card(40, 110, 240, 38, { r: 19, glow: 'glowFocus', stroke: C.focus, fill: C.focusBg })}${text('Recherche ce dont tu as besoin', { x: 58, y: 134, size: 12, fill: C.placeholder })}</g>`;
  },

  apps: () => {
    const apps = [['Bloc-notes', 'notepad.exe'], ['Paint', 'mspaint.exe'], ['PowerShell', 'powershell.exe']];
    return `<g style="${anim('rise', 0.6, 0.15)}">${card(32, 28, 256, 132, { r: R2 })}</g>` + apps.map(([name, exe], i) => {
      const y = 36 + i * 40;
      return `<g style="${anim('rise', 0.6, 0.25 + i * 0.08)}">${i === 0 ? `<rect x="40" y="${y}" width="240" height="36" rx="10" fill="${C.line}"/>` : ''}${icon('app', { x: 52, y: y + 9, size: 18, color: ICON_INK, width: 1.8 })}${text(name, { x: 80, y: y + 23, size: 13.5, cls: 's6', fill: C.ink })}${text(exe, { x: 270, y: y + 23, size: 11.5, fill: C.sub, anchor: 'end' })}</g>`;
    }).join('');
  },

  web: () => {
    const engines = ['Google', 'Bing', 'DuckDuckGo', 'Ecosia', 'Qwant'];
    let x = 32, y = 30;
    const chips = engines.map((e, i) => {
      const w = measure(e, 'sans600', 12) + 24;
      if (x + w > 290) { x = 32; y += 36; }
      const on = i === 4;
      const g = `<g class="fb" style="${anim('rise', 0.6, 0.2 + i * 0.06)}">${card(x, y, w.toFixed(1), 28, { r: 14, stroke: on ? C.focus : C.line, fill: on ? C.focusBg : C.white, glow: on ? 'glow' : null })}${text(e, { x: (x + w / 2).toFixed(1), y: y + 18.5, size: 12, cls: 's6', fill: C.ink, anchor: 'middle' })}</g>`;
      x += w + 6;
      return g;
    }).join('');
    return `${chips}<g style="${anim('rise', 0.6, 0.6)}">${card(32, 110, 256, 44, { r: 15 })}${icon('globe', { x: 46, y: 121, size: 20, color: ICON_INK, width: 1.8 })}${text('[Web] bloc', { x: 76, y: 129, size: 12.5, cls: 's6', fill: C.ink })}${text('Rechercher sur le web', { x: 76, y: 145, size: 10.5, fill: C.sub })}</g>`;
  },

  ai: () => {
    const lines = [[0, 120, 7, C.ink], [1, 200, 5, C.line], [2, 170, 5, C.line], [3, 110, 5, C.line]];
    const bars = lines.map(([i, w, hh, c]) => {
      const y = 82 + i * 16 + (i > 0 ? 4 : 0);
      const bullet = i >= 2 ? `<circle cx="52" cy="${y + hh / 2}" r="2.2" fill="${C.sub}"/>` : '';
      const x = i >= 2 ? 60 : 46;
      return `${bullet}<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${hh / 2}" fill="${c}" class="fb" style="transform-origin:left;animation:wipe .7s ${EASE} ${(0.8 + i * 0.22).toFixed(2)}s both"/>`;
    }).join('');
    const q = '[IA] bloc';
    return `<g style="${anim('rise', 0.6, 0.2)}">${card(32, 26, 256, 36, { r: 18, glow: 'glowFocus', stroke: C.focus, fill: C.focusBg })}${icon('spark', { x: 44, y: 35, size: 18, color: C.focus, width: 2 })}${text(q, { x: 70, y: 49, size: 13, fill: C.ink })}</g>
<g style="${anim('rise', 0.6, 0.45)}">${card(32, 70, 256, 84, { r: R2, glow: 'glow' })}</g>${bars}`;
  },

  order: () => {
    const kinds = [['ia', 'spark', 'IA'], ['app', 'app', 'Application'], ['web', 'globe', 'Web']];
    // Chaque ligne fait le tour des trois places : trois des six combinaisons du menu des paramètres.
    return kinds.map(([kind, ic, name], i) => {
      const y = 32 + i * 42;
      return `<g style="animation:ord${i} 7.5s ${EASE} 1.2s infinite"><g style="${anim('rise', 0.6, 0.2 + i * 0.08)}">${card(32, y, 256, 34, { r: 12 })}${icon(ic, { x: 46, y: y + 8, size: 18, color: kindIcon(kind), width: 1.8 })}${text(name, { x: 74, y: y + 22, size: 13.5, cls: 's6', fill: C.ink })}</g></g>`;
    }).join('');
  },

  tray: () => {
    const menu = ['Ouvrir', 'Paramètres', 'Quitter'];
    const mx = 128, my = 24;
    const items = menu.map((m, i) => `<g style="${anim('rise', 0.6, 0.45 + i * 0.07)}">${i === 1 ? `<rect x="${mx + 6}" y="${my + 6 + i * 26}" width="${148}" height="24" rx="6" fill="${C.line}"/>` : ''}${text(m, { x: mx + 18, y: my + 23 + i * 26, size: 12.5, fill: C.ink })}</g>`).join('');
    const dots = [0, 1, 2].map(i => `<rect x="${48 + i * 26}" y="130" width="14" height="14" rx="4" fill="${C.line}"/>`).join('');
    return `<g style="${anim('rise', 0.6, 0.2)}">${card(32, 120, 256, 34, { r: 12 })}${dots}${text('14:02', { x: 276, y: 141, size: 11, fill: C.sub, anchor: 'end' })}</g>
<g class="fb" style="transform-origin:center;${anim('pop', 0.6, 0.35)}"><circle cx="232" cy="137" r="11" fill="${C.focusBg}" stroke="${C.focus}" filter="url(#glowFocus)"/>${icon('search', { x: 225, y: 130, size: 14, color: C.ink, width: 2.2 })}</g>
<g style="${anim('rise', 0.6, 0.35)}">${card(mx, my, 160, 88, { r: 8 })}</g>${items}`;
  },
};

const FEATURES = [
  { slug: 'hotkey', title: 'Un raccourci, partout', sub: 'Ctrl + Espace ouvre et ferme la barre' },
  { slug: 'apps', title: 'Vos applications', sub: 'Registre, Program Files, menu Démarrer' },
  { slug: 'web', title: 'Recherche web', sub: 'Cinq moteurs, celui de votre choix' },
  { slug: 'ai', title: 'Mode IA', sub: 'Réponse de Gemini, rendue en Markdown' },
  { slug: 'order', title: 'Ordre au choix', sub: 'IA, applications et web, à votre goût' },
  { slug: 'tray', title: 'En arrière-plan', sub: 'Zone de notification, clair ou sombre' },
];

const FEATURE_CSS = `${KEY_CSS}
@keyframes ord0{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(42px)}70%,96%{transform:translateY(84px)}100%{transform:translateY(0)}}
@keyframes ord1{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(42px)}70%,96%{transform:translateY(-42px)}100%{transform:translateY(0)}}
@keyframes ord2{0%,30%{transform:translateY(0)}36%,63%{transform:translateY(-84px)}70%,96%{transform:translateY(-42px)}100%{transform:translateY(0)}}`;

function feature(f) {
  const h = 280, pad = 24;
  const head = splitTitle([f.title], { x: pad, y: 222, size: 23, lh: 28, delay: 0.35 });
  const body = `<rect x=".5" y=".5" width="${TILE - 1}" height="${h - 1}" rx="${R}" fill="${C.white}" stroke="${C.line}"/>
<rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="${R2 + 2}" fill="${C.paper}"/>
${MINI[f.slug]()}${head.svg}${text(f.sub, { x: pad, y: 252, size: 13.5, fill: C.sub, style: anim('rise', 0.7, head.end) })}`;
  write(`feature-${f.slug}.svg`, svg(TILE, h, body, { css: FEATURE_CSS, title: `${f.title} : ${f.sub}` }));
}

// ---------- Schéma ----------

function flow() {
  const h = 470;
  const cy = 250, r = 44;
  const n1 = { x: 110, icon: 'keyboard', name: 'Raccourci', sub: 'Ctrl + Espace' };
  const n2 = { x: 330, icon: 'search', name: 'Barre', sub: 'filtre à chaque frappe' };
  const outs = [
    { y: 150, kind: 'app', icon: 'app', name: 'Application', sub: 'lancée par Windows' },
    { y: 250, kind: 'web', icon: 'globe', name: 'Web', sub: 'ouvert dans le navigateur' },
    { y: 350, kind: 'ia', icon: 'spark', name: 'IA', sub: 'API Gemini, réponse en Markdown' },
  ];
  const ox = 640;
  const dash = `stroke="${C.subDark}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"`;

  const node = (n, disc, i) => `<g class="fb" style="transform-origin:center;${anim('pop', 0.7, 0.2 + i * 0.12)}">${disc}${icon(n.icon, { x: n.x - 16, y: cy - 16, size: 32, color: C.ink, width: 1.8 })}</g>
${text(n.name, { x: n.x, y: cy + r + 36, size: 19, cls: 's6', fill: C.ink, anchor: 'middle', style: anim('rise', 0.8, 0.4 + i * 0.12) })}
${text(n.sub, { x: n.x, y: cy + r + 60, size: 14, fill: C.sub, anchor: 'middle', style: anim('rise', 0.8, 0.5 + i * 0.12) })}`;

  const x1 = n1.x + r + 12, x2 = n2.x - r - 14;
  let paths = `<path d="M${x1} ${cy}H${x2}" ${dash}/>`;
  let packets = '';
  for (let k = 0; k < 2; k++) packets += `<rect x="${x1 - 4}" y="${cy - 4}" width="8" height="8" rx="2.5" fill="${C.focus}" style="animation:seg 2.4s linear ${(-k * 1.2).toFixed(1)}s infinite"/>`;
  let css = `@keyframes seg{from{transform:translateX(0);opacity:0}12%{opacity:1}88%{opacity:1}to{transform:translateX(${x2 - x1}px);opacity:0}}`;

  const sx = n2.x + r + 14, mx = 500, ex = ox - 12;
  outs.forEach((o, i) => {
    const dy = o.y - cy;
    paths += `<path d="M${sx} ${cy}H${mx - 14}${dy ? `Q${mx} ${cy} ${mx} ${cy + Math.sign(dy) * 14}V${o.y - Math.sign(dy) * 14}Q${mx} ${o.y} ${mx + 14} ${o.y}` : ''}H${ex}" ${dash} fill="none"/>`;
    const a = mx - sx, b = Math.abs(dy), c = ex - mx;
    const total = a + b + c;
    const p1 = (a / total * 100).toFixed(1), p2 = ((a + b) / total * 100).toFixed(1);
    css += `@keyframes br${i}{0%{transform:translate(0,0);opacity:0}6%{opacity:1}${p1}%{transform:translate(${a}px,0)}${p2}%{transform:translate(${a}px,${dy}px)}94%{opacity:1}100%{transform:translate(${a + c}px,${dy}px);opacity:0}}`;
    packets += `<rect x="${sx - 4}" y="${cy - 4}" width="8" height="8" rx="2.5" fill="${C.focus}" style="animation:br${i} 3s linear ${(0.4 * i - 3).toFixed(1)}s infinite"/>`;
  });

  const outNodes = outs.map((o, i) => `<g style="${anim('rise', 0.7, 0.6 + i * 0.1)}">${card(ox, o.y - 34, W - 48 - ox, 68, { r: R2 })}
<circle cx="${ox + 34}" cy="${o.y}" r="19" fill="${C.paper}"/>${icon(o.icon, { x: ox + 24, y: o.y - 10, size: 20, color: kindIcon(o.kind), width: 1.8 })}
${text(o.name, { x: ox + 66, y: o.y - 3, size: 16, cls: 's6', fill: C.ink })}${text(o.sub, { x: ox + 66, y: o.y + 18, size: 13, fill: C.sub })}</g>`).join('');

  const head = splitTitle(["Du raccourci à l'action"], { x: 48, y: 98, size: 30, lh: 30, delay: 0.1 });
  const disc1 = `<circle cx="${n1.x}" cy="${cy}" r="${r}" fill="${C.white}" stroke="${C.line}"/>`;
  const disc2 = `<circle cx="${n2.x}" cy="${cy}" r="${r}" fill="${C.focusBg}" stroke="${C.focus}" filter="url(#glowFocus)"/>`;
  const body = `${page(W, h)}
${label('Comment ça marche', { x: 48, y: 54 })}
${head.svg}
${paths}${packets}
${node(n1, disc1, 0)}${node(n2, disc2, 1)}
${outNodes}
<g style="${anim('fade', 0.8, 1.2)}"><rect x="48" y="${h - 50}" width="${W - 96}" height="1" fill="${C.line}"/></g>
${label('Au démarrage : index des applications (registre, Program Files, menu Démarrer) et cache exe_cache.json', { x: 48, y: h - 22, size: 10.5, delay: 1.3, tracking: 0.06 })}`;
  write('flow.svg', svg(W, h, body, { css, title: "Du raccourci à l'action : Ctrl + Espace ouvre la barre, qui filtre à chaque frappe, puis lance une application, ouvre une recherche web ou interroge l'API Gemini." }));
}

// ---------- Stack ----------

function stack() {
  const pad = 48;
  const cols = [
    ['Application', ['C#', '.NET 7', 'WPF', 'Windows Forms']],
    ['Système', ['RegisterHotKey', 'Hook clavier', 'Registre', 'Windows Search']],
    ['Données', ['config.json', 'exe_cache.json', 'Newtonsoft.Json', 'HttpClient']],
    ['Services et outils', ['API Gemini', 'Inno Setup', 'Visual Studio', 'dotnet CLI']],
  ];
  const colW = (W - pad * 2) / cols.length;
  const h = 150 + 4 * 42 + 36;
  const head = splitTitle(['La stack'], { x: pad, y: 98, size: 30, lh: 30, delay: 0.1 });
  let k = 0;
  const grid = cols.map(([name, items], ci) => {
    const x = pad + ci * colW;
    return label(name, { x, y: 146, size: 11, delay: 0.2 + ci * 0.06 })
      + items.map((it, ri) => pill(it, { x, y: 164 + ri * 42, h: 32, size: 13, color: C.ink, delay: 0.25 + (k++) * 0.03, fill: C.white, stroke: C.line }).svg).join('');
  }).join('');
  const body = `${page(W, h)}${label('Sous le capot', { x: pad, y: 54 })}${head.svg}${grid}`;
  write('stack.svg', svg(W, h, body, { title: `Stack : ${cols.flatMap(c => c[1]).join(', ')}` }));
}

hero();
mockup();
FEATURES.forEach(feature);
flow();
stack();
