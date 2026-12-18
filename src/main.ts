import './style.css';
import { ch1a } from './content/ch1a';
import { videos1a } from './content/videos-1a';
import type { Chapter, ChapterNode, Lesson, Question, Video } from './types';
import { save, persist, level, recordAnswer, isArch, dueSlimes, pullCloud, UNLOCK, syncLink, syncState, login, accountName } from './state';
import { mascot, slime, tree, flower, pearl, heart, star, icon, setWear } from './art';
import * as Wd from './world';
import { openAtlas } from './atlas';
import { ITEMS, SLOTS, itemById, type Slot } from './outfits';

const WORLD = { name: 'Cell Meadow', section: 'Bio/Biochem', chapters: 9 };
const chapter: Chapter = ch1a;
// Zones of World 1 (AAMC categories). Only the first is built; the rest show under clouds.
const ZONES = [
  ['1A', 'Proteins'], ['1B', 'Genes to Proteins'], ['1C', 'Heredity'], ['1D', 'Metabolism'],
  ['2A', 'Cells & Tissues'], ['2B', 'Microbes & Viruses'], ['2C', 'Cell Division'],
  ['3A', 'Nerves & Hormones'], ['3B', 'Organ Systems'],
] as const;
// Side-bar look per zone: icon + scenery gradient.
const ZONE_ART: Record<string, [string, string, string]> = {
  '1A': ['🌷', '#bfe8a8', '#f7c6d4'], '1B': ['🧬', '#d9ccf5', '#b9a5ea'], '1C': ['🌳', '#a8d99a', '#6fb57a'],
  '1D': ['🔥', '#ffd9a8', '#f5a97f'], '2A': ['🍄', '#f7d0c4', '#e9a2a0'], '2B': ['🦠', '#c8f0de', '#8fd6c0'],
  '2C': ['🌱', '#e4f5b8', '#b8de86'], '3A': ['⚡', '#fff1a8', '#f3cf6a'], '3B': ['🫀', '#ffc9d2', '#f29aae'], '👑': ['👑', '#f2e6ff', '#d8c3f2'],
};
const FOG_NODES = 6; // placeholder bubbles per clouded zone
// Filled by mapSvg: map height and each zone's y span, for the side position bar.
let mapInfo = { H: 1, curY: 0, zones: [] as { id: string; y0: number; y1: number; open: boolean }[] };
for (const n of chapter.nodes) if (n.kind === 'lesson' && videos1a[n.lesson.id]) n.lesson.videos = videos1a[n.lesson.id];
const app = document.getElementById('app')!;
const SI = `<span class="sico">${slime(20)}</span>`;
setWear(save.wear);

// ---------- helpers ----------
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const nodeId = (n: ChapterNode) => (n.kind === 'lesson' ? n.lesson.id : n.id);
const nodeTitle = (n: ChapterNode) => (n.kind === 'lesson' ? n.lesson.title : n.title);
const allQuestions = (): Question[] =>
  chapter.nodes.flatMap(n => (n.kind === 'lesson' ? [...n.lesson.checks.map(c => c.q), ...(n.lesson.videos ?? []).flatMap(v => v.checks.map(c => c.q))] : n.questions));
