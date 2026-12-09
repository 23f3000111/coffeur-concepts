/**
 * Every icon the site may reference. The sprite (public/icons.svg) is generated from this list,
 * and icon() refuses any other name so a typo fails the build instead of showing an empty box.
 */
export const ICON_NAMES = [
  // Lucide
  'arrow-down',
  'arrow-right',
  'arrow-up-right',
  'award',
  'badge-check',
  'bean',
  'bike',
  'boxes',
  'briefcase',
  'building-2',
  'chart-column',
  'chart-no-axes-combined',
  'check',
  'chevron-down',
  'circle-check',
  'clipboard-list',
  'coffee',
  'cup-soda',
  'droplets',
  'factory',
  'file-text',
  'fuel',
  'globe',
  'graduation-cap',
  'handshake',
  'headset',
  'heart',
  'key-round',
  'leaf',
  'mail',
  'map-pin',
  'navigation',
  'locate-fixed',
  'external-link',
  'medal',
  'megaphone',
  'message-circle',
  'package',
  'phone',
  'play',
  'plus',
  'send',
  'smartphone',
  'sparkles',
  'sprout',
  'star',
  'store',
  'telescope',
  'flag',
  'trending-up',
  'truck',
  'upload',
  'users',
  'volume-2',
  'volume-x',
  'x',
  // Simple Icons (brand marks)
  'si-apple',
  'si-googlemaps',
  'si-waze',
  'si-facebook',
  'si-foodpanda',
  'si-googleplay',
  'si-instagram',
  'si-shopee',
  'si-tiktok',
  'si-whatsapp',
  'si-youtube'
];

const KNOWN = new Set(ICON_NAMES);

/** Inline reference to a sprite symbol. Decorative unless a label is given. */
export function icon(name, { cls = 'icon', label } = {}) {
  if (!KNOWN.has(name)) throw new Error(`Icon "${name}" is not in ICON_NAMES`);
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="${cls}" ${a11y}><use href="/icons.svg#${name}"></use></svg>`;
}
