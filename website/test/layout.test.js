import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partials, context } from '../src/partials/index.js';
import { pages } from '../src/content/pages.js';

const render = (name, page) => partials[name]({ ...context, page }, {});

test('the header marks the current page in the main navigation', () => {
  const html = render('header', 'about');
  assert.match(html, /<a href="\/about\/" aria-current="page">About<\/a>/);
  assert.doesNotMatch(html, /href="\/menu\/" aria-current/);
});

test('the header always offers Business opportunities as its call to action', () => {
  assert.match(render('header', 'home'), /class="btn btn--gold btn--sm header-cta" href="\/business-opportunities\/"/);
});

test('every page renders a head with its own title, description and canonical URL', () => {
  for (const p of pages) {
    const html = render('head', p.id);
    assert.ok(html.includes(`<title>${p.title.replace(/&/g, '&amp;')}</title>`), p.id);
    assert.match(html, /<meta name="description" content="[^"]{70,}">/);
    if (!p.noindex) assert.ok(html.includes(`<link rel="canonical" href="https://www.coffeur.com${p.path}">`), p.id);
  }
});

test('the 404 page is not indexed', () => {
  assert.match(render('head', '404'), /<meta name="robots" content="noindex">/);
});

test('every page body renders without throwing and has one h1 and a main landmark', () => {
  for (const p of pages) {
    const html = render('page', p.id);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${p.id} h1 count`);
    assert.match(html, /<main id="main">/);
  }
});

test('the footer shows the approved contact details and no opening hours', () => {
  const html = render('footer', 'home');
  assert.match(html, /info@coffeur\.com/);
  assert.match(html, /\+60 10-837 2409/);
  assert.match(html, /Coffeur Sdn Bhd/);
  assert.doesNotMatch(html, /\b\d{1,2}(am|pm)\b|opening hours/i);
});

test('structured data on every page is valid JSON', () => {
  for (const p of pages) {
    const html = render('head', p.id);
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    assert.doesNotThrow(() => JSON.parse(json), p.id);
  }
});

test('a staging build (SITE_NOINDEX) keeps every page out of search results', () => {
  process.env.SITE_NOINDEX = '1';
  try {
    for (const p of pages) assert.match(render('head', p.id), /<meta name="robots" content="noindex, nofollow">/, p.id);
  } finally {
    delete process.env.SITE_NOINDEX;
  }
  assert.doesNotMatch(render('head', 'home'), /noindex/);
});

test('the home page shows the social links right under the hero', () => {
  const html = render('page', 'home');
  const hero = html.slice(html.indexOf('data-scene="0"'), html.indexOf('data-scene="1"'));
  for (const name of ['Facebook', 'Instagram', 'TikTok', 'YouTube']) assert.ok(hero.includes(`aria-label="Coffeur on ${name}"`), name);
});

test('every outlet card opens a map with directions, and the page carries the outlet data for it', () => {
  for (const id of ['home', 'outlets']) {
    const html = render('page', id);
    const buttons = html.match(/data-outlet="[^"]+"/g) || [];
    assert.equal(buttons.length, 5, `${id}: one map button per outlet`);
    assert.match(html, /<dialog class="dialog outlet-dialog" data-outlet-dialog/);
    const json = html.match(/<script type="application\/json" id="outlet-data">([^<]*)<\/script>/);
    assert.ok(json, `${id}: outlet data`);
    assert.equal(JSON.parse(json[1]).length, 5);
  }
});

test('Careers and Contact open with a full-height picture hero', () => {
  assert.match(render('page', 'careers'), /class="page-hero page-hero--side page-hero--portrait/);
  assert.match(render('page', 'contact'), /class="page-hero page-hero--side page-hero--portrait/);
});