const findQ = (id: string) => allQuestions().find(q => q.id === id);
const unlocked = (i: number) => UNLOCK || chapter.nodes.slice(0, i).every(n => save.stars[nodeId(n)]);
const currentIndex = () => {
  const i = chapter.nodes.findIndex(n => !save.stars[nodeId(n)]);
  return i < 0 ? chapter.nodes.length - 1 : i;
};
function h<T extends HTMLElement = HTMLElement>(html: string): T {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as T;
}
function toast(msg: string) {
  const t = h(`<div class="toast">${esc(msg)}</div>`);
  document.body.append(t);
  setTimeout(() => t.classList.add('out'), 1800);
  setTimeout(() => t.remove(), 2300);
}
function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// ---------- shell (map screen) ----------
function render() {
  const { lv, into, need } = level();
  const done = chapter.nodes.filter(n => save.stars[nodeId(n)]).length;
  const chPct = Math.round((done / chapter.nodes.length) * 100);
  const worldPct = Math.round((done / chapter.nodes.length / WORLD.chapters) * 100);
  const cur = chapter.nodes[currentIndex()];
  const slimeCount = Object.keys(save.slimes).length;
  const due = dueSlimes().length;
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <button class="pill world-pill" data-act="fly" aria-label="Change world">
        <span class="world-badge">🌷</span>
        <span class="world-text"><b>${WORLD.name}</b><small>☀️ ${time} · ${WORLD.section}</small></span>
        <span class="chev">▾</span>
      </button>
      <div class="pill wprog" title="MCAT progress: 4 worlds"><span>🌷 ${WORLD.name}</span><div class="bar wbar"><i style="width:${Math.max(worldPct / 4, 1.5)}%"></i>${[1, 2, 3].map(k => `<s style="left:${k * 25}%"></s>`).join('')}</div><b>${worldPct}%</b></div>
      <div class="pill lvl">
        <div class="lvl-top"><b>Lv. ${lv}</b><div class="bar"><i style="width:${(into / need) * 100}%"></i></div></div>
        <div class="hearts">${[0, 1, 2, 3, 4].map(i => heart(18, i < Math.min(5, 1 + Math.floor(chPct / 25)))).join('')}</div>
      </div>
      <div class="pill pearls" title="Pearls">${pearl(24)}<b>${save.pearls}</b></div>
      <button class="pill ask" data-act="ask"><span class="q">?</span>Ask</button>
    </header>

    <main class="map-wrap" id="mapWrap">${phaseSvg(mapSvg())}</main>
    <div class="minimap" id="mini" aria-label="Where you are">
      <div class="mtrack">${mapInfo.zones.map(z => `<span class="mz ${z.open ? 'open' : ''}" title="Zone ${z.id}" style="top:${(z.y0 / mapInfo.H) * 100}%;height:${((z.y1 - z.y0) / mapInfo.H) * 100}%;background:linear-gradient(160deg, ${ZONE_ART[z.id][1]}, ${ZONE_ART[z.id][2]})"><em><i>${ZONE_ART[z.id][0]}</i>${z.id === '👑' ? '' : z.id}</em></span>`).join('')}
        <i class="mview"></i>
        <button class="myou" title="Jump to where you are" style="top:${(mapInfo.curY / mapInfo.H) * 100}%">${mascot(26)}</button>
      </div>
    </div>

    <aside class="side">
      <section class="card quest">
        <div class="quest-body">
          <div>
            <small class="qup">Up next · Level ${chapter.nodes.indexOf(cur) + 1}</small>
            <h2>${esc(nodeTitle(cur))}</h2>
            <small class="muted">${cur.kind === 'lesson' ? (cur.lesson.videos ? `🎬 ${cur.lesson.videos.length} videos` : '🎬 Watch a short lesson.') : cur.kind === 'quiz' ? `📝 Quick quiz: ${cur.questions.length} questions` : `👑 Final test: ${cur.questions.length} questions`}</small>
          </div>
          <div class="quest-btns">
            <button class="btn pink" data-act="go">${done === chapter.nodes.length ? '✓ Replay' : '▶ Start'}</button>
            <button class="btn mint" data-act="slimes" ${slimeCount ? '' : 'disabled title="Miss a question and it turns into a slime to fight later"'}>${SI} ${slimeCount ? `Fight slimes (${slimeCount})` : 'No slimes yet'}${due ? ` <span class="dot">${due}</span>` : ''}</button>
          </div>
        </div>
      </section>
      <section class="card progress">
        <div class="prow"><span>Chapter ${chapter.id}</span><b>${chPct}%</b></div>
        <div class="bar big"><i style="width:${chPct}%"></i></div>
        <div class="prow"><span>World 1 · ${WORLD.section}</span><b>${worldPct}%</b></div>
        <div class="bar big world"><i style="width:${worldPct}%"></i></div>
        <div class="prow"><span>Whole MCAT</span><b>${Math.round(worldPct / 4)}%</b></div>
        <div class="bar big all"><i style="width:${worldPct / 4}%"></i></div>
      </section>
    </aside>

    <nav class="dock">
      ${[['map', 'Map'], ['quests', 'Quests'], ['slimes', 'Slimes'], ['outfits', 'Outfits'], ['sync', 'Save']]
        .map(([k, label]) => `<button class="dock-btn ${k === 'map' ? 'on' : ''} ${k === 'fly' ? 'fly' : ''}" data-act="${k}">
          <span class="dock-ico">${k === 'slimes' ? slime(30) : icon(k, 26)}${k === 'slimes' && slimeCount ? `<span class="dot">${slimeCount}</span>` : ''}</span><span>${label}</span></button>`).join('')}
    </nav>
  </div>`;

  // Scroll map so the current node is in view (path runs bottom to top).
  const wrap = document.getElementById('mapWrap')!;
  const curEl = wrap.querySelector<SVGGElement>('.node.current');
  requestAnimationFrame(() => {
    if (curEl) curEl.scrollIntoView({ block: 'center' });
    else wrap.scrollTop = wrap.scrollHeight;
    syncMini();
  });
  // Side position bar: window shows what's on screen; tap the bunny to jump back, tap the track to go there.
  const svgEl = wrap.querySelector<SVGSVGElement>('svg.map')!;
  const mini = document.getElementById('mini')!, view = mini.querySelector<HTMLElement>('.mview')!;
  const toScroll = (frac: number) => svgEl.getBoundingClientRect().top - wrap.getBoundingClientRect().top + wrap.scrollTop + frac * svgEl.getBoundingClientRect().height - wrap.clientHeight / 2;
  function syncMini() {
    const r = svgEl.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    const a = Math.max(0, (w.top - r.top) / r.height), b = Math.min(1, (w.bottom - r.top) / r.height);
    view.style.top = `${a * 100}%`; view.style.height = `${Math.max(2, (b - a) * 100)}%`;
  }
  wrap.addEventListener('scroll', syncMini, { passive: true });
  mini.querySelector('.myou')!.addEventListener('click', e => { e.stopPropagation(); wrap.scrollTo({ top: toScroll(mapInfo.curY / mapInfo.H), behavior: 'smooth' }); });
  mini.querySelector('.mtrack')!.addEventListener('click', e => {
    const t = (e.currentTarget as HTMLElement).getBoundingClientRect();
    wrap.scrollTo({ top: toScroll(((e as MouseEvent).clientY - t.top) / t.height), behavior: 'smooth' });
  });

  app.querySelectorAll<HTMLElement>('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act!)));
  wrap.querySelectorAll<SVGGElement>('.node').forEach(g =>
    g.addEventListener('click', () => openNode(Number(g.dataset.i))));
}

function act(a: string) {
  switch (a) {
    case 'go': openNode(currentIndex()); break;
    case 'slimes': openSlimes(); break;
    case 'map': break;
    case 'sync': openHelp(); break;
    case 'outfits': openOutfits(); break;
    case 'fly': openAtlas({ levels: chapter.nodes.map(nd => !!save.stars[nodeId(nd)]), current: chapter.id, onZone: () => render(), toast }); break;
    case 'ask': openHelp(); break;
    default: toast('Coming soon in the next build ✨');
  }
}

// ---------- pearl burst ----------
let actx: AudioContext | null = null;
function pop(pitch = 1) {
  try {
    actx ??= new AudioContext();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520 * pitch, t); o.frequency.exponentialRampToValueAtTime(1250 * pitch, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.12);
  } catch { /* no audio */ }
}
// Soft wooden "tok" for any button tap.
function tap() {
  try {
    actx ??= new AudioContext();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
    o.type = 'triangle';
    o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(380, t + 0.05);
    f.type = 'lowpass'; f.frequency.value = 2200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(f).connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.08);
  } catch { /* no audio */ }
}
document.addEventListener('pointerdown', e => {
  const el = (e.target as Element).closest('button, [data-act], .node, .vitem, .myou');
  if (el && !(el as HTMLButtonElement).disabled) tap();
}, true);

// Pearls burst out of `from`, then fly one by one into a pearl counter that pops in at the top right.
function pearlBurst(amount: number, from: HTMLElement) {
  const start = save.pearls;
  save.pearls += amount; persist();
  document.querySelector('.pburst-pill')?.remove();
  const pill = h(`<div class="pill pearls pburst-pill">${pearl(24)}<b>${start}</b></div>`);
  document.body.append(pill);
  const num = pill.querySelector('b')!;
  const r = from.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const n = Math.min(18, amount * 6);
  let landed = 0;
  requestAnimationFrame(() => {
    const t = pill.getBoundingClientRect(), tx = t.left + 20, ty = t.top + t.height / 2;
    for (let i = 0; i < n; i++) {
      const p = h(`<div class="flypearl">${pearl(36)}</div>`);
      document.body.append(p);
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      const bx = cx + Math.cos(a) * d, by = cy + Math.sin(a) * d;
      const anim = p.animate([
        { transform: `translate(${cx}px, ${cy}px) scale(.2)`, opacity: 0 },
        { transform: `translate(${bx}px, ${by}px) scale(1.15)`, opacity: 1, offset: .32 },
        { transform: `translate(${bx}px, ${by - 8}px) scale(1)`, opacity: 1, offset: .5 },
        { transform: `translate(${tx}px, ${ty}px) scale(.55)`, opacity: 1 },
      ], { duration: 900, delay: i * 55, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'both' });
      anim.onfinish = () => {
        p.remove(); landed++;
        pop(0.9 + landed * 0.04);
        num.textContent = String(start + Math.round((landed / n) * amount));
        pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump');
        if (landed === n) setTimeout(() => { pill.classList.add('out'); setTimeout(() => pill.remove(), 400); }, 700);
      };
    }
  });
}

if (location.hostname === "localhost") (window as unknown as Record<string, unknown>).pearlBurst = pearlBurst;

// ---------- map ----------
const STEP = 150;
function mapSvg(): string {
  const n = chapter.nodes.length;
  const fogZones = ZONES.length - 1;
  const N = n + fogZones * FOG_NODES + 1; // + world exam at the very top
  const H = N * STEP + 260;
  const W = 400;
  const pos = (i: number) => ({ x: W / 2 + Math.sin(i * 1.15) * 105, y: H - 150 - i * STEP });
  // Smooth path through nodes.
  let d = '';
  for (let i = 0; i < N; i++) {
    const p = pos(i);
    if (i === 0) d = `M${p.x} ${p.y + 120} Q${p.x} ${p.y + 60} ${p.x} ${p.y}`;
    else {
      const q = pos(i - 1);
      d += ` C${q.x} ${q.y - STEP * 0.55} ${p.x} ${p.y + STEP * 0.55} ${p.x} ${p.y}`;
    }
  }
  // Traveled part: from the start up to the furthest node you've reached.
  let reach = chapter.nodes.findIndex(nd => !save.stars[nodeId(nd)]);
  if (reach < 0) reach = n - 1;
  const dT = d.split(' C').slice(0, reach + 1).join(' C');
  const last = pos(N - 1);
  d += ` Q${last.x} ${last.y - 70} ${W / 2} ${last.y - 110}`;

  // Seeded decor.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  let decor = '';
  for (let y = 60; y < H - 40; y += 70) {
    for (const side of [0, 1]) {
      const x = side ? W - 44 - rnd() * 34 : 44 + rnd() * 34;
      const ty = y + rnd() * 30, pink = rnd() > 0.45;
      decor += tree(x, ty, 0.75 + rnd() * 0.35, pink);
      if (pink && rnd() > .5) decor += Wd.petal(x - 6, ty - 10, rnd()) + Wd.petal(x + 8, ty - 4, rnd());
    }
  }
  let flowers = '';
  for (let k = 0; k < 40; k++) flowers += flower(30 + rnd() * (W - 60), 30 + rnd() * (H - 60));
  // Path x at a given y (linear between nodes), to keep decor off the path.
  const pathX = (y: number) => {
    const t = (H - 150 - y) / STEP;
    const a = Math.max(0, Math.min(N - 1, Math.floor(t))), b = Math.min(N - 1, a + 1);
    const f = Math.max(0, Math.min(1, t - a));
    return pos(a).x + (pos(b).x - pos(a).x) * f;
  };
  const free = (y: number) => { const px = pathX(y); return px < W / 2 ? px + 62 + rnd() * Math.max(0, W - 70 - px - 62) : 70 + rnd() * Math.max(0, px - 62 - 70); };
  let ground = '', life = '', sky = '';
  for (let k = 0; k < 70; k++) ground += Wd.tuft(10 + rnd() * (W - 20), 20 + rnd() * (H - 40), rnd());
  for (let y = 120; y < H - 120; y += 120) {
    const r = rnd(), x = free(y);
    ground += r < .3 ? Wd.bush(x, y, .8 + rnd() * .3, rnd() > .5) : r < .5 ? Wd.rock(x, y, .8 + rnd() * .4) + Wd.mushroom(x + 22, y + 6, .8) : r < .7 ? Wd.mushroom(x, y, 1) + Wd.mushroom(x + 14, y + 4, .7) : Wd.bush(x, y, .7, true);
    if (rnd() > .4) life += Wd.wildSlime(free(y + 50), y + 50, rnd(), rnd() > .8 ? '#9fc4ec' : '#8fe0b0');
    life += Wd.butterfly(free(y + 20), y + 20, rnd(), ['#f7b4c6', '#fff3a6', '#bfe8ff', '#d8c3f2'][k4()]);
  }
  function k4() { return Math.floor(rnd() * 4); }
  // landmarks
  const p0 = pos(0), pm = pos(Math.min(4, n - 1));
  ground += Wd.cottage(p0.x <= W / 2 ? W - 92 : 92, H - 110) + Wd.fence(p0.x <= W / 2 ? W - 150 : 40, H - 58, 7);
  ground += Wd.pond(pm.x < W / 2 ? W - 100 : 100, pm.y + 70);
  for (let i = 0; i < n; i += 2) { const p = pos(i); ground += Wd.lamp(p.x + (p.x < W / 2 ? -56 : 56), p.y + 64, rnd()); }
  for (let k = 0; k < 26; k++) life += Wd.sparkle(20 + rnd() * (W - 40), 20 + rnd() * (H - 40), rnd());
  for (let k = 0; k < 4; k++) sky += Wd.bird(100 + rnd() * (H - 200), rnd()) + Wd.cloudShadow(80 + rnd() * (H - 160), rnd());

  const cur = currentIndex();
  const nodes = chapter.nodes.map((node, i) => {
    const p = pos(i);
    const id = nodeId(node);
    const st = save.stars[id] ?? 0;
    const open = unlocked(i);
    const isCur = i === cur && open;
    const boss = node.kind === 'boss';
    const r = boss ? 40 : 30;
    const fill = !open ? '#ddd3d6' : node.kind === 'quiz' ? '#8fd6d0' : boss ? '#b48ae6' : '#f48fae';
    const label = node.kind === 'lesson' ? String(chapter.nodes.slice(0, i + 1).filter(x => x.kind === 'lesson').length) : node.kind === 'quiz' ? '✎' : '';
    const inner = boss
      ? `<g transform="translate(${-r} ${-r - 4})">${open ? slime(r * 2, true).replace('<svg', '<svg x="0" y="0"') : ''}</g>${open ? '' : `<text class="nlabel" y="2">🔒</text>`}`
      : `<text class="nlabel" y="2">${open ? label : '🔒'}</text>`;
    const stars = st
      ? `<g transform="translate(-30 ${r + 4})">${[0, 1, 2].map(k => `<g transform="translate(${k * 20} ${k === 1 ? 4 : 0})">${star(20, k < st).replace('<svg', '<svg x="0" y="0"')}</g>`).join('')}</g>`
      : '';
    const tag = `<g transform="translate(0 ${-r - (boss ? 34 : 26)})"><rect x="-70" y="-13" width="140" height="26" rx="13" class="ntag"/><text class="ntag-t" y="1">${esc(shortTitle(nodeTitle(node)))}</text></g>`;
    const hero = isCur ? `<g class="hero" transform="translate(${p.x < W / 2 ? 40 : -116} -30)">${mascot(76).replace('<svg', '<svg x="0" y="0"')}</g>` : '';
    return `<g class="node ${open ? 'open' : 'locked'} ${isCur ? 'current' : ''}" data-i="${i}" transform="translate(${p.x} ${p.y})" role="button" tabindex="0" aria-label="${esc(nodeTitle(node))}">
      <ellipse cx="0" cy="${r * 0.75}" rx="${r * 1.05}" ry="${r * 0.38}" fill="#000" opacity=".13"/>
      ${isCur ? `<circle r="${r + 12}" class="pulse"/>` : ''}
      ${boss && open ? '' : `<circle r="${r}" fill="${fill}" stroke="#7a4f5a" stroke-width="3"/><circle r="${r - 8}" cx="-3" cy="-4" fill="#fff" opacity=".28"/>`}
      ${inner}${stars}${tag}${hero}
    </g>`;
  }).join('');

  // Clouded future zones: locked bubbles under a cloud bank, with a sign per zone.
  let fog = '', signs = '';
  const zones: typeof mapInfo.zones = [{ id: ZONES[0][0], y0: pos(n - 1).y - 75, y1: H, open: true }];
  for (let z = 0; z < fogZones; z++) {
    const s0 = n + z * FOG_NODES, s1 = s0 + FOG_NODES - 1;
    const yTop = pos(s1).y - 75, yBot = pos(s0).y + 75;
    zones.push({ id: ZONES[z + 1][0], y0: yTop, y1: yBot, open: false });
    let bubbles = '';
    for (let i = s0; i <= s1; i++) { const p = pos(i); bubbles += `<circle cx="${p.x}" cy="${p.y}" r="26" fill="#ddd3d6" stroke="#7a4f5a" stroke-width="3"/>`; }
    fog += `<g class="fogzone">${bubbles}${cloudBank(yTop, yBot, W, rnd)}</g>`;
    signs += zoneSign(W / 2, yBot - 10, `Zone ${ZONES[z + 1][0]} · ${ZONES[z + 1][1]} 🔒`);
  }
  // World exam at the top.
  const ex = pos(N - 1);
  zones.push({ id: '👑', y0: 0, y1: ex.y + 75, open: false });
  fog += `<g class="fogzone"><circle cx="${ex.x}" cy="${ex.y}" r="40" fill="#ddd3d6" stroke="#7a4f5a" stroke-width="3"/>${cloudBank(-200, ex.y + 75, W, rnd)}</g>`;
  signs += zoneSign(W / 2, ex.y + 50, 'World Exam 👑 🔒');
  mapInfo = { H, curY: pos(cur).y, zones };

  return `<svg class="map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet"><defs><radialGradient id="lampGlow"><stop offset="0" stop-color="#fff2b0" stop-opacity="1"/><stop offset=".25" stop-color="#ffd27a" stop-opacity=".7"/><stop offset=".55" stop-color="#ffc060" stop-opacity=".25"/><stop offset="1" stop-color="#ffc060" stop-opacity="0"/></radialGradient></defs>
    <defs>
      <pattern id="grass" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" fill="#bfe8a8"/><path d="M8 12 l2 -4 l2 4 M28 30 l2 -4 l2 4" stroke="#9fd38a" stroke-width="1.6" fill="none"/>
      </pattern>
    </defs>
    <rect x="-600" y="-200" width="${W + 1200}" height="${H + 400}" fill="url(#grass)"/>
    ${flowers}${ground}
    <path d="${d}" fill="none" stroke="#e9cf9b" stroke-width="54" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#f6e3b8" stroke-width="40" stroke-linecap="round"/>
    <path d="${dT}" fill="none" stroke="#c9707a" stroke-width="54" stroke-linecap="round"/>
    <path d="${dT}" fill="none" stroke="#ec9aa3" stroke-width="40" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round" opacity=".8"/>
    ${life}${decor}${sky}
    ${nodes}${fog}${signs}
  </svg>`;
}
// One soft cumulus cloud (flat-ish bottom, round bumps on top), centered at x,y.
const cloud = (x: number, y: number, k: number, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"><path d="M-70 18 Q-92 16 -86 -4 Q-80 -22 -58 -18 Q-56 -46 -26 -46 Q-8 -66 18 -50 Q44 -60 54 -30 Q82 -32 84 -6 Q88 18 64 18 Z" fill="#e3eaf6" transform="translate(0 7)"/><path d="M-70 18 Q-92 16 -86 -4 Q-80 -22 -58 -18 Q-56 -46 -26 -46 Q-8 -66 18 -50 Q44 -60 54 -30 Q82 -32 84 -6 Q88 18 64 18 Z" fill="#fff" stroke="#d3deef" stroke-width="2.5"/><path d="M-50 -22 Q-46 -38 -28 -38" stroke="#eef3fa" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
function cloudBank(y0: number, y1: number, W: number, rnd: () => number): string {
  // Packed cloud shapes only. Rows overlap so the area is covered, with small gaps where the world peeks through.
  let c = '';
  let row = 0;
  for (let y = y0 + 20; y < y1 + 10; y += 62, row++) {
    for (let x = (row % 2 ? -70 : 5); x < W + 120; x += 165) {
      if (rnd() < .14) continue; // leave a peek hole now and then
      const cl = cloud(x + (rnd() - .5) * 40, y + (rnd() - .5) * 14, 1.25 + rnd() * .35, rnd() > .5);
      c += rnd() < .12 ? `<g class="drift" style="animation-delay:-${(rnd() * 18).toFixed(1)}s">${cl}</g>` : cl;
    }
  }
  return c;
}
const zoneSign = (x: number, y: number, t: string) =>
  `<g transform="translate(${x} ${y})"><rect x="-120" y="-20" width="240" height="40" rx="14" fill="#fff8ef" stroke="#7a4f5a" stroke-width="3"/><text class="sign" y="1">${esc(t)}</text></g>`;
const shortTitle = (t: string) => (t.length > 20 ? t.slice(0, 19) + '…' : t);

function openNode(i: number) {
  if (!unlocked(i)) { toast('Finish the earlier stops first 🔒'); return; }
  const n = chapter.nodes[i];
  if (n.kind === 'lesson') (n.lesson.videos?.length ? playVideoLesson(n.lesson) : playLesson(n.lesson));
  else runQuiz({ id: n.id, title: n.title, questions: n.questions, mode: n.kind });
}

// ---------- video-style lesson player ----------
let speechOn = localStorage.getItem('mq-speech') !== 'off';

function playLesson(lesson: Lesson) {
  const scenes = lesson.scenes;
  let idx = 0;
  let playing = true;
  let timer = 0;
  let firstTry = true;
  const checksDone = new Set<number>();

  const ov = h(`<div class="overlay player">
    <div class="player-top">
      <button class="icon-btn" data-p="close" aria-label="Close">${icon('back')}</button>
      <div class="ptitle"><small>${chapter.id} · Video lesson</small><b>${esc(lesson.title)}</b></div>
      <button class="icon-btn" data-p="sound" aria-label="Narration">${icon(speechOn ? 'sound' : 'mute')}</button>
    </div>
    <div class="screen" data-p="toggle">
      <div class="board"></div>
      <div class="paused-badge">${icon('play', 40)}</div>
    </div>
    <div class="caption"></div>
    <div class="scrub">${scenes.map((_, k) => `<i data-k="${k}"><b></b>${lesson.checks.some(c => c.after === k) ? '<em>?</em>' : ''}</i>`).join('')}</div>
    <div class="pcontrols">
      <button class="icon-btn" data-p="prev" aria-label="Previous">${icon('replay')}</button>
      <button class="btn pink play" data-p="toggle" aria-label="Play or pause">${icon('pause', 28)}</button>
      <button class="icon-btn" data-p="next" aria-label="Next">${icon('back')}</button>
    </div>
  </div>`);
  ov.querySelector<HTMLElement>('[data-p="next"] .ico')!.style.transform = 'scaleX(-1)';
  document.body.append(ov);

  const board = ov.querySelector<HTMLElement>('.board')!;
  const caption = ov.querySelector<HTMLElement>('.caption')!;

  let token = 0;
  function speak(text: string, onEnd: () => void) {
    const my = ++token;
    hush();
    const words = text.split(/\s+/).length;
    const fallback = Math.max(3800, words * 360);
    if (!speechOn || !('speechSynthesis' in window)) { timer = window.setTimeout(onEnd, fallback); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02; u.pitch = 1.1;
    let ended = false;
    // Ignore stale callbacks: cancel() fires onend/onerror on the old utterance.
    const end = () => { if (!ended && my === token) { ended = true; onEnd(); } };
    const t0 = Date.now();
    // Some browsers end instantly with no voice: keep at least the reading time.
    u.onend = () => { if (my !== token) return; clearTimeout(timer); timer = window.setTimeout(end, Math.max(700, fallback * 0.8 - (Date.now() - t0))); };
    u.onerror = () => { if (my !== token) return; timer = window.setTimeout(end, fallback); };
    // Safety net if the browser never fires onend.
    timer = window.setTimeout(end, fallback + 6000);
    speechSynthesis.speak(u);
  }

  function show(k: number) {
    clearTimeout(timer);
    idx = k;
    const s = scenes[k];
    board.innerHTML = `
      <div class="scene-in">
        ${s.icon ? `<div class="scene-icon">${s.icon}</div>` : ''}
        ${s.heading ? `<h3>${esc(s.heading)}</h3>` : ''}
        ${s.formula ? `<div class="formula">${esc(s.formula)}</div>` : ''}
        ${s.bullets ? `<ul>${s.bullets.map((b, j) => `<li style="animation-delay:${0.6 + j * 0.9}s">${esc(b)}</li>`).join('')}</ul>` : ''}
      </div>
      <div class="board-mascot">${mascot(64, k % 3 === 1 ? 'wow' : 'happy')}</div>`;
    caption.textContent = s.narration;
    ov.querySelectorAll<HTMLElement>('.scrub i').forEach((el, j) => {
      el.classList.toggle('done', j < k);
      el.classList.toggle('now', j === k);
    });
    if (playing) speak(s.narration, advance);
  }

  function advance() {
    const chk = lesson.checks.find(c => c.after === idx && !checksDone.has(idx));
    if (chk) { pause(); midCheck(chk.q); return; }
    if (idx + 1 < scenes.length) show(idx + 1);
    else finish();
  }

  function pause() {
    playing = false;
    token++;
    clearTimeout(timer);
    hush();
    ov.classList.add('paused');
    ov.querySelector('.play')!.innerHTML = icon('play', 28);
  }
  function play() {
    playing = true;
    ov.classList.remove('paused');
    ov.querySelector('.play')!.innerHTML = icon('pause', 28);
    show(idx);
  }

  function midCheck(q: Question) {
    if (ov.querySelector('.qa')) return;
    askCard(q, {
      title: 'Quick check!',
      mustBeRight: true,
      onAnswer: right => { if (!right) firstTry = false; },
      onDone: () => { checksDone.add(idx); playing = true; ov.classList.remove('paused'); ov.querySelector('.play')!.innerHTML = icon('pause', 28); advance(); },
      host: ov,
    });
  }

  function finish() {
    const stars = firstTry ? 3 : 2;
    complete(lesson.id, stars, 10, 25);
    close();
    resultModal({ title: 'Lesson done!', stars, pearls: 10, xp: 25, mood: 'happy' });
  }

  function close() {
    clearTimeout(timer);
    hush();
    document.removeEventListener('keydown', onKey);
    ov.remove();
    render();
  }

  function onKey(e: KeyboardEvent) {
    if (ov.querySelector('.qa')) return;
    if (e.key === ' ') { e.preventDefault(); playing ? pause() : play(); }
    if (e.key === 'ArrowRight') skipNext();
    if (e.key === 'ArrowLeft') show(Math.max(0, idx - 1));
    if (e.key === 'Escape') close();
  }
  function skipNext() {
    // Never skip past an unanswered check.
    const chk = lesson.checks.find(c => c.after === idx && !checksDone.has(idx));
    if (chk) { pause(); midCheck(chk.q); return; }
    if (idx + 1 < scenes.length) show(idx + 1); else finish();
  }
  document.addEventListener('keydown', onKey);

  ov.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-p]');
    if (!t) return;
    const p = t.dataset.p;
    if (ov.querySelector('.qa')) return;
    if (p === 'close') close();
    if (p === 'toggle') playing ? pause() : play();
    if (p === 'prev') { show(Math.max(0, idx - 1)); }
    if (p === 'next') skipNext();
    if (p === 'sound') {
      speechOn = !speechOn;
      localStorage.setItem('mq-speech', speechOn ? 'on' : 'off');
      t.innerHTML = icon(speechOn ? 'sound' : 'mute');
      if (playing) show(idx);
    }
  });

  show(0);
}

// ---------- real video lessons (YouTube or video file) with timed checks ----------
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let ytReady: Promise<void> | null = null;
function loadYT(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  return (ytReady ??= new Promise<void>((res, rej) => {
    const fail = () => { ytReady = null; document.getElementById('yt-api')?.remove(); rej(new Error('yt')); };
    const t = setTimeout(fail, 12000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(t); res(); };
    const sc = document.createElement('script');
    sc.id = 'yt-api'; sc.src = 'https://www.youtube.com/iframe_api';
    sc.onerror = () => { clearTimeout(t); fail(); };
    document.head.append(sc);
  }));
}
// Video titles without channel junk ("Amino acid structure | MCAT | Khan Academy" -> "Amino acid structure").
const vt = (t: string) => t.split(' | ')[0].trim();
const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

type VP = { time(): number; dur(): number; play(): void; pause(): void; seek(t: number): void; kill(): void };

function playVideoLesson(lesson: Lesson) {
  const vids = lesson.videos!;
  let vi = 0, reached = 0, firstTry = true, poll = 0, placeT = 0, closed = false, gen = 0, atEnd = false, holdUntil = 0;
  let player: VP | null = null;
  let done = new Set<number>();
  // Saved progress: which video, where in it, answered checks and their markers.
  const vp = ((save.vprog ??= {})[lesson.id] ??= { vi: 0, reached: 0, t: 0, done: {}, marks: {} });
  reached = vp.reached;
  const keep = () => { vp.vi = vi; vp.reached = Math.max(vp.reached, reached); if (player) vp.t = player.time(); vp.done[vi] = [...done]; persist(); };
  let lastKeep = 0;
  const ov = h(`<div class="overlay player vplayer">
    <div class="player-top">
      <button class="icon-btn" data-v="close" aria-label="Close">${icon('back')}</button>
      <div class="ptitle"><b>${esc(lesson.title)}</b></div>
      <div class="qcount vcount"></div>
    </div>
    <div class="vframe"><div class="vhost"></div></div>
    <div class="vbar"><i></i></div>
    <div class="vmeta"><b class="vtitle"></b></div>
    <div class="vlist"></div>
  </div>`);
  document.body.append(ov);
  const host = ov.querySelector<HTMLElement>('.vhost')!;

  const dropCards = () => ov.querySelectorAll<any>('.qa').forEach(c => { c._off?.(); c.remove(); });
  const stop = () => { gen++; clearInterval(poll); clearTimeout(placeT); try { player?.kill(); } catch { /* already gone */ } player = null; dropCards(); };
  const close = () => { if (closed) return; keep(); closed = true; stop(); ov.remove(); render(); };
  ov.querySelector('[data-v="close"]')!.addEventListener('click', close);

  const drawList = () => {
    ov.querySelector('.vlist')!.innerHTML = vids.map((v, k) => `<button class="vitem ${k === vi ? 'on' : ''} ${k < reached || (k === reached && k !== vi && k < vi) ? 'seen' : ''}" data-k="${k}" ${k > reached ? 'disabled' : ''}>
      <span class="vno">${k < reached ? '✓' : k + 1}</span><span><b>${esc(vt(v.title))}</b></span></button>`).join('');
    ov.querySelectorAll<HTMLButtonElement>('.vitem').forEach(b => b.addEventListener('click', () => { const k = Number(b.dataset.k); if (k <= reached && k !== vi) load(k); }));
  };

  const marks = vp.marks;
  const ask = (v: Video, ci: number) => {
    if (ov.querySelector('.qa')) return;
    player?.pause();
    const g = gen;
    askCard(v.checks[ci].q, {
      title: 'Quick check!', sub: `at ${fmt(v.checks[ci].at)}`, mustBeRight: true, host: ov,
      onAnswer: r => {
        if (!r) firstTry = false;
        // Marker: tick if right first try, slime if missed.
        marks[`${vi}:${ci}`] = r ? 'ok' : 'slime';
        const em = ov.querySelectorAll<HTMLElement>('.vbar em')[ci];
        if (em) { em.className = r ? 'ok' : 'slime'; em.innerHTML = r ? '✓' : slime(18); }
        const qid = v.checks[ci].q.id;
        if (r && !(save.paid ??= []).includes(qid)) {
          save.paid.push(qid);
          const from = ov.querySelector<HTMLElement>('.qa .choice.right') ?? ov;
          setTimeout(() => pearlBurst(3, (ov.querySelector('.qa .choice.right') as HTMLElement) ?? from), 60);
        }
      },
      onDone: () => {
        if (g !== gen) return;
        done.add(ci); keep();
        if (atEnd) ended(); else { holdUntil = Date.now() + 1200; player?.play(); }
      },
    });
  };

  const tick = () => {
    if (!player || closed || ov.querySelector('.qa') || Date.now() < holdUntil) return;
    const v = vids[vi], s0 = v.start ?? 0, t = player.time(), dur = (v.end ?? player.dur()) - s0;
    if (Date.now() - lastKeep > 3000) { lastKeep = Date.now(); keep(); }
    if (dur > 0) (ov.querySelector('.vbar i') as HTMLElement).style.width = `${Math.max(0, Math.min(100, ((t - s0) / dur) * 100))}%`;
    // First unanswered check we've reached (or skipped past) stops the video.
    const ci = v.checks.findIndex((c, k) => !done.has(k) && t >= c.at);
    if (ci >= 0) { if (t > v.checks[ci].at + 3) { player.seek(v.checks[ci].at); holdUntil = Date.now() + 800; } ask(v, ci); }
  };

  function ended() {
    if (closed) return;
    atEnd = true;
    const v = vids[vi];
    const left = v.checks.findIndex((_, k) => !done.has(k));
    if (left >= 0) { ask(v, left); return; }
    if (vi + 1 < vids.length) load(vi + 1);
    else finish();
  }

  const finish = () => {
    const stars = firstTry ? 3 : 2;
    const first = !save.stars[lesson.id];
    complete(lesson.id, stars, 10, 25);
    close();
    resultModal({ title: 'Lesson done!', stars, pearls: first ? 10 : 0, xp: first ? 25 : 3, mood: 'happy' });
  };

  const failed = (v: Video) => {
    host.innerHTML = `<div class="vfail"><b>Video won't load.</b><small>Check your internet, then try again.</small>
      <button class="btn pink sm" data-r>Try again</button>${v.src.startsWith('yt:') ? `<a class="muted" target="_blank" rel="noopener" href="https://youtu.be/${esc(v.src.slice(3))}">Open on YouTube</a>` : ''}</div>`;
    host.querySelector('[data-r]')!.addEventListener('click', () => load(vi));
  };

  async function load(k: number) {
    stop();
    const g = gen;
    const resume = k === vp.vi && vp.t > 0 ? vp.t : 0;
    vi = k; reached = Math.max(reached, k); done = new Set(vp.done[k] ?? []); atEnd = false; holdUntil = 0;
    const v = vids[k];
    if (!resume) { vp.vi = k; vp.t = 0; }
    ov.querySelector('.vtitle')!.textContent = vt(v.title);
    ov.querySelector('.vcount')!.textContent = `Video ${k + 1} of ${vids.length}`;
    (ov.querySelector('.vbar') as HTMLElement).innerHTML = '<i></i>' + v.checks.map((c, ci) => { const m = marks[`${k}:${ci}`]; return `<em class="${m ?? ''}" style="visibility:hidden" data-at="${c.at}">${m === 'ok' ? '✓' : m === 'slime' ? slime(18) : '?'}</em>`; }).join('');
    drawList();
    host.innerHTML = '<div id="ytslot"></div>';
    let p: VP;
    try {
      if (v.src.startsWith('yt:')) {
        await loadYT();
        if (g !== gen) return;
        p = await new Promise<VP>((res, rej) => {
          const to = setTimeout(() => rej(new Error('ready')), 15000);
          const yt = new window.YT.Player('ytslot', {
            videoId: v.src.slice(3), width: '100%', height: '100%',
            playerVars: { playsinline: 1, rel: 0, modestbranding: 1, start: Math.floor(Math.max(resume, v.start ?? 0)), ...(v.end ? { end: v.end } : {}) },
            events: {
              onReady: () => { clearTimeout(to); res({ time: () => yt.getCurrentTime?.() ?? 0, dur: () => yt.getDuration?.() ?? 0, play: () => yt.playVideo(), pause: () => yt.pauseVideo(), seek: t => yt.seekTo(t, true), kill: () => yt.destroy() }); },
              onError: () => { clearTimeout(to); rej(new Error('yt')); },
              onStateChange: (e: any) => { if (e.data === 0 && g === gen) ended(); },
            },
          });
          if (g !== gen) { clearTimeout(to); yt.destroy?.(); }
        });
      } else {
        const el = h<HTMLVideoElement>(`<video src="${esc(v.src)}" controls playsinline preload="metadata"></video>`);
        host.innerHTML = ''; host.append(el);
        if (resume || v.start) el.currentTime = Math.max(resume, v.start ?? 0);
        let fired = false;
        const end = () => { if (!fired && g === gen) { fired = true; ended(); } };
        el.addEventListener('ended', end);
        el.addEventListener('timeupdate', () => { if (v.end && el.currentTime >= v.end) { el.pause(); end(); } });
        el.addEventListener('seeking', () => (fired = false));
        el.addEventListener('error', () => { if (g === gen) failed(v); });
        p = { time: () => el.currentTime, dur: () => el.duration || 0, play: () => void el.play().catch(() => {}), pause: () => el.pause(), seek: t => (el.currentTime = t), kill: () => { el.pause(); el.removeAttribute('src'); el.load(); } };
      }
    } catch {
      if (g === gen) failed(v);
      return;
    }
    if (g !== gen) { p.kill(); return; }
    player = p;
    // Place check markers once duration is known (gives up after ~20s).
    let tries = 0;
    const place = () => {
      if (g !== gen) return;
      const D = (v.end ?? player?.dur() ?? 0) - (v.start ?? 0);
      if (D <= 0) { if (++tries < 50) placeT = window.setTimeout(place, 400); return; }
      ov.querySelectorAll<HTMLElement>('.vbar em').forEach(e => { e.style.left = `${((Number(e.dataset.at) - (v.start ?? 0)) / D) * 100}%`; e.style.visibility = ''; });
    };
    place();
    poll = window.setInterval(tick, 250);
  }
  load(Math.min(vp.vi, vids.length - 1));
}

// ---------- question card (shared by checks, quizzes, slimes) ----------
type AskOpts = {
  title: string;
  sub?: string;
  mustBeRight?: boolean;
  onAnswer: (right: boolean, pick: number) => void;
  review?: { pick: number };
  onDone: () => void;
  host?: HTMLElement;
  slimeArt?: string;
};

function askCard(q: Question, o: AskOpts) {
  const order = shuffle(q.choices.map((_, i) => i));
  const card = h(`<div class="qa">
    <div class="ask-card">
      <div class="ask-head">${o.slimeArt ?? mascot(54, 'wow')}<div><b>${esc(o.title)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</div></div>
      <p class="stem">${esc(q.stem)}</p>
      <div class="choices">${order.map((ci, k) => `<button class="choice" data-c="${ci}"><span class="key">${'ABCD'[k]}</span><span>${esc(q.choices[ci])}</span></button>`).join('')}</div>
      <div class="feedback" hidden></div>
    </div>
  </div>`);
  (o.host ?? document.body).append(card);
  let first = true;
  let locked = false;

  const choose = (btn: HTMLButtonElement) => {
    if (locked || btn.disabled) return;
    const c = Number(btn.dataset.c);
    const right = c === q.answer;
    if (first && !o.review) { recordAnswer(q.id, chapter.id, right); o.onAnswer(right, c); persist(); }
    first = false;
    const fb = card.querySelector<HTMLElement>('.feedback')!;
    fb.hidden = false;
    if (right) {
      locked = true;
      btn.classList.add('right');
      card.querySelectorAll<HTMLButtonElement>('.choice').forEach(b => (b.disabled = true));
      fb.className = 'feedback good';
      fb.innerHTML = `<b>Yes! 🎉</b> ${esc(q.explain)}<button class="btn pink next">Continue</button>`;
    } else if (o.mustBeRight) {
      btn.classList.add('wrong');
      btn.disabled = true;
      fb.className = 'feedback bad';
      fb.innerHTML = `<b>Not quite.</b> A slime appeared! ${SI} Try again.`;
      card.querySelector('.ask-card')!.classList.remove('shake');
      void (card.querySelector('.ask-card') as HTMLElement).offsetWidth;
      card.querySelector('.ask-card')!.classList.add('shake');
      return;
    } else {
      locked = true;
      btn.classList.add('wrong');
      card.querySelectorAll<HTMLButtonElement>('.choice').forEach(b => {
        b.disabled = true;
        if (Number(b.dataset.c) === q.answer) b.classList.add('right');
      });
      fb.className = 'feedback bad';
      fb.innerHTML = `<b>Not quite. ${SI}</b> ${esc(q.explain)}<button class="btn pink next">Continue</button>`;
      card.querySelector('.ask-card')!.classList.add('shake');
    }
    const next = fb.querySelector<HTMLButtonElement>('.next')!;
    next.focus();
    next.addEventListener('click', () => { document.removeEventListener('keydown', onKey); card.remove(); o.onDone(); });
  };

  const onKey = (e: KeyboardEvent) => {
    const k = 'abcd1234'.indexOf(e.key.toLowerCase());
    if (k < 0 || locked) return;
    const btn = card.querySelectorAll<HTMLButtonElement>('.choice')[k % 4];
    if (btn) choose(btn);
  };
  document.addEventListener('keydown', onKey);
  (card as any)._off = () => document.removeEventListener('keydown', onKey);
  card.querySelectorAll<HTMLButtonElement>('.choice').forEach(b => b.addEventListener('click', () => choose(b)));
  if (o.review) { const b = card.querySelector<HTMLButtonElement>(`.choice[data-c="${o.review.pick}"]`); if (b) { choose(b); card.querySelector('.ask-card')!.classList.remove('shake'); } }
}

// ---------- quizzes, boss, slime review ----------
type QuizRun = { id: string; title: string; questions: Question[]; mode: 'quiz' | 'boss' | 'slimes' };

function runQuiz(run: QuizRun) {
  // Quizzes and the boss resume mid-run (same order, same score).
  const keepRun = run.mode !== 'slimes';
  const qp = keepRun ? (save.qprog ??= {})[run.id] : undefined;
  const saved = qp && qp.order.map(id => run.questions.find(q => q.id === id)).filter((q): q is Question => !!q);
  const resumed = !!saved && saved.length === run.questions.length && Object.keys(qp!.ans ?? {}).length < saved.length && qp!.i < saved.length;
  const qs = resumed ? saved! : run.mode === 'slimes' ? run.questions : shuffle(run.questions);
  let i = resumed ? qp!.i : 0, right = resumed ? qp!.right : 0;
  const ans: Record<number, { pick: number; ok: boolean }> = resumed ? { ...(qp!.ans ?? {}) } : {};
  const keep = () => { if (keepRun) { save.qprog![run.id] = { order: qs.map(q => q.id), i, right, ans }; persist(); } };
  const clearRun = () => { if (keepRun && save.qprog) { delete save.qprog[run.id]; persist(); } };
  keep();
  if (resumed && Object.keys(ans).length) setTimeout(() => toast(`Picking up at question ${i + 1} 📌`), 300);
  const boss = run.mode === 'boss';
  const ov = h(`<div class="overlay quizov ${run.mode}">
    <div class="player-top">
      <button class="icon-btn" data-q="close" aria-label="Close">${icon('close')}</button>
      <div class="ptitle"><small>${boss ? '👑 Boss test' : run.mode === 'slimes' ? SI + ' Slime fight' : '📝 Quiz'}</small><b>${esc(run.title)}</b></div>
      <div class="qcount"></div>
    </div>
    <div class="qbar"><i></i></div>
    ${boss ? `<div class="boss-hp"><div class="boss-art">${slime(110, true)}</div><div class="hp"><i></i></div></div>` : ''}
    <div class="qbody">
      <div class="qlist">${qs.map((_, k) => `<button class="qdot" data-go="${k}">${k + 1}</button>`).join('')}</div>
      <div class="qmain">
        <div class="qhost"></div>
        <div class="qnavrow">
          <button class="qnav prev" data-nav="-1">${icon('back', 20)}<span>Back</span></button>
          <button class="qnav next" data-nav="1"><span>Next</span>${icon('back', 20)}</button>
        </div>
      </div>
    </div>
  </div>`);
  document.body.append(ov);
  const host = ov.querySelector<HTMLElement>('.qhost')!;
  ov.querySelector('[data-q="close"]')!.addEventListener('click', () => { if (keepRun || confirm('Leave this slime fight?')) { ov.querySelectorAll<any>('.qa').forEach(c => c._off?.()); ov.remove(); render(); } });

  const go = (k: number) => {
    if (k < 0 || k >= qs.length || k === i) return;
    host.querySelectorAll<any>('.qa').forEach(c => { c._off?.(); c.remove(); });
    i = k; keep(); step();
  };
  ov.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-go],[data-nav]');
    if (!t) return;
    go(t.dataset.go ? Number(t.dataset.go) : i + Number(t.dataset.nav));
  });
  const nextOpen = () => { for (let d = 1; d <= qs.length; d++) { const k = (i + d) % qs.length; if (!ans[k]) return k; } return -1; };
  const step = () => {
    const done = Object.keys(ans).length;
    ov.querySelector('.qcount')!.textContent = `${i + 1} / ${qs.length}`;
    (ov.querySelector('.qbar i') as HTMLElement).style.width = `${(done / qs.length) * 100}%`;
    ov.querySelectorAll<HTMLElement>('.qdot').forEach((d, k) => { d.className = `qdot ${ans[k] ? (ans[k].ok ? 'ok' : 'bad') : ''} ${k === i ? 'cur' : ''}`; });
    (ov.querySelector('.qnav.prev') as HTMLButtonElement).disabled = i === 0;
    (ov.querySelector('.qnav.next') as HTMLButtonElement).disabled = i === qs.length - 1;
    if (boss) (ov.querySelector('.hp i') as HTMLElement).style.width = `${100 - (right / qs.length) * 100}%`;
    const q = qs[i];
    const s = run.mode === 'slimes' ? save.slimes[q.id] : undefined;
    askCard(q, {
      title: run.mode === 'slimes' ? (s && isArch(s) ? 'Archnemesis!' : 'Wild slime!') : `Question ${i + 1}`,
      sub: run.mode === 'slimes' && s ? `Missed ${s.misses}× · ${s.streak}/2 hits to pop` : undefined,
      slimeArt: run.mode === 'slimes' ? slime(54, !!s && isArch(s)) : undefined,
      host,
      review: ans[i],
      onAnswer: (r, pick) => {
        if (r) right++;
        ans[i] = { pick, ok: r }; keep();
        const d = ov.querySelectorAll<HTMLElement>('.qdot')[i]; if (d) d.classList.add(r ? 'ok' : 'bad');
        (ov.querySelector('.qbar i') as HTMLElement).style.width = `${(Object.keys(ans).length / qs.length) * 100}%`;
        if (boss) {
          const art = ov.querySelector('.boss-art')!;
          art.classList.remove('hit', 'taunt'); void (art as HTMLElement).offsetWidth;
          art.classList.add(r ? 'hit' : 'taunt');
          (ov.querySelector('.hp i') as HTMLElement).style.width = `${100 - (right / qs.length) * 100}%`;
        }
      },
      onDone: () => { const k = nextOpen(); if (k < 0) end(); else { i = k; keep(); step(); } },
    });
  };

  const end = () => {
    ov.remove(); clearRun();
    const pct = right / qs.length;
    if (run.mode === 'slimes') {
      save.xp += right * 5; persist();
      resultModal({ title: 'Slime fight over!', stars: 0, pearls: 0, xp: right * 5, mood: 'happy', note: `${right} / ${qs.length} hits. Slimes pop after 2 hits in a row.` });
      return;
    }
    const pass = pct >= 0.7;
    const stars = pct >= 0.9 ? 3 : pct >= 0.8 ? 2 : pass ? 1 : 0;
    if (pass) {
      const pearls = boss ? 50 : 15, xp = boss ? 120 : 40;
      complete(run.id, stars, pearls, xp);
      resultModal({ title: boss ? 'Boss defeated! 👑' : 'Quiz cleared!', stars, pearls, xp, mood: 'happy', note: `${right} / ${qs.length} correct${boss ? '. Chapter 1A complete!' : ''}` });
    } else {
      resultModal({ title: 'So close!', stars: 0, pearls: 0, xp: 0, mood: 'sad', note: `${right} / ${qs.length} correct. You need 70% to pass. Missed ones became slimes.`, retry: () => runQuiz(run) });
    }
  };
  step();
}

function openHelp() {
  const ov = h(`<div class="overlay sheet-ov"><div class="sheet">
    <div class="sheet-head"><b>☁️ Sync</b><button class="icon-btn" data-s="close" aria-label="Close">${icon('close')}</button></div>
    <p class="muted">Your progress saves to the cloud by itself${syncState === 'err' ? ' (offline right now, it will retry)' : ''}.</p>
    ${accountName() ? `<p class="muted">Signed in as <b>${esc(accountName()!)}</b>. Use the same name + PIN on any device.</p>` : `<p class="muted"><b>Never lose progress:</b> pick a name and a 6-digit PIN. Type the same pair on your phone or PC (or after wiping the browser) and your save comes back.</p>
    <div class="login"><input class="lname" placeholder="Name" maxlength="24" autocomplete="username"><input class="lpin" placeholder="PIN" inputmode="numeric" maxlength="12" type="password" autocomplete="current-password"></div>
    <button class="btn pink wide" data-s="login">🔐 Save my progress</button>`}
    <button class="btn mint wide" data-s="copy">🔗 Copy sync link</button>
  </div></div>`);
  document.body.append(ov);
  ov.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-s]')?.dataset.s;
    if (t === 'close' || e.target === ov) ov.remove();
    if (t === 'login') {
      const n = ov.querySelector<HTMLInputElement>('.lname')!.value, pin = ov.querySelector<HTMLInputElement>('.lpin')!.value;
      if (n.trim().length < 2 || !/^\d{6,12}$/.test(pin)) { toast('Name 2+ letters, PIN 6+ digits'); return; }
      login(n, pin).then(res => {
        if (res === 'error') toast('Could not reach the cloud. Try again.');
        else { toast(res === 'loaded' ? 'Welcome back! Loading your save ☁️' : 'Progress saved to your name ☁️'); setTimeout(() => location.reload(), 900); }
      });
    }
    if (t === 'copy') navigator.clipboard.writeText(syncLink()).then(() => toast('Link copied 📋'), () => prompt('Copy this link:', syncLink()));
  });
}

function openSlimes() {
  const list = Object.entries(save.slimes).sort((a, b) => b[1].misses - a[1].misses);
  const ov = h(`<div class="overlay sheet-ov"><div class="sheet">
    <div class="sheet-head"><b>${SI} Slime Swamp</b><button class="icon-btn" data-s="close" aria-label="Close">${icon('close')}</button></div>
    <p class="muted">Every missed question turns into a slime. Hit it twice in a row to pop it. Miss it 3 times and it becomes an Archnemesis.</p>
    <div class="slime-stats"><span>Wild: <b>${list.length}</b></span><span>Archnemeses: <b>${list.filter(([, s]) => isArch(s)).length}</b></span><span>Popped: <b>${save.popped}</b></span></div>
    <div class="slime-grid">${list.length ? list.map(([qid, s]) => {
      const q = findQ(qid);
      return `<div class="slime-card ${isArch(s) ? 'arch' : ''}">${slime(56, isArch(s))}<div><small>${isArch(s) ? 'ARCHNEMESIS · ' : ''}missed ${s.misses}×</small><p>${esc((q?.stem ?? qid).slice(0, 90))}${(q?.stem.length ?? 0) > 90 ? '…' : ''}</p></div></div>`;
    }).join('') : `<div class="empty">${mascot(90)}<p>No slimes. The meadow is peaceful.</p></div>`}</div>
    ${list.length ? `<button class="btn pink wide" data-s="fight">⚔️ Fight ${Math.min(10, list.length)} slimes</button>` : ''}
  </div></div>`);
  document.body.append(ov);
  ov.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-s]');
    if (e.target === ov || t?.dataset.s === 'close') { ov.remove(); return; }
    if (t?.dataset.s === 'fight') {
      ov.remove();
      const now = Date.now();
    const pick = [...list].sort((a, b) => (a[1].due <= now ? 0 : 1) - (b[1].due <= now ? 0 : 1));
    const qs = pick.slice(0, 10).map(([id]) => findQ(id)).filter((q): q is Question => !!q);
      runQuiz({ id: 'slimes', title: 'Slime Swamp', questions: qs, mode: 'slimes' });
    }
  });
}

// ---------- rewards ----------
function complete(id: string, stars: number, pearls: number, xp: number) {
  const prev = save.stars[id] ?? 0;
  save.stars[id] = Math.max(prev, stars);
  if (!prev) { save.pearls += pearls; save.xp += xp; } else { save.xp += Math.round(xp / 10); }
  persist();
}

function resultModal(r: { title: string; stars: number; pearls: number; xp: number; mood: 'happy' | 'sad'; note?: string; retry?: () => void }) {
  const ov = h(`<div class="overlay modal-ov"><div class="modal pop">
    ${mascot(110, r.mood === 'sad' ? 'sad' : 'happy')}
    <h2>${esc(r.title)}</h2>
    ${r.stars ? `<div class="big-stars">${[0, 1, 2].map(k => `<span style="animation-delay:${0.2 + k * 0.25}s">${star(44, k < r.stars)}</span>`).join('')}</div>` : ''}
    ${r.note ? `<p class="muted">${esc(r.note)}</p>` : ''}
    <div class="rewards">${r.pearls ? `<span class="pill">${pearl(22)} +${r.pearls}</span>` : ''}<span class="pill">⭐ +${r.xp} XP</span></div>
    <div class="modal-btns">${r.retry ? '<button class="btn mint" data-m="retry">Try again</button>' : ''}<button class="btn pink" data-m="ok">Back to map</button></div>
  </div></div>`);
  document.body.append(ov);
  ov.querySelector<HTMLElement>('[data-m="ok"]')!.focus();
  ov.addEventListener('click', e => {
    const m = (e.target as HTMLElement).closest<HTMLElement>('[data-m]')?.dataset.m;
    if (!m) return;
    ov.remove();
    render();
    if (m === 'retry') r.retry?.();
  });
}

// ---------- outfit shop ----------
function openOutfits(slot: Slot = 'hat') {
  const again = !!document.querySelector('.outfit-ov');
  document.querySelector('.outfit-ov')?.remove();
  const items = ITEMS.filter(i => i.slot === slot);
  const ov = h(`<div class="overlay sheet-ov outfit-ov ${again ? 'still' : ''}"><div class="sheet">
    <div class="sheet-head"><b>👗 Outfits</b><div class="pill pearls small">${pearl(20)}<b>${save.pearls}</b></div><button class="icon-btn" data-o="close" aria-label="Close">${icon('close')}</button></div>
    <div class="dress">${mascot(150)}</div>
    <div class="otabs">${SLOTS.map(s => `<button class="tab ${s.id === slot ? 'on' : ''}" data-tab="${s.id}">${s.label}</button>`).join('')}</div>
    <div class="ogrid">${items.map(it => {
      const own = save.owned.includes(it.id), on = save.wear[it.slot] === it.id;
      const preview = mascot(84, 'happy', { [it.slot]: it.id });
      const btn = on ? `<button class="btn mint sm" data-take="${it.id}">Take off</button>`
        : own ? `<button class="btn pink sm" data-wear="${it.id}">Wear</button>`
        : `<button class="btn pink sm" data-buy="${it.id}" ${!UNLOCK && save.pearls < it.price ? 'disabled' : ''}>${pearl(16)} ${UNLOCK ? 'Free' : it.price}</button>`;
      return `<div class="ocard ${on ? 'on' : ''}">${preview}<b>${esc(it.name)}</b>${btn}</div>`;
    }).join('')}</div>
    <p class="muted center">Earn pearls by clearing new lessons, quizzes and slimes.</p>
  </div></div>`);
  document.body.append(ov);
  ov.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-o],[data-tab],[data-buy],[data-wear],[data-take]');
    if (e.target === ov || t?.dataset.o === 'close') { ov.remove(); render(); return; }
    if (!t) return;
    if (t.dataset.tab) return openOutfits(t.dataset.tab as Slot);
    const it = itemById(t.dataset.buy ?? t.dataset.wear ?? t.dataset.take)!;
    if (t.dataset.buy) {
      if (!UNLOCK && save.pearls < it.price) return;
      if (!UNLOCK) save.pearls -= it.price; save.owned.push(it.id); save.wear[it.slot] = it.id;
      toast(`Got the ${it.name}! ✨`);
    } else if (t.dataset.wear) save.wear[it.slot] = it.id;
    else delete save.wear[it.slot];
    persist(); setWear(save.wear); openOutfits(slot);
  });
}

// Repaint the world's own colors for the time of day (lamp light stays bright).
const KEEP = new Set(['#fff3a6', '#ffe9a0', '#ffd27a', '#ffc060']);
let phase = '';
function phaseSvg(svg: string): string {
  if (phase === 'afternoon') return svg;
  const m = phase === 'night' ? [0.32, 0.36, 0.5, 18, 22, 62] : phase === 'evening' ? [0.98, 0.78, 0.76, 18, 4, 18] : [1, 0.96, 0.86, 6, 4, 0];
  return svg.replace(/#([0-9a-f]{6})\b/gi, (hex, h) => {
    if (KEEP.has(hex.toLowerCase())) return hex;
    const n = parseInt(h, 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, k) => Math.min(255, Math.round(v * m[k] + m[k + 3])));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  });
}
function dayPhase() {
  const h = new Date().getHours();
  const p = new URL(location.href).searchParams.get('time') || (h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'afternoon' : h >= 17 && h < 20 ? 'evening' : 'night');
  const cl = document.body.classList;
  if (!cl.contains('t-' + p)) { cl.remove('t-morning', 't-afternoon', 't-evening', 't-night'); cl.add('t-' + p); }
  if (p !== phase) { const first = !phase; phase = p; if (!first) render(); }
}
dayPhase(); setInterval(dayPhase, 60_000);
render();
void pullCloud(() => { document.querySelectorAll(".overlay").forEach(o => o.remove()); render(); toast("Progress synced ☁️"); });
let lastW = innerWidth;
window.addEventListener('resize', () => { if (innerWidth === lastW || document.querySelector('.overlay')) return; lastW = innerWidth; render(); });
function hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
