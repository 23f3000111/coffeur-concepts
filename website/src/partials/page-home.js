import { intro, focus, formats, milestones, nextChapter, numbers } from '../content/company.js';
import { menuItems } from '../content/menu.js';
import { outlets } from '../content/outlets.js';
import { healthyMix, comingSoon, tradeRoutes } from '../content/products.js';
import { reels } from '../content/media.js';
import { roles } from '../content/careers.js';
import { esc, icon, img, btn, asset, ph } from './helpers.js';
import { socials } from '../content/site.js';
import { sectionHead, opportunities, formatsStrip, outletCards, menuCard, reelCards, shopButtons, ctaBand, videoDialog } from './blocks.js';
import { storeBadges, deliveryLogos } from './layout.js';
import { footprintMap } from './page-company.js';
import { TALL_SCREEN } from '../js/screens.js';

const FEATURED = ['coffeur-latte', 'caramel-macchiato', 'spanish-latte', 'matcha-strawberry', 'lotus-biscoff-frappe', 'croffle-biscoff'];

/** A full-screen picture with a tall cut for phones (see TALL_SCREEN). */
function fullPicture(wideKey, tallKey, { alt = '', priority = false } = {}) {
  const wide = asset(wideKey);
  const tall = asset(tallKey);
  return `<picture>
      <source media="${TALL_SCREEN}" srcset="${tall.srcset}" sizes="100vw" width="${tall.w}" height="${tall.h}">
      <img src="${wide.src}" srcset="${wide.srcset}" sizes="100vw" width="${wide.w}" height="${wide.h}" alt="${esc(alt)}" ${
        priority ? 'fetchpriority="high"' : 'loading="lazy"'
      } decoding="async">
    </picture>`;
}

/* The client asked for the social icons right under the hero. */
function followBar() {
  return `<div class="hero-follow">
        <p class="hero-follow__label">Follow Coffeur</p>
        <ul class="socials" role="list">${socials
          .map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${icon(s.icon, { label: `Coffeur on ${s.label}` })}</a></li>`)
          .join('')}</ul>
        <p class="hero-follow__count"><strong>600K+</strong> followers across our channels</p>
      </div>`;
}

/*
 * Hero: a full-screen video behind the headline (client round 4, after the brand video on zuscoffee.com), since round 5
 * the "Coffee Brew" espresso pour the user chose. The still is the video's first frame, so it shows at once and the video
 * fades in over it; home.js picks the wide or tall cut and plays it only while the hero is on screen. See `films` in
 * scripts/assets.config.mjs.
 */
function hero() {
  const wide = asset('film/hero-brew');
  const tall = asset('film/hero-brew-tall');
  return `<section class="home-hero" data-hero aria-labelledby="home-title">
  <div class="home-hero__media" aria-hidden="true">
    ${fullPicture('hero/brew', 'hero/brew-tall', { priority: true })}
    <video class="home-hero__film" data-hero-film muted loop playsinline preload="none" data-src-wide="${wide.src}" data-src-tall="${tall.src}"></video>
  </div>
  <div class="container home-hero__content">
    <div class="home-hero__copy">
      <h1 class="display home-hero__title" id="home-title"><span>More Than Coffee.</span> <span>A Growing Coffee Experience.</span></h1>
      <p class="lead">A homegrown Malaysian café brand from Pahang, growing through cafés, kiosks and retail coffee, and building that growth with partners across Malaysia.</p>
      <div class="btn-row">
        ${btn('Business opportunities', '/business-opportunities/')}
        ${btn('Explore Coffeur', '/about/', { variant: 'ghost' })}
        ${btn('Our products', '/products/', { variant: 'ghost' })}
      </div>
    </div>
    ${followBar()}
  </div>
</section>`;
}

/*
 * Photo chapters: three full-screen pictures with big wording, each sliding up over the one before as you scroll
 * (sticky, pages.css). Wording from Coffeur's company profile (content/company.js) and the earlier home copy.
 */
const CHAPTERS = [
  {
    id: 'homegrown',
    eyebrow: 'Our story',
    title: 'Homegrown in Pahang.',
    alt: 'The lit Kafe Coffeur sign on the counter of the AEON Mall Shah Alam kiosk',
    body: () => `<p class="lead">${esc(intro.summary)}</p>
        <div class="btn-row">${btn('Our story', '/about/', { variant: 'ghost' })}</div>`
  },
  {
    id: 'espresso-bar',
    eyebrow: 'Our café',
    title: 'Consistent in every cup.',
    alt: 'Grinders full of beans beside the espresso machine at a Coffeur counter',
    body: () => `<p class="lead">${esc(focus.find((f) => f.title === 'Product consistency').text)}</p>
        <div class="btn-row">${btn('See the menu', '/menu/', { variant: 'ghost' })}</div>`
  },
  {
    id: 'healthy-mix',
    eyebrow: 'Coffeur Healthy Mix',
    title: 'Café taste, anywhere.',
    alt: 'A box of Coffeur Healthy Mix premix coffee among roasted beans, coconut and MCT oil',
    body: () => `<p class="lead">Premix coffee with MCT oil and stevia, in 25 g single-serve sachets. Café taste wherever your day takes you.</p>
        <div class="btn-row">${shopButtons()}</div>
        <a class="text-link" href="/products/#trade">Wholesale, distribution and export</a>`
  }
];

function chapters() {
  return `<div class="chapters">${CHAPTERS.map(
    (c) => `
  <section class="chapter chapter--${c.id}" data-chapter aria-labelledby="chapter-${c.id}">
    <div class="chapter__media">${fullPicture(`chapter/${c.id}`, `chapter/${c.id}-tall`, { alt: c.alt })}</div>
    <div class="container chapter__inner">
      <div class="chapter__copy">
        <p class="eyebrow">${esc(c.eyebrow)}</p>
        <h2 class="chapter__title" id="chapter-${c.id}">${esc(c.title)}</h2>
        ${c.body()}
      </div>
    </div>
  </section>`
  ).join('')}
