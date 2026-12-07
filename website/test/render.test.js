import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPage, parseAttrs } from '../build/render-plugin.js';

test('replaces a marker with the partial output and passes attrs and ctx', () => {
  const partials = { hello: (ctx, attrs) => `<p>${attrs.name} on ${ctx.page}</p>` };
  const out = renderPage('<div><!--@ hello name="Coffeur" --></div>', { page: 'about' }, partials);
  assert.equal(out, '<div><p>Coffeur on about</p></div>');
});

test('replaces every marker in the document, leaving normal comments alone', () => {
  const partials = { a: () => 'A', b: () => 'B' };
  const out = renderPage('<!-- note --><!--@ a --> and <!--@b-->', {}, partials);
  assert.equal(out, '<!-- note -->A and B');
});

test('throws an error naming the unknown partial', () => {
  assert.throws(() => renderPage('<!--@ nope -->', {}, {}), /Unknown partial "nope"/);
});

test('parseAttrs reads quoted, single-quoted and bare values', () => {
  assert.deepEqual(parseAttrs(`title="Our menu" tone='cream' compact count=3`), {
    title: 'Our menu',
    tone: 'cream',
    compact: true,
    count: '3'
  });
});

test('pageIdFromFile maps page files to page ids', async () => {
  const { pageIdFromFile } = await import('../build/render-plugin.js');
  const path = await import('node:path');
  const root = path.resolve('/site');
  assert.equal(pageIdFromFile(root, path.join(root, 'index.html')), 'home');
  assert.equal(pageIdFromFile(root, path.join(root, 'business-opportunities', 'index.html')), 'business-opportunities');
  assert.equal(pageIdFromFile(root, path.join(root, '404.html')), '404');
});
