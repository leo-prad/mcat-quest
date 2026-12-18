// Hand-drawn style SVG art. Thick soft outlines, pastel fills, puffy shapes.

const INK = '#7a4f5a';

import { outfitLayers, type Slot } from './outfits';
let WEAR: Partial<Record<Slot, string>> = {};
export const setWear = (w: Partial<Record<Slot, string>>) => { WEAR = w; };

export function mascot(size = 96, mood: 'happy' | 'wow' | 'sad' = 'happy', wear: Partial<Record<Slot, string>> = WEAR): string {
  const mouth =
    mood === 'wow' ? `<ellipse cx="50" cy="66" rx="4" ry="5" fill="${INK}"/>`
    : mood === 'sad' ? `<path d="M44 69 q6 -6 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<path d="M43 64 q3.5 5 7 0 q3.5 5 7 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="94" rx="26" ry="5" fill="#000" opacity=".12"/>
    <path d="M30 40 C14 18 22 4 34 12 C40 16 40 30 40 38Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 40 C86 18 78 4 66 12 C60 16 60 30 60 38Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M33 20 C30 14 33 11 36 15" stroke="#f7b4c6" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M67 20 C70 14 67 11 64 15" stroke="#f7b4c6" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M18 66 C18 40 32 32 50 32 C68 32 82 40 82 66 C82 86 68 92 50 92 C32 92 18 86 18 66Z" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <rect x="30" y="74" width="40" height="14" rx="7" fill="#9fd8e8" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="50" cy="81" r="3" fill="#f6c75a" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="38" cy="56" r="4.2" fill="${INK}"/><circle cx="62" cy="56" r="4.2" fill="${INK}"/>
    <circle cx="39.5" cy="54.5" r="1.4" fill="#fff"/><circle cx="63.5" cy="54.5" r="1.4" fill="#fff"/>
    <ellipse cx="30" cy="64" rx="5" ry="3" fill="#f7b4c6" opacity=".8"/><ellipse cx="70" cy="64" rx="5" ry="3" fill="#f7b4c6" opacity=".8"/>
    ${mouth}
    ${outfitLayers(wear)}
  </svg>`;
}

export function slime(size = 64, arch = false, color?: string): string {
  const fill = color ?? (arch ? '#b48ae6' : '#8fe0b0');
  const crown = arch
    ? `<path d="M34 20 l6 10 l10 -12 l10 12 l6 -10 l-2 16 h-28z" fill="#f6c75a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`
    : '';
  const brows = arch
    ? `<path d="M32 46 l12 5 M68 46 l-12 5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`
    : '';
  return `<svg class="slime" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="92" rx="34" ry="5" fill="#000" opacity=".12"/>
    ${crown}
    <path d="M14 86 C10 60 26 32 50 32 C74 32 90 60 86 86 C70 92 30 92 14 86Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="36" cy="46" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-25 36 46)"/>
    ${brows}
    <circle cx="40" cy="60" r="4" fill="${INK}"/><circle cx="60" cy="60" r="4" fill="${INK}"/>
    <path d="M44 70 q6 5 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function tree(x: number, y: number, s: number, pink: boolean): string {
  const leaf = pink ? '#f6b8cf' : '#9ed98a';
  const leaf2 = pink ? '#fbd3e1' : '#c2ebac';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="30" rx="22" ry="6" fill="#000" opacity=".1"/>
    <path d="M-5 30 L-4 8 L4 8 L5 30Z" fill="#b98a6a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <g class="sway" style="animation-delay:${(-(x * 7 + y) % 5).toFixed(2)}s">
    <path d="M-26 4 C-34 -10 -22 -26 -10 -22 C-8 -36 10 -36 12 -22 C26 -26 34 -10 26 4 C20 14 -20 14 -26 4Z" fill="${leaf}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-14 -10 C-12 -18 -2 -20 2 -14" stroke="${leaf2}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${pink ? '' : '<circle cx="-12" cy="-4" r="3" fill="#f47a92" stroke="#7a4f5a" stroke-width="1.5"/><circle cx="10" cy="-12" r="3" fill="#f47a92" stroke="#7a4f5a" stroke-width="1.5"/>'}
    </g>
  </g>`;
}

export function flower(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    ${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 4}" cy="${Math.sin(a * Math.PI / 180) * 4}" r="3" fill="#fff"/>`).join('')}
    <circle r="2.4" fill="#f6c75a"/>
  </g>`;
}

export function pearl(size = 22): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="#fdf1f6" stroke="${INK}" stroke-width="2"/>
    <circle cx="9" cy="9" r="3" fill="#fff"/><circle cx="15" cy="15" r="2" fill="#f7c9da"/>
  </svg>`;
}

export function heart(size = 18, full = true): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21 C4 15 2 11 2 8 C2 5 4.5 3 7 3 C9 3 11 4.5 12 6 C13 4.5 15 3 17 3 C19.5 3 22 5 22 8 C22 11 20 15 12 21Z"
      fill="${full ? '#f07a98' : '#e8dfe2'}" stroke="${full ? INK : '#cbbcc1'}" stroke-width="1.8"/>
  </svg>`;
}

export function star(size = 18, on = true): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.5 L14.8 8.6 L21.5 9.3 L16.5 13.8 L17.9 20.5 L12 17 L6.1 20.5 L7.5 13.8 L2.5 9.3 L9.2 8.6Z"
      fill="${on ? '#f6c75a' : '#e8dfe2'}" stroke="${on ? INK : '#cbbcc1'}" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
}

// Simple line icons for the dock.
export const icons: Record<string, string> = {
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14"/>',
  quests: '<path d="M6 3h11a2 2 0 0 1 2 2v15l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2z M9 8h6 M9 12h6"/>',
  slimes: '<path d="M4 19c-1-6 3-11 8-11s9 5 8 11c-4 1.5-12 1.5-16 0z M9.5 14h.01 M14.5 14h.01"/>',
  bag: '<path d="M5 8h14l-1 12H6z M9 8V6a3 3 0 0 1 6 0v2"/>',
  sync: '<path d="M7 18a4 4 0 0 1-.6-8 6 6 0 0 1 11.4 1.5A3.3 3.3 0 0 1 17 18z"/><path d="M12 10v5m-2.2-2.2L12 15l2.2-2.2"/>',
  outfits: '<path d="M9 3l3 2 3-2 5 4-3 3-1-1v11H8V9l-1 1-3-3z"/>',
  fly: '<path d="M3 14c4-1 6-4 9-9 3 5 5 8 9 9-4 0-6 2-9 6-3-4-5-6-9-6z"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  pause: '<path d="M7 4h4v16H7z M14 4h4v16h-4z"/>',
  back: '<path d="M15 4l-8 8 8 8"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z M17 8a5 5 0 0 1 0 8"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z M17 9l5 6 M22 9l-5 6"/>',
  replay: '<path d="M4 12a8 8 0 1 0 3-6.2 M4 4v5h5"/>',
  close: '<path d="M6 6l12 12 M18 6L6 18"/>',
  settings: '<path d="M4 7h10 M18 7h2 M4 17h2 M10 17h10 M16 5v4 M8 15v4"/>',
  mail: '<path d="M3 6h18v12H3z M3 7l9 6 9-6"/>',
};

export function icon(name: string, size = 24): string {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? ''}</svg>`;
}