</div>`;
}

/*
 * Our journey: the section stays on screen while scrolling moves the cards sideways (home.js, js/journey-math.js), from
 * the home station in 2022 to the targets for 2027, and ends on the map of Malaysia that the 3D beans gather into.
 * Without JavaScript or with reduced motion the cards are a row you can swipe, and the map is the SVG bean map.
 */
const JOURNEY_PHOTOS = [
  ['about/home-station', 'The first Coffeur barista station, set up at home'],
  ['about/first-counter', 'An early Coffeur counter'],
  ['outlets/lunas-counter', 'The Coffeur counter in Lunas'],
  ['outlets/aeon-seating', 'The Coffeur kiosk at AEON Mall Shah Alam, with customers seated beside it']
];

function journey() {
  const fact = (id) => numbers.find((n) => n.label.startsWith(id));
  const outletsNow = fact('Active outlets');
  const customers = fact('Customers');
  const followers = fact('Followers');
  const cards = milestones.slice(0, 4).map((m, i) => {
    const [key, alt] = JOURNEY_PHOTOS[i];
    return `<article class="journey__card">
        <figure class="journey__photo">${img(key, { alt, sizes: '(max-width: 759px) 78vw, 400px' })}</figure>
        <p class="journey__year">${esc(m.year)}</p>
        <h3 class="journey__title">${esc(m.title)}</h3>
        <p class="journey__text">${esc(m.text)}</p>
      </article>`;
  });
  const goals = [
    { year: '2026', count: 10, title: milestones[4].title, text: milestones[4].text },
    { year: '2027', count: 50, title: nextChapter[2].title, text: nextChapter[2].text }
  ].map(
    (g) => `<article class="journey__card journey__card--goal">
        <p class="journey__year">${g.year}</p>
        <p class="journey__count"><span data-count="${g.count}">${g.count}</span> outlets</p>
        <h3 class="journey__title">${esc(g.title)}</h3>
        <p class="journey__text">${esc(g.text)}</p>
        <p class="journey__tag">Target</p>
      </article>`
  );
  return `<section class="journey" data-journey aria-labelledby="journey-title">
  <div class="journey__stage">
    <div class="journey__track" data-journey-track>
      <div class="journey__intro">
        <p class="eyebrow">Our journey</p>
        <h2 class="journey__heading" id="journey-title">From a home-based coffee journey to a growing café network.</h2>
        <dl class="journey__facts">
          <div><dt>Founded in Pahang</dt><dd data-count="2022" data-plain>2022</dd></div>
          <div><dt>Active outlets</dt><dd data-count="${outletsNow.value}">${outletsNow.value}</dd></div>
          <div><dt>Customers</dt><dd data-count="${customers.value}" data-suffix="${customers.suffix}">${customers.value}${customers.suffix}</dd></div>
          <div><dt>Social followers</dt><dd data-count="${followers.value}" data-suffix="${followers.suffix}">${followers.value}${followers.suffix}</dd></div>
        </dl>
        <p class="journey__hint">${icon('arrow-right')}<span>Keep scrolling, from 2022 to 2027</span></p>
      </div>
      <div class="journey__cards">
        ${[...cards, ...goals].join('\n        ')}
      </div>
      <div class="journey__map" data-journey-map>
        <canvas class="journey__canvas" data-story-canvas aria-hidden="true"></canvas>
        <div class="journey__svgmap">${footprintMap()}</div>
        <div class="journey__copy">
          <h2 class="journey__heading lines"><span>4 outlets today.</span> <span>10 in 2026.</span> <span>50 in 2027.</span></h2>
          <p class="lead">Coffeur is expanding across Malaysia with licensing partners, investors and distributors. There is room for you in the next chapter.</p>
          <div class="btn-row">
            ${btn('Enquire now', '/business-opportunities/#enquire')}
            ${btn('How licensing works', '/business-opportunities/#system', { variant: 'ghost' })}
          </div>
          <p class="small muted">Targets are Coffeur’s plans and projections based on current strategies.</p>
        </div>
      </div>
    </div>
    <div class="journey__bar" aria-hidden="true"><span></span></div>
  </div>
