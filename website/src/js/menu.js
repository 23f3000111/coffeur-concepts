/** Menu page: category filter and the item dialog. */
import { gsap } from 'gsap';
import { openDialog, reducedMotion } from './site.js';

export function initMenuPage() {
  const grid = document.querySelector('[data-menu-grid]');
  const buttons = [...document.querySelectorAll('[data-menu-tab]')];
  const notes = [...document.querySelectorAll('[data-menu-note]')];
  const items = [...grid.querySelectorAll('.menu-item')];
  const data = JSON.parse(document.getElementById('menu-data').textContent);
  const cats = JSON.parse(document.getElementById('menu-cats').textContent);

  const select = (cat) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.menuTab === cat)));
    notes.forEach((n) => (n.hidden = n.dataset.menuNote !== cat));
    const shown = [];
    for (const li of items) {
      const on = cat === 'all' || li.dataset.cat === cat;
      li.hidden = !on;
      if (on) shown.push(li);
    }
    if (!reducedMotion) gsap.fromTo(shown, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.025, ease: 'power2.out', overwrite: true });
  };
  buttons.forEach((b) => b.addEventListener('click', () => select(b.dataset.menuTab)));

  const dialog = document.querySelector('[data-menu-dialog]');
  const dImg = dialog.querySelector('[data-menu-dialog-img]');
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-menu-open]');
    if (!btn) return;
    const item = data.find((d) => d.id === btn.dataset.menuOpen);
    const cat = cats.find((c) => c.id === item.cat);
    dImg.src = item.src;
    dImg.alt = item.name;
    dialog.querySelector('[data-menu-dialog-name]').textContent = item.name;
    dialog.querySelector('[data-menu-dialog-cat]').textContent = item.tag ? `${cat.name}, ${item.tag.toLowerCase()}` : cat.name;
    dialog.querySelector('[data-menu-dialog-blurb]').textContent = cat.blurb;
    openDialog(dialog);
  });
}
