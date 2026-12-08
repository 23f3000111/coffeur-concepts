import { intro, formats } from '../content/company.js';
import { menuItems } from '../content/menu.js';
import { outlets } from '../content/outlets.js';
import { healthyMix, comingSoon, tradeRoutes } from '../content/products.js';
import { reels } from '../content/media.js';
import { roles } from '../content/careers.js';
import { esc, icon, img, btn, asset, ph } from './helpers.js';
import { sectionHead, opportunities, formatsStrip, outletCards, menuCard, reelCards, shopButtons, ctaBand, videoDialog } from './blocks.js';
import { storeBadges, deliveryLogos } from './layout.js';

const FEATURED = ['coffeur-latte', 'caramel-macchiato', 'spanish-latte', 'matcha-strawberry', 'lotus-biscoff-frappe', 'croffle-biscoff'];

/*
 * Hero background (stock footage, see scripts/assets.config.mjs): a still of the coffee pour that shows at once,
 * and is all that phones, reduced motion and data saver get, under the looping video that home.js loads on larger
 * screens and fades in once it plays.
 */
function heroMedia() {
  const wide = asset('hero/coffee-pour');
  const tall = asset('hero/coffee-pour-portrait');
  const film = asset('film/hero-coffee');
  return `<div class="story__media" data-story-media aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcset="${tall.srcset}" sizes="100vw" width="${tall.w}" height="${tall.h}">
        <img src="${wide.src}" srcset="${wide.srcset}" sizes="100vw" width="${wide.w}" height="${wide.h}" alt="" fetchpriority="high" decoding="async">
      </picture>
      <video class="story__film" data-story-film muted loop playsinline preload="none" data-src="${film.src}" width="${film.w}" height="${film.h}"></video>
    </div>`;
}

function story() {
  return `<section class="story" data-story aria-label="Introducing Coffeur">
  <div class="story__sticky">
    ${heroMedia()}
    <div class="story__shade" aria-hidden="true"></div>
    <canvas class="story__canvas" data-story-canvas aria-hidden="true"></canvas>
    <div class="container story__layer">
      <div class="story__panel" data-scene="0">
        <h1 class="display story__title"><span>More Than Coffee.</span> <span>A Growing Coffee Experience.</span></h1>
        <p class="lead">A homegrown Malaysian café brand from Pahang, growing through cafés, kiosks and retail coffee, and building that growth with partners across Malaysia.</p>
        <div class="btn-row">
          ${btn('Business opportunities', '/business-opportunities/')}
          ${btn('Explore Coffeur', '/about/', { variant: 'ghost' })}
          ${btn('Our products', '/products/', { variant: 'ghost' })}
        </div>
      </div>
      <div class="story__panel" data-scene="1">
        <h2 class="h1">From a home-based coffee journey to a growing café network.</h2>
        <dl class="story__facts">
          <div><dt>Founded in Pahang</dt><dd data-count="2022" data-plain>2022</dd></div>
          <div><dt>Active outlets</dt><dd data-count="4">4</dd></div>
          <div><dt>Customers</dt><dd data-count="20" data-suffix="K+">20K+</dd></div>
          <div><dt>Social followers</dt><dd data-count="600" data-suffix="K+">600K+</dd></div>
        </dl>
      </div>
      <div class="story__panel" data-scene="2">
        <h2 class="h1">Coffeur Healthy Mix</h2>
        <p class="lead">Premix coffee with MCT oil and stevia, in 25 g single-serve sachets. Café taste wherever your day takes you.</p>
        <div class="btn-row">${shopButtons()}</div>
        <a class="text-link" href="/products/#trade">Wholesale, distribution and export</a>
      </div>
      <div class="story__panel" data-scene="3">
        <h2 class="h1">4 outlets today. 10 in 2026. 50 in 2027.</h2>
        <p class="lead">Coffeur is expanding across Malaysia with licensing partners, investors and distributors. There is room for you in the next chapter.</p>
        <div class="btn-row">
          ${btn('Enquire now', '/business-opportunities/#enquire')}
          ${btn('How licensing works', '/business-opportunities/#system', { variant: 'ghost' })}
        </div>
        <p class="small muted">Targets are Coffeur’s plans and projections based on current strategies.</p>
      </div>
    </div>
    <ol class="story__progress" aria-hidden="true">
      <li>Welcome</li><li>Our journey</li><li>Healthy Mix</li><li>Grow with us</li>
    </ol>
    <p class="story__hint" aria-hidden="true">${icon('arrow-down')}Scroll</p>
  </div>
</section>`;
}

export function home() {
  const featured = FEATURED.map((id) => menuItems.find((m) => m.id === id));
  return `<main id="main">
${story()}

<section class="section glow-tl" aria-labelledby="about-title">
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

<section class="section section--fmcg" aria-labelledby="fmcg-title">
  <div class="container split">
    <div class="fmcg__visual">
      <div class="fmcg__glow" aria-hidden="true"></div>
      ${img('premix/box-sachet', { alt: 'Coffeur Healthy Mix retail box with a single sachet', sizes: '(max-width: 900px) 90vw, 46vw', cls: 'fmcg__pack' })}
    </div>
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

<section class="section section--tight" aria-label="Careers, app and delivery">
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

<section class="section section--tight">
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