</section>`;
}

export function home() {
  const featured = FEATURED.map((id) => menuItems.find((m) => m.id === id));
  return `<main id="main">
${hero()}
${chapters()}
${journey()}

<section class="section section--business glow-br" aria-labelledby="biz-title">
  <div class="container">
    ${sectionHead({
      id: 'biz-title',
      title: 'Grow with Coffeur',
      lead: 'More than a coffee brand: a proven business, a growing community and a long-term opportunity. Choose how you would like to work with us.',
      action: btn('Enquire now', '/business-opportunities/#enquire')
    })}
    ${opportunities()}
    <div class="home-formats">
      <h3 class="h3">Four formats, one standard</h3>
      ${formatsStrip(formats)}
    </div>
  </div>
</section>

<section class="section on-light" aria-labelledby="menu-title">
  <div class="container">
    ${sectionHead({
      id: 'menu-title',
      title: 'Made the same way, every time.',
      lead: 'Signature lattes, refreshing non-coffee drinks, frappes, croffles and cone ice cream, prepared to the same standard at every Coffeur.',
      action: btn('See the full menu', '/menu/', { variant: 'ghost' })
    })}
    <ul class="menu-grid menu-grid--featured" role="list">${featured.map((m) => menuCard(m, { dialog: false })).join('')}</ul>
  </div>
</section>

<section class="section" aria-labelledby="outlets-title">
  <div class="container">
    ${sectionHead({
      id: 'outlets-title',
      title: 'Find a Coffeur near you',
      lead: 'Four outlets in Pahang, Perak and Selangor, with Kuala Lumpur next.',
      action: btn('All outlets', '/outlets/', { variant: 'ghost' })
    })}
    ${outletCards(outlets)}
  </div>
</section>

<section class="section section--fmcg on-light" aria-labelledby="fmcg-title">
  <div class="container split">
    <figure class="media fmcg__photo">${img('premix/hero-bright', {
      alt: 'An open Coffeur Healthy Mix box with sachets, coconut and MCT oil in morning light',
      sizes: '(max-width: 900px) 92vw, 46vw'
    })}</figure>
    <div class="split__copy">
      <h2 class="h2" id="fmcg-title">Coffeur at home, at work and abroad</h2>
      <p class="lead">${esc(healthyMix.summary)}</p>
      <div class="btn-row">${shopButtons()}</div>
      <ul class="trade-links" role="list">${tradeRoutes
        .map(
          (t) =>
            `<li${ph(t.placeholder)}><a href="/products/#trade">${icon(t.icon)}<span><strong>${esc(t.title)}</strong>${esc(t.text)}</span></a></li>`
        )
        .join('')}</ul>
      <p class="small muted">Coming soon: ${comingSoon.map((c) => esc(c.title.replace('Coffeur ', ''))).join(', ')}.</p>
    </div>
  </div>
</section>

<section class="section section--tight" aria-labelledby="media-title">
  <div class="container">
    ${sectionHead({
      id: 'media-title',
      title: 'Loved by our community',
      lead: 'Customers, creators and our own team, sharing their Coffeur moments.',
      action: btn('Open the gallery', '/media/', { variant: 'ghost' })
    })}
    ${reelCards(reels.slice(0, 8))}
  </div>
</section>

<section class="section section--tight on-light" aria-label="Careers, app and delivery">
  <div class="container trio">
    <div class="trio__item">
      ${icon('briefcase')}
      <h2 class="h3">Join the team</h2>
      <p class="muted"${ph(roles.placeholder)}>We are hiring baristas, supervisors and more as Coffeur grows.</p>
      <a class="text-link" href="/careers/">See open roles</a>
    </div>
    <div class="trio__item">
      ${icon('smartphone')}
      <h2 class="h3">The Coffeur app is coming soon</h2>
      <p class="muted">Coffeur is coming to iOS and Android. Download links go live on release day.</p>
      ${storeBadges()}
    </div>
    <div class="trio__item">
      ${icon('bike')}
      <h2 class="h3">Coffeur, delivered</h2>
      <p class="muted">Order from your nearest outlet through our delivery partners.</p>
      ${deliveryLogos()}
    </div>
  </div>
</section>

<section class="section section--tight on-light">
  <div class="container">
    ${ctaBand({
      title: 'Be part of Coffeur’s growth story.',
      text: 'Partner with us and brew success together. Tell us what you have in mind, and our business development team will take it from there.',
      actions: btn('Enquire now', '/business-opportunities/#enquire') + btn('Contact us', '/contact/', { variant: 'ghost' })
    })}
  </div>
</section>
${videoDialog()}
</main>`;
}
