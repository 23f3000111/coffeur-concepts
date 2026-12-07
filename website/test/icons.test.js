import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSprite } from '../build/icon-sprite.js';
import { icon, ICON_NAMES } from '../src/partials/icons.js';

test('sprite turns a lucide icon into a stroked symbol', () => {
  const svg = buildSprite(['coffee']);
  assert.match(svg, /<symbol id="coffee" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"/);
  assert.match(svg, /<path d="M10 2v2"/);
  assert.doesNotMatch(svg, /@license|class="lucide/);
});

test('sprite turns a simple-icons brand into a filled symbol', () => {
  const svg = buildSprite(['si-shopee']);
  assert.match(svg, /<symbol id="si-shopee" viewBox="0 0 24 24" fill="currentColor">/);
  assert.doesNotMatch(svg, /<title>/);
});

test('sprite throws for an icon that does not exist', () => {
  assert.throws(() => buildSprite(['definitely-not-an-icon']), /Icon "definitely-not-an-icon" not found/);
});

test('icon() renders a decorative sprite reference by default', () => {
  assert.equal(icon('coffee'), '<svg class="icon" aria-hidden="true"><use href="/icons.svg#coffee"></use></svg>');
});

test('icon() renders a labelled icon when given a label', () => {
  assert.equal(
    icon('si-facebook', { label: 'Facebook' }),
    '<svg class="icon" role="img" aria-label="Facebook"><use href="/icons.svg#si-facebook"></use></svg>'
  );
});

test('icon() refuses names that are not in the sprite list', () => {
  assert.throws(() => icon('nope'), /not in ICON_NAMES/);
});

test('every listed icon exists in the icon packages', () => {
  assert.doesNotThrow(() => buildSprite(ICON_NAMES));
});
