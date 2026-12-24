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

const home = () => render('page', 'home');

test('the home hero plays the coffee brew video (both cuts) and keeps its social links', () => {
  const html = home();
  const hero = html.slice(html.indexOf('data-hero'), html.indexOf('class="chapters"'));
  assert.match(hero, /data-src-wide="\/video\/film\/hero-brew\.mp4"/);
  assert.match(hero, /data-src-tall="\/video\/film\/hero-brew-tall\.mp4"/);
  assert.doesNotMatch(hero, /brand-(wide|tall)/);
  for (const name of ['Facebook', 'Instagram', 'TikTok', 'YouTube']) assert.ok(hero.includes(`aria-label="Coffeur on ${name}"`), name);
});

test('three photo chapters follow the hero, each with its heading', () => {
  const html = home();
  assert.equal((html.match(/data-chapter/g) || []).length, 3);
  for (const h of ['Homegrown in Pahang.', 'Consistent in every cup.', 'Café taste, anywhere.']) assert.ok(html.includes(h), h);
});

test('the 2025 journey card shows the kiosk photo the client chose, not the team photo (privacy, Dec 2026)', () => {
  const html = home();
  const card = html.slice(html.indexOf('journey__year">2025<') - 900, html.indexOf('journey__year">2025<'));
  assert.match(card, /outlets\/aeon-seating/);
  assert.doesNotMatch(html, /team-aeon/);
});

test('the journey runs 2022 to 2027 and ends on the map, with an SVG fallback', () => {
  const html = home();
  const j = html.slice(html.indexOf('data-journey'));
  for (const y of ['2022', '2023', '2024', '2025', '2026', '2027']) assert.match(j, new RegExp(`journey__year">${y}<`), y);
  assert.match(j, /data-count="10"/);
  assert.match(j, /data-count="50"/);
  assert.match(j, /data-story-canvas/);
  assert.match(j, /class="journey__svgmap/);
  assert.ok(j.indexOf('5 outlets today.') > j.indexOf('journey__year">2027<'));
  assert.match(j, /Active outlets<\/dt><dd data-count="5">5</);
});

test('the old story and the duplicate about block are gone', () => {
  assert.doesNotMatch(home(), /data-story(?!-canvas)|story__panel|home-about/);
});

test('no page still says four outlets (the client: 5 outlets today, Dec 2026)', () => {
  for (const p of ['home', 'about', 'business-opportunities', 'outlets']) assert.doesNotMatch(render('page', p), /\b(4|four) (active )?outlets\b/i, p);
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

const heroOf = (id) => {
  const html = render('page', id);
  return html.slice(html.indexOf('<section class="page-hero'), html.indexOf('</section>'));
};

test('Contact shows a whole portrait photo beside the copy, without a blurred fill', () => {
  assert.match(heroOf('contact'), /class="page-hero page-hero--side page-hero--fit/);
  assert.equal((heroOf('contact').match(/<img /g) || []).length, 1, 'one photo, no blurred copy behind it');
});

test('the Careers photo fills the right side like the other pages (client, 24 Dec 2026)', () => {
  assert.match(heroOf('careers'), /class="page-hero page-hero--side/);
  assert.doesNotMatch(heroOf('careers'), /page-hero--fit/);
  assert.match(heroOf('careers'), /people\/barista-counter/);
  assert.match(heroOf('careers'), /alt="A smiling Coffeur barista/);
});

test('the Contact photo shows people smiling at the camera (client, Dec 2026)', () => {
  const contact = render('page', 'contact');
  assert.match(contact, /alt="Two friends smiling at the camera/);
  assert.doesNotMatch(contact, /barista-handoff/);
});
