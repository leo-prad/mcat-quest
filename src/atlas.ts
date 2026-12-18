// MCAT Atlas: the whole exam as 4 islands. Zoom out = worlds, zoom in = zones, zoom more = levels.
import { UNLOCK } from './state';
type Zone = { id: string; name: string; icon: string };
type World = { name: string; section: string; x: number; y: number; land: string; land2: string; zones: Zone[] };

const z = (id: string, name: string, icon: string): Zone => ({ id, name, icon });
export const WORLDS: World[] = [
  { name: 'Cell Meadow', section: 'Bio/Biochem', x: 420, y: 330, land: '#bfe8a8', land2: '#f7c6d4', zones: [
    z('1A', 'Proteins', '🌷'), z('1B', 'Genes to Proteins', '🧬'), z('1C', 'Heredity', '🌳'), z('1D', 'Metabolism', '🔥'),
    z('2A', 'Cells & Tissues', '🍄'), z('2B', 'Microbes & Viruses', '🦠'), z('2C', 'Cell Division', '🌱'),
    z('3A', 'Nerves & Hormones', '⚡'), z('3B', 'Organ Systems', '🫀')] },
  { name: 'Spark Peaks', section: 'Chem/Phys', x: 1180, y: 300, land: '#ffe2b0', land2: '#f5b98a', zones: [
    z('4A', 'Motion & Forces', '🏹'), z('4B', 'Fluids', '💧'), z('4C', 'Circuits', '🔋'), z('4D', 'Light & Sound', '🔦'),
    z('4E', 'Atoms', '⚛️'), z('5A', 'Water & Solutions', '🧪'), z('5B', 'Molecules', '🔗'), z('5C', 'Separations', '⚗️'),
    z('5D', 'Biomolecules', '🧫'), z('5E', 'Thermo & Kinetics', '🌡️')] },
  { name: 'Mindful Village', section: 'Psych/Soc', x: 440, y: 860, land: '#d9ccf5', land2: '#b9a5ea', zones: [
    z('6A', 'Senses', '👀'), z('6B', 'Perception', '🧠'), z('6C', 'Responding', '💬'), z('7A', 'Individual Behavior', '🧍'),
    z('7B', 'Social Processes', '👥'), z('7C', 'Attitudes', '💭'), z('8A', 'Self-Identity', '🪞'), z('8B', 'Social Thinking', '🤔'),
    z('8C', 'Social Interactions', '🤝'), z('9A', 'Social Structure', '🏛️'), z('9B', 'Demographics', '📊'), z('10A', 'Inequality', '⚖️')] },
  { name: 'Story Cove', section: 'CARS', x: 1160, y: 850, land: '#c8ecf5', land2: '#8fd0e6', zones: [
    z('C1', 'Comprehension', '📖'), z('C2', 'Reasoning Within', '🔍'), z('C3', 'Reasoning Beyond', '🧭'), z('C4', 'Passage Practice', '📜')] },
];

let VW = 1600, VH = 1180;
const R = 270;

