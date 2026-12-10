import { intro, formats } from '../content/company.js';
import { menuItems } from '../content/menu.js';
import { outlets } from '../content/outlets.js';
import { healthyMix, comingSoon, tradeRoutes } from '../content/products.js';
import { reels } from '../content/media.js';
import { roles } from '../content/careers.js';
import { esc, icon, img, btn, asset, ph } from './helpers.js';
import { socials } from '../content/site.js';
import { sectionHead, opportunities, formatsStrip, outletCards, menuCard, reelCards, shopButtons, ctaBand, videoDialog } from './blocks.js';
import { storeBadges, deliveryLogos } from './layout.js';

const FEATURED = ['coffeur-latte', 'caramel-macchiato', 'spanish-latte', 'matcha-strawberry', 'lotus-biscoff-frappe', 'croffle-biscoff'];

/*
 * Hero media (client-chosen Pexels footage, see scripts/assets.config.mjs): a still of the pour that shows at once, and
 * is all that phones, reduced motion and data saver get, under the looping video that home.js loads on larger screens.
 * On wide screens it sits in a box on the right of the hero, blended into the green; on phones it fills the top.
 */
function heroMedia() {
  const wide = asset('hero/pour');
  const tall = asset('hero/pour-portrait');
  const film = asset('film/hero-pour');
  return `<div class="story__media" data-story-media>
      <picture>
        <source media="(max-width: 759px), (max-aspect-ratio: 4/5)" srcset="${tall.srcset}" sizes="100vw" width="${tall.w}" height="${tall.h}">
        <img src="${wide.src}" srcset="${wide.srcset}" sizes="60vw" width="${wide.w}" height="${wide.h}" alt="" fetchpriority="high" decoding="async">
      </picture>
      <video class="story__film" data-story-film muted loop playsinline preload="none" data-src="${film.src}" width="${film.w}" height="${film.h}"></video>
    </div>`;
}

/*
 * The Healthy Mix panel shows a photo of the product (one of Coffeur's AI product scenes), in the same right-hand box as
 * the hero video. It replaced a 3D box and sachets that the client found unconvincing (Dec 2026).
 */
function productMedia() {
  const a = asset('premix/scene-warm');
  return `<div class="story__media story__media--product" data-story-product>
      <img src="${a.src}" srcset="${a.srcset}" sizes="(max-width: 759px) 100vw, 60vw" width="${a.w}" height="${a.h}" alt="" loading="lazy" fetchpriority="low" decoding="async">
    </div>`;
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
 * The home story: four panels that scroll like a normal page over a sticky stage. The stage shows the hero video for the
 * welcome and journey panels, then the 3D Healthy Mix box and the bean map of Malaysia (three/story.js, via home.js).
 */
function story() {
  return `<section class="story" data-story aria-label="Introducing Coffeur">
  <div class="story__stage" aria-hidden="true">
    ${heroMedia()}
    ${productMedia()}
    <canvas class="story__canvas" data-story-canvas></canvas>
    <ol class="story__progress"><li>Welcome</li><li>Our journey</li><li>Healthy Mix</li><li>Grow with us</li></ol>
  </div>
  <div class="story__panel story__panel--hero" data-scene="0">
    <div class="container">
      <div class="story__copy">
        <h1 class="display story__title"><span>More Than Coffee.</span> <span>A Growing Coffee Experience.</span></h1>
        <p class="lead">A homegrown Malaysian café brand from Pahang, growing through cafés, kiosks and retail coffee, and building that growth with partners across Malaysia.</p>
        <div class="btn-row">
          ${btn('Business opportunities', '/business-opportunities/')}
          ${btn('Explore Coffeur', '/about/', { variant: 'ghost' })}
          ${btn('Our products', '/products/', { variant: 'ghost' })}
        </div>
      </div>
      ${followBar()}
    </div>
  </div>
  <div class="story__panel" data-scene="1">
    <div class="container">
      <div class="story__copy">
        <h2 class="h1">From a home-based coffee journey to a growing café network.</h2>
        <dl class="story__facts">
          <div><dt>Founded in Pahang</dt><dd data-count="2022" data-plain>2022</dd></div>
          <div><dt>Active outlets</dt><dd data-count="4">4</dd></div>
          <div><dt>Customers</dt><dd data-count="20" data-suffix="K+">20K+</dd></div>
          <div><dt>Social followers</dt><dd data-count="600" data-suffix="K+">600K+</dd></div>
        </dl>
      </div>
    </div>
  </div>
  <div class="story__panel" data-scene="2">
    <div class="container">
      <div class="story__copy">
        <h2 class="h1">Coffeur Healthy Mix</h2>
        <p class="lead">Premix coffee with MCT oil and stevia, in 25 g single-serve sachets. Café taste wherever your day takes you.</p>
        <div class="btn-row">${shopButtons()}</div>
        <a class="text-link" href="/products/#trade">Wholesale, distribution and export</a>
      </div>
    </div>
  </div>
  <div class="story__panel" data-scene="3">
    <div class="container">
      <div class="story__copy">
        <h2 class="h1 lines"><span>4 outlets today.</span> <span>10 in 2026.</span> <span>50 in 2027.</span></h2>
        <p class="lead">Coffeur is expanding across Malaysia with licensing partners, investors and distributors. There is room for you in the next chapter.</p>
        <div class="btn-row">
          ${btn('Enquire now', '/business-opportunities/#enquire')}
          ${btn('How licensing works', '/business-opportunities/#system', { variant: 'ghost' })}
        </div>
        <p class="small muted">Targets are Coffeur’s plans and projections based on current strategies.</p>
      </div>
    </div>
  </div>
</section>`;
}

export function home() {
  const featured = FEATURED.map((id) => menuItems.find((m) => m.id === id));
  return `<main id="main">
${story()}

<section class="section on-light" aria-labelledby="about-title">
  <div class="container split">
    <div class="split__copy">
      <h2 class="h2" id="about-title">A homegrown café brand, built to be consistent.</h2>
      <p class="lead">${esc(intro.summary)}</p>
      <p class="muted prose">${esc(intro.today)}</p>
      <div class="btn-row" style="margin-top:8px">${btn('Our story', '/about/', { variant: 'ghost' })}</div>
    </div>
    <div class="home-about__media">
      <figure class="media home-about__main">${img('about/team-aeon', {
        alt: 'The Coffeur team and guests at the AEON Mall Shah Alam kiosk launch',
        sizes: '(max-width: 900px) 100vw, 50vw'
      })}</figure>
      <figure class="media home-about__inset">${img('about/home-station', {
        alt: 'The first Coffeur barista station, set up at home in 2022',
        sizes: '240px'
      })}<figcaption>Where it started, 2022</figcaption></figure>
    </div>
  </div>
</section>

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
