import fs from 'node:fs';
import { LOGO_PATHS } from '../content/logo.js';
import { icon } from './icons.js';

export { icon };

const MANIFEST_URL = new URL('../content/asset-manifest.json', import.meta.url);
let cache = { mtime: 0, data: {} };
function assets() {
  const { mtimeMs } = fs.statSync(MANIFEST_URL);
  if (mtimeMs !== cache.mtime) cache = { mtime: mtimeMs, data: JSON.parse(fs.readFileSync(MANIFEST_URL, 'utf8')) };
  return cache.data;
}
export const hasAsset = (key) => Boolean(assets()[key]);
export const asset = (key) => {
  const a = assets()[key];
  if (!a) throw new Error(`Asset "${key}" is missing from asset-manifest.json (run npm run assets)`);
  return a;
};

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/** ` data-placeholder="…"` when there is a reason, else ''. Outlined on the page with ?review. */
export const ph = (reason) => (reason ? ` data-placeholder="${esc(reason)}"` : '');

/** Responsive <img> from the asset manifest. While it loads it shows its main colour, unless placeholder is false. */
export function img(key, { alt = '', sizes = '100vw', cls = '', priority = false, placeholder = true } = {}) {
  const a = asset(key);
  const attrs = [
    `src="${a.src}"`,
    `srcset="${a.srcset}"`,
    `sizes="${sizes}"`,
    `width="${a.w}"`,
    `height="${a.h}"`,
    `alt="${esc(alt)}"`,
    priority ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"',
    'decoding="async"',
    cls && `class="${cls}"`,
    placeholder && !a.alpha && `style="background-color:${a.color}"`
  ];
  return `<img ${attrs.filter(Boolean).join(' ')}>`;
}

export function btn(label, href, { variant = 'gold', size, iconName, iconAfter = false, attrs = '' } = {}) {
  const cls = ['btn', `btn--${variant}`, size && `btn--${size}`].filter(Boolean).join(' ');
  const i = iconName ? icon(iconName) : '';
  return `<a class="${cls}" href="${href}"${attrs ? ' ' + attrs : ''}>${iconAfter ? '' : i}<span>${esc(label)}</span>${iconAfter ? i : ''}</a>`;
}

const group = (list, cls) => `<g class="${cls}">${list.map((d) => `<path d="${d}"/>`).join('')}</g>`;

/** The official Coffeur logo as inline SVG (paths from the vector PDF). */
export function logo({ variant = 'lockup', title = 'Coffeur, Till The Last Sip', cls = '' } = {}) {
  const t = title ? `<title>${esc(title)}</title>` : '';
  const a11y = title ? 'role="img"' : 'aria-hidden="true"';
  if (variant === 'mark') {
    return `<svg ${a11y} class="${cls}" viewBox="186 412 149 176">${t}${group(LOGO_PATHS.mark, 'logo-mark')}</svg>`;
  }
  if (variant === 'word') {
    return `<svg ${a11y} class="${cls}" viewBox="358 436 458 76">${t}${group(LOGO_PATHS.word, 'logo-word')}</svg>`;
  }
  return `<svg ${a11y} class="${cls}" viewBox="186 412 629 176">${t}${group(LOGO_PATHS.mark, 'logo-mark')}${group(
    LOGO_PATHS.word,
    'logo-word'
  )}${group(LOGO_PATHS.tagline, 'logo-tag')}</svg>`;
}

export const list = (items, fn, sep = '') => items.map(fn).join(sep);
