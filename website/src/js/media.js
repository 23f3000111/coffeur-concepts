/** Media page: video filters and the photo viewer. */
import { openDialog } from './site.js';

export function initMediaPage() {
  const filters = [...document.querySelectorAll('[data-reel-filter]')];
  const reels = [...document.querySelectorAll('[data-reel-list] .reel')];
  filters.forEach((f) =>
    f.addEventListener('click', () => {
      const want = f.dataset.reelFilter;
      filters.forEach((x) => x.setAttribute('aria-pressed', String(x === f)));
      for (const r of reels) {
        const src = r.dataset.source;
        r.hidden = !(want === 'all' || src === want || (want === 'Influencer' && src === 'Feature'));
      }
    })
  );

  const dialog = document.querySelector('[data-image-dialog]');
  if (!dialog) return;
  const img = dialog.querySelector('img');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    img.src = b.dataset.photo;
    img.alt = b.dataset.photoAlt || '';
    dialog.setAttribute('aria-label', b.dataset.photoAlt || 'Photo');
    openDialog(dialog);
  });
}