function blob(cx: number, cy: number, r: number, seed: number): string {
  const pts: string[] = [];
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = r * (0.86 + 0.14 * Math.sin(a * 3 + seed) + 0.06 * Math.cos(a * 5 + seed * 2));
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr * 0.82).toFixed(1)}`);
  }
  // Smooth closed curve through points (midpoint quadratic).
  const P = pts.map(p => p.split(' ').map(Number));
  let d = '';
  for (let i = 0; i < N; i++) {
    const p = P[i], q = P[(i + 1) % N];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    d += i === 0 ? `M${m[0]} ${m[1]}` : ` Q${p[0]} ${p[1]} ${m[0]} ${m[1]}`;
  }
  const p0 = P[0], m0 = [(P[N - 1][0] + p0[0]) / 2, (P[N - 1][1] + p0[1]) / 2];
  return d + ` Q${p0[0]} ${p0[1]} ${m0[0]} ${m0[1]}Z`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function openAtlas(opts: { levels: boolean[]; current: string; onZone: (id: string) => void; toast: (m: string) => void }) {
  // Phone (portrait): islands in one column. PC: 2 x 2.
  const portrait = innerHeight > innerWidth;
  const grid = portrait ? WORLDS.map((_, i) => [320, 330 + (3 - i) * 640]) : [[440, 860], [1160, 850], [1180, 300], [420, 330]];
  WORLDS.forEach((w, i) => { w.x = grid[i][0]; w.y = grid[i][1]; });
  [VW, VH] = portrait ? [640, 4 * 640 + 60] : [1600, 1180];
  // The view box matches the screen shape; the camera pans over the content.
  const vw = VW, vh = Math.round(VW * (innerHeight / innerWidth));
  const curDone = opts.levels.filter(Boolean).length;
  const zonePct = (id: string) => (id === opts.current ? curDone / opts.levels.length : 0);
  const worldPct = (w: World) => w.zones.reduce((a, zz) => a + zonePct(zz.id), 0) / w.zones.length;
  const all = WORLDS.reduce((a, w) => a + worldPct(w), 0) / WORLDS.length;

  // Dashed travel route from each world to the next (bottom to top).
  const route = WORLDS.slice(1).map((w, i) => {
    const a = WORLDS[i], sway = portrait ? (i % 2 ? -420 : 420) : 0;
    const mx = (a.x + w.x) / 2 + sway, my = (a.y + w.y) / 2;
    const d = `M${a.x} ${a.y} Q${mx} ${my} ${w.x} ${w.y}`;
    return `<path d="${d}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity=".7"/>
      <path d="${d}" fill="none" stroke="#7a4f5a" stroke-width="8" stroke-dasharray="2 22" stroke-linecap="round" opacity="${i === 0 ? .9 : .55}"/>`;
  }).join('');
  const isles = WORLDS.map((w, wi) => {
    const open = wi === 0 || UNLOCK;
    const pct = worldPct(w);
    const k = w.zones.length;
    const tiles = w.zones.map((zz, j) => {
      const rr = (R - 62) * Math.sqrt((j + 0.6) / k), th = j * 2.4 + wi;
      const x = w.x + Math.cos(th) * rr, y = w.y + 10 + Math.sin(th) * rr * 0.78;
      const isCur = zz.id === opts.current, p = zonePct(zz.id);
      const dots = (isCur ? opts.levels : Array(6).fill(false)).map((d, i, arr) => {
        const a = -Math.PI / 2 + (i / arr.length) * Math.PI * 2;
        return `<circle cx="${(x + Math.cos(a) * 40).toFixed(1)}" cy="${(y + Math.sin(a) * 40).toFixed(1)}" r="4.2" fill="${d ? '#f48fae' : '#fff'}" stroke="#7a4f5a" stroke-width="1.4"/>`;
      }).join('');
      const ring = p > 0 ? `<circle cx="${x}" cy="${y}" r="30" fill="none" stroke="#f48fae" stroke-width="5" stroke-dasharray="${(p * 188.5).toFixed(1)} 200" transform="rotate(-90 ${x} ${y})" stroke-linecap="round"/>` : '';
      return `<g class="ztile ${isCur ? 'cur' : ''} ${open ? '' : 'locked'}" data-zone="${zz.id}" data-w="${wi}">
        <circle cx="${x}" cy="${y + 4}" r="30" fill="#000" opacity=".12"/>
        <circle cx="${x}" cy="${y}" r="30" fill="#fff8ef" stroke="#7a4f5a" stroke-width="3"/>${ring}
        <text x="${x}" y="${y + 1}" class="zi">${zz.icon}</text>
        <g class="zlabel"><text x="${x}" y="${y + 46}" class="zt">${zz.id} · ${esc(zz.name)}</text><text x="${x}" y="${y + 58}" class="zp">${Math.round(p * 100)}%${isCur ? ` · ${curDone}/${opts.levels.length} levels` : ''}</text></g>
        <g class="zdots">${dots}</g>
      </g>`;
    }).join('');
    const clouds = open ? '' : `<g class="iclouds">${[[-120, -70], [90, -110], [140, 60], [-60, 100], [0, -10]].map(([dx, dy], i) =>
      `<g><ellipse cx="${w.x + dx}" cy="${w.y + dy}" rx="80" ry="34" fill="#fff" opacity=".85"/></g>`).join('')}</g>`;
    return `<g class="isle ${open ? 'open' : 'locked'}" data-w="${wi}">
      <path d="${blob(w.x, w.y + 18, R + 6, wi * 1.7)}" fill="#7fc6e0" opacity=".5"/>
      <path d="${blob(w.x, w.y + 8, R, wi * 1.7)}" fill="#f6e3b8" stroke="#7a4f5a" stroke-width="4"/>
      <path d="${blob(w.x, w.y, R - 26, wi * 1.7)}" fill="${w.land}"/>
      <path d="${blob(w.x + 30, w.y - 20, R - 120, wi * 1.7 + 1)}" fill="${w.land2}" opacity=".55"/>
      ${tiles}${clouds}
      <g class="iname" transform="translate(${w.x} ${w.y - R * 0.82 - 20})">
