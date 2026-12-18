// Living map decor: hand-drawn SVG bits with gentle motion.
const INK = '#7a4f5a';
const S = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const d = (n: number) => `animation-delay:${(-n).toFixed(2)}s`;

export const tuft = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})"><path class="sway-s" style="${d(r * 3)}" d="M-6 0 q2 -9 3 -12 M0 0 q0 -10 1 -15 M6 0 q-1 -8 -3 -11" stroke="#8cc978" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`;

export const bush = (x: number, y: number, s: number, berries: boolean) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="12" rx="22" ry="5" fill="#000" opacity=".1"/>
  <path d="M-22 10 C-28 -2 -16 -12 -8 -8 C-4 -18 10 -18 12 -8 C22 -12 30 0 22 10Z" fill="#8fd17b" ${S}/>
  <path d="M-10 -2 q4 -6 10 -4" stroke="#b6e6a2" stroke-width="4" fill="none" stroke-linecap="round"/>
  ${berries ? '<circle cx="-8" cy="4" r="2.6" fill="#f47a92"/><circle cx="6" cy="0" r="2.6" fill="#f47a92"/><circle cx="12" cy="6" r="2.6" fill="#f47a92"/>' : ''}
</g>`;

export const rock = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="6" rx="14" ry="4" fill="#000" opacity=".1"/>
  <path d="M-13 6 C-14 -4 -6 -9 2 -8 C10 -7 15 -1 13 6Z" fill="#d9d2d6" ${S}/>
  <path d="M-6 -3 q4 -3 8 -2" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
</g>`;

export const mushroom = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="8" rx="10" ry="3" fill="#000" opacity=".1"/>
  <path d="M-4 8 L-3 -2 L3 -2 L4 8Z" fill="#fff7ec" ${S}/>
  <path d="M-12 -1 C-12 -12 12 -12 12 -1Z" fill="#f47a92" ${S}/>
  <circle cx="-5" cy="-6" r="2" fill="#fff"/><circle cx="4" cy="-7" r="1.6" fill="#fff"/>
</g>`;

export const pond = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  <ellipse rx="54" ry="26" fill="#a9dcef" ${S}/>
  <ellipse cx="-10" cy="-6" rx="30" ry="9" fill="#cdeefa" opacity=".8"/>
  ${[0, 1.3].map(k => `<ellipse class="ripple" style="${d(k)}" cx="18" cy="6" rx="10" ry="4" fill="none" stroke="#fff" stroke-width="2"/>`).join('')}
  <g class="bob" style="${d(.6)}"><path d="M-30 4 a9 5 0 1 0 14 -2 l-7 2z" fill="#8fd17b" ${S}/></g>
  <g transform="translate(16 -4)"><g class="bob"><ellipse rx="9" ry="6" fill="#fff" ${S}/><circle cx="7" cy="-7" r="5" fill="#fff" ${S}/><path d="M11 -7 l5 1 l-5 2z" fill="#f6c75a" ${S}/><circle cx="8" cy="-8" r="1" fill="${INK}"/></g></g>
</g>`;

export const cottage = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  <ellipse cy="30" rx="44" ry="8" fill="#000" opacity=".1"/>
  <rect x="-30" y="-6" width="60" height="36" rx="4" fill="#fff4e3" ${S}/>
  <path d="M-38 -4 L0 -36 L38 -4Z" fill="#f48fae" ${S}/>
  <rect x="-8" y="10" width="16" height="20" rx="7" fill="#c8916a" ${S}/>
  <rect x="-24" y="4" width="12" height="11" rx="2" fill="#fff3a6" ${S}/><rect x="12" y="4" width="12" height="11" rx="2" fill="#fff3a6" ${S}/>
  <rect x="16" y="-34" width="9" height="16" fill="#d9d2d6" ${S}/>
  ${[0, 1.4, 2.8].map(k => `<circle class="smoke" style="${d(k)}" cx="20" cy="-40" r="5" fill="#fff"/>`).join('')}
