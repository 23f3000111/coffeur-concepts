import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withBase } from '../build/base-path.js';

const B = '/coffeur-concepts/';

test('root-relative page links and asset paths get the base', () => {
  assert.equal(withBase('<a href="/about/">About</a>', B), '<a href="/coffeur-concepts/about/">About</a>');
  assert.equal(withBase('<img src="/img/a-640.webp">', B), '<img src="/coffeur-concepts/img/a-640.webp">');
  assert.equal(withBase('<use href="/icons.svg#coffee"></use>', B), '<use href="/coffeur-concepts/icons.svg#coffee"></use>');
});

test('data attributes used by the scripts get the base', () => {
  const html = '<button data-reel="/video/reels/a.mp4" data-poster="/video/reels/a-poster.webp" data-photo="/img/b-1600.webp">';
  assert.equal(
    withBase(html, B),
    '<button data-reel="/coffeur-concepts/video/reels/a.mp4" data-poster="/coffeur-concepts/video/reels/a-poster.webp" data-photo="/coffeur-concepts/img/b-1600.webp">'
  );
});

test('every candidate in a srcset gets the base', () => {
  assert.equal(
    withBase('<img srcset="/img/a-640.webp 640w, /img/a-1024.webp 1024w">', B),
    '<img srcset="/coffeur-concepts/img/a-640.webp 640w, /coffeur-concepts/img/a-1024.webp 1024w">'
  );
});

test('root-relative values inside embedded JSON get the base', () => {
  assert.equal(withBase('{"id":"latte","src":"/img/menu/latte-1080.webp"}', B), '{"id":"latte","src":"/coffeur-concepts/img/menu/latte-1080.webp"}');
});

test('already-based, external, protocol-relative, anchor and mailto URLs are left alone', () => {
  const html =
    '<a href="/coffeur-concepts/menu/"></a><a href="https://www.coffeur.com/"></a><script src="//cdn.x/y.js"></script><a href="#main"></a><a href="mailto:info@coffeur.com"></a>';
  assert.equal(withBase(html, B), html);
});

test('with the root base nothing changes', () => {
  const html = '<a href="/about/">About</a>';
  assert.equal(withBase(html, '/'), html);
  assert.equal(withBase(html, ''), html);
});