<g class="inm">
        <rect x="-130" y="-26" width="260" height="52" rx="18" fill="#fff8ef" stroke="#7a4f5a" stroke-width="3"/>
        <text y="-3" class="it">${open ? '' : '🔒 '}${esc(w.name)}</text><text y="16" class="is">World ${wi + 1} · ${w.section} · ${Math.round(pct * 100)}%</text>
      </g></g>
    </g>`;
  }).join('');

  let waves = '';
  for (let i = 0; i < 46; i++) { const x = (i * 337) % VW, y = (i * 571) % VH; waves += `<path d="M${x} ${y} q12 -8 24 0 t24 0" class="wave" style="animation-delay:-${i % 5}s"/>`; }

  const ov = document.createElement('div');
  ov.className = 'overlay atlas-ov';
  ov.innerHTML = `
    <div class="atlas-head">
      <div><b>🗺️ MCAT Atlas</b><small>${Math.round(all * 100)}% of the whole MCAT</small></div>
      <button class="icon-btn" data-a="close" aria-label="Close">✕</button>
    </div>
    <div class="atlas lod0"><div class="cam"><svg viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}">${waves}${route}${isles}</svg></div></div>
    <div class="atlas-zoom"><button data-a="in" aria-label="Zoom in">＋</button><button data-a="out" aria-label="Zoom out">－</button></div>
    <p class="atlas-hint">Pinch or scroll to zoom. Tap an island.</p>`;
  document.body.append(ov);

  const svg = ov.querySelector<HTMLDivElement>('.atlas')!, cam = svg.querySelector<HTMLDivElement>('.cam')!;
  // Screen px per map unit (the view is vw map units wide).
  const u = () => svg.clientWidth / vw;
  let idle = 0, raf = 0, lod = '';
  let s = 1, tx = 0, ty = 0;
  const fit = Math.min(1, vh / VH, vw / VW);
  const MIN = fit * 0.9, MAX = 5;
  // Moves a GPU layer (no repaint while dragging); re-sharpens once input stops.
  const draw = (anim: boolean) => {
    raf = 0;
    const k = u();
    cam.style.willChange = 'transform';
    cam.style.transition = anim ? 'transform .45s cubic-bezier(.3,.8,.3,1)' : '';
    cam.style.transform = `translate3d(${tx * k}px, ${ty * k}px, 0) scale(${s * k})`;
    const z = s / Math.max(fit, .35), nl = z < 1.6 ? 'lod0' : z < 2.8 ? 'lod1' : 'lod2';
    if (nl !== lod) { svg.classList.remove('lod0', 'lod1', 'lod2'); svg.classList.add(nl); lod = nl; }
    clearTimeout(idle); idle = window.setTimeout(() => { cam.style.willChange = 'auto'; }, anim ? 600 : 220);
  };
  const apply = (anim = false) => { if (anim) { cancelAnimationFrame(raf); draw(true); } else if (!raf) raf = requestAnimationFrame(() => draw(false)); };
  const toSvg = (cx: number, cy: number) => {
    const r = svg.getBoundingClientRect(), k = u(); return { x: (cx - r.left) / k, y: (cy - r.top) / k };
  };
  const zoomAt = (px: number, py: number, ns: number, anim = false) => {
    ns = Math.max(MIN, Math.min(MAX, ns));
    tx = px - ((px - tx) * ns) / s; ty = py - ((py - ty) * ns) / s; s = ns; apply(anim);
  };
  const focus = (x: number, y: number, ns: number) => { s = ns; tx = vw / 2 - x * s; ty = vh / 2 - y * s; apply(true); };
  s = fit; tx = (vw - VW * s) / 2; ty = portrait ? Math.min(70 * (vw / innerWidth), vh - VH * s - 90 * (vw / innerWidth)) : Math.max((vh - VH * s) / 2, 70 * (vw / innerWidth)); apply();

  // Pointer pan + pinch.
  const pts = new Map<number, { x: number; y: number }>();
  let moved = 0, lastDist = 0;
  let downEl: Element | null = null;
  svg.addEventListener('pointerdown', e => { downEl = e.target as Element; svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; lastDist = 0; });
  svg.addEventListener('pointermove', e => {
    const prev = pts.get(e.pointerId); if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    if (pts.size === 1) {
      const a = toSvg(prev.x, prev.y), b = toSvg(cur.x, cur.y);
      tx += b.x - a.x; ty += b.y - a.y; moved += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y); apply();
    }
    pts.set(e.pointerId, cur);
    if (pts.size === 2) {
      const [p1, p2] = [...pts.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      if (lastDist) { const m = toSvg((p1.x + p2.x) / 2, (p1.y + p2.y) / 2); zoomAt(m.x, m.y, s * (dist / lastDist)); }
      lastDist = dist; moved = 99;
    }
  });
  const up = (e: PointerEvent) => { pts.delete(e.pointerId); lastDist = 0; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); const m = toSvg(e.clientX, e.clientY); zoomAt(m.x, m.y, s * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });

  ov.addEventListener('click', e => {
    const t = e.target as Element;
    const a = t.closest<HTMLElement>('[data-a]')?.dataset.a;
    if (a === 'close') return ov.remove();
    if (a === 'in' || a === 'out') { const r = svg.getBoundingClientRect(), m = toSvg(r.left + r.width / 2, r.top + r.height / 2); zoomAt(m.x, m.y, s * (a === 'in' ? 1.6 : 1 / 1.6), true); return; }
    if (moved > 8) return;
    const hit = svg.contains(t) ? (downEl ?? t) : t;
    const tile = hit.closest<SVGGElement>('.ztile');
    const isle = hit.closest<SVGGElement>('.isle');
    if (tile && !svg.classList.contains('lod0')) {
      const id = tile.dataset.zone!;
      if (id === opts.current) { ov.remove(); opts.onZone(id); }
      else opts.toast(tile.classList.contains('locked') ? 'Clear the world before this one to unlock it 🔒' : `Zone ${id} unlocks after the zone before it 🔒`);
      return;
    }
    if (isle) { const w = WORLDS[Number(isle.dataset.w)]; focus(w.x, w.y, Math.min(vw, vh) / (R * 2.3)); }
  });
}