</g>`;

export const fence = (x: number, y: number, n: number) => `<g transform="translate(${x} ${y})">
  <path d="M0 -8 H${(n - 1) * 14} M0 0 H${(n - 1) * 14}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M0 -8 H${(n - 1) * 14} M0 0 H${(n - 1) * 14}" stroke="#e8c79c" stroke-width="2.5" stroke-linecap="round"/>
  ${Array.from({ length: n }, (_, i) => `<path d="M${i * 14 - 3} 6 V-12 l3 -4 l3 4 V6Z" fill="#f3dcb8" ${S}/>`).join('')}
</g>`;

export const lamp = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})">
  <ellipse cy="2" rx="8" ry="3" fill="#000" opacity=".1"/>
  <path d="M0 2 V-34" stroke="${INK}" stroke-width="4"/>
  <circle class="lampglow" cy="-38" r="120" fill="url(#lampGlow)"/>
  <ellipse class="lamppool" cy="4" rx="90" ry="30" fill="url(#lampGlow)"/>
  <circle class="glow" style="${d(r * 2)}" cy="-38" r="14" fill="#fff3a6" opacity=".5"/>
  <rect x="-6" y="-46" width="12" height="13" rx="4" fill="#fff3a6" ${S}/>
</g>`;

export const sparkle = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})"><path class="twinkle" style="${d(r * 3)}" d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6Z" fill="#fff"/></g>`;

export const petal = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})"><ellipse class="petal" style="${d(r * 7)}; animation-duration:${(6 + r * 4).toFixed(1)}s" rx="3.4" ry="2" fill="#f7b4c6"/></g>`;

// Butterfly that flies a soft loop around (x, y).
export function butterfly(x: number, y: number, r: number, color: string) {
  const w = 40 + r * 40, h = 30 + r * 30;
  const path = `M0 0 C${w} ${-h} ${w * 1.4} ${h} 0 ${h * 0.6} C${-w * 1.3} ${h * 0.2} ${-w} ${-h * 1.2} 0 0Z`;
  return `<g transform="translate(${x} ${y})"><g>
    <animateMotion dur="${(11 + r * 8).toFixed(1)}s" repeatCount="indefinite" path="${path}" rotate="auto" begin="${(-r * 9).toFixed(1)}s"/>
    <g transform="rotate(90)">
      <g class="flap"><path d="M0 0 C-10 -10 -12 2 -2 3Z M0 0 C-8 6 -6 10 -1 4Z" fill="${color}" stroke="${INK}" stroke-width="1.4"/></g>
      <g class="flap r"><path d="M0 0 C10 -10 12 2 2 3Z M0 0 C8 6 6 10 1 4Z" fill="${color}" stroke="${INK}" stroke-width="1.4"/></g>
      <path d="M0 -4 V5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    </g>
  </g></g>`;
}

// Little wild slime that hops back and forth.
export const wildSlime = (x: number, y: number, r: number, color = '#8fe0b0') => `<g transform="translate(${x} ${y})">
  <g class="wander" style="${d(r * 6)}"><g class="hop" style="${d(r * 2)}">
    <ellipse cy="9" rx="11" ry="3" fill="#000" opacity=".12"/>
    <path d="M-12 8 C-13 -4 -6 -10 0 -10 C6 -10 13 -4 12 8 C6 10 -6 10 -12 8Z" fill="${color}" ${S}/>
    <circle cx="-4" cy="0" r="1.8" fill="${INK}"/><circle cx="4" cy="0" r="1.8" fill="${INK}"/>
    <ellipse cx="-5" cy="-5" rx="2.6" ry="1.4" fill="#fff" opacity=".8"/>
  </g></g>
</g>`;

export const bird = (y: number, r: number) =>
  `<g class="bird" style="${d(r * 22)}; animation-duration:${(16 + r * 10).toFixed(1)}s"><g transform="translate(0 ${y})"><path class="birdw" d="M-8 0 q4 -5 8 0 q4 -5 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></g>`;

export const cloudShadow = (y: number, r: number) =>
  `<ellipse class="cloud" style="${d(r * 40)}; animation-duration:${(38 + r * 20).toFixed(0)}s" cx="0" cy="${y}" rx="${90 + r * 50}" ry="${34 + r * 16}" fill="#3c6b3a" opacity=".07"/>`;
