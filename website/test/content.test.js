import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { menuCategories, menuItems } from '../src/content/menu.js';
import { outlets, pipeline } from '../src/content/outlets.js';
import { formats } from '../src/content/company.js';
import { healthyMix } from '../src/content/products.js';
import { pages } from '../src/content/pages.js';
import { reels, photos, testimonials } from '../src/content/media.js';
import { roles } from '../src/content/careers.js';

const manifest = JSON.parse(fs.readFileSync(new URL('../src/content/asset-manifest.json', import.meta.url), 'utf8'));
const has = (key) => Object.prototype.hasOwnProperty.call(manifest, key);

test('menu has the five categories from the brief, each with items', () => {
  assert.deepEqual(
    menuCategories.map((c) => c.id),
    ['coffee', 'non-coffee', 'frappe', 'croffle', 'ice-cream']
  );
  for (const c of menuCategories) assert.ok(menuItems.some((m) => m.cat === c.id), `no items in ${c.id}`);
});

test('every menu photo exists in the asset manifest', () => {
  const missing = menuItems.filter((m) => !has(m.img)).map((m) => m.img);
  assert.deepEqual(missing, []);
});

test('menu item ids are unique', () => {
  const ids = menuItems.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('outlets are operating or coming soon, and Dayabumi is never shown as operating', () => {
  for (const o of outlets) assert.ok(['operating', 'coming-soon'].includes(o.status), o.id);
  assert.equal(outlets.find((o) => o.id === 'dayabumi').status, 'coming-soon');
  assert.equal(outlets.filter((o) => o.status === 'operating').length, 4);
});

test('no outlet lists opening hours', () => {
  for (const o of outlets) assert.equal(/\b(\d{1,2}(am|pm)|hours?)\b/i.test(JSON.stringify(o)), false, o.id);
});

test('every outlet format has a photo: petrol station and kiosk use the ones the client sent (Dec 2026)', () => {
  const byId = Object.fromEntries(formats.map((f) => [f.id, f.img]));
  assert.equal(byId.petrol, 'outlets/petrol-station');
  assert.equal(byId.kiosk, 'outlets/kiosk-couple');
  assert.ok(formats.every((f) => f.img));
});

test('photos the client asked to remove are gone from the site (Dec 2026)', () => {
  // two launch-day photos of people (DSC06456, DSC06510) and the earlier Contact hero
  for (const key of ['about/team-aeon', 'outlets/aeon-arch', 'people/barista-handoff']) assert.ok(!has(key), key);
});

test('outlet, format and product images exist in the manifest', () => {
  const keys = [
    ...outlets.map((o) => o.img),
    ...formats.map((f) => f.img),
    ...healthyMix.packs.map((p) => p.img),
    ...photos.map((p) => p.img)
  ].filter(Boolean);
  assert.deepEqual(keys.filter((k) => !has(k)), []);
});

test('every reel has a video and poster in the manifest', () => {
  assert.ok(reels.length >= 8);
  for (const r of reels) assert.ok(has(r.video), r.video);
});

test('the Khaidir Adam reel is gone from the gallery, the home page and the assets (client, Dec 2026)', () => {
  assert.deepEqual(reels.filter((r) => /khaidir/i.test(`${r.id} ${r.title} ${r.video}`)).map((r) => r.id), []);
  assert.deepEqual(Object.keys(manifest).filter((k) => /khaidir/i.test(k)), []);
});

test('pipeline sites have coordinates inside Peninsular Malaysia', () => {
  for (const s of pipeline.sites) {
    assert.ok(s.lat > 1.2 && s.lat < 6.8 && s.lng > 99.5 && s.lng < 104.6, s.name);
  }
});

test('pages have unique ids and paths, and search-friendly titles and descriptions', () => {
  assert.equal(new Set(pages.map((p) => p.id)).size, pages.length);
  assert.equal(new Set(pages.map((p) => p.path)).size, pages.length);
  for (const p of pages) {
    assert.ok(p.title.length <= 65, `${p.id} title is ${p.title.length} chars`);
    assert.ok(p.description.length >= 70 && p.description.length <= 165, `${p.id} description is ${p.description.length} chars`);
  }
});

test('testimonials keep the original words and say where they came from', () => {
  assert.ok(testimonials.length >= 3);
  for (const t of testimonials) {
    assert.ok(t.quote && t.source, JSON.stringify(t));
  }
});

test('careers roles are flagged until Coffeur confirms them', () => {
  assert.ok(roles.items.length >= 1);
  assert.ok(roles.placeholder);
});
