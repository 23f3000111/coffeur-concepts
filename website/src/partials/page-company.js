/** About, Business opportunities and Premix & FMCG pages. */
import * as company from '../content/company.js';
import { menuItems } from '../content/menu.js';
import { outlets, pipeline } from '../content/outlets.js';
import { healthyMix, comingSoon, tradeRoutes, businessContact } from '../content/products.js';
import { testimonials } from '../content/media.js';
import { site } from '../content/site.js';
import { PENINSULA, project, MAP_ASPECT } from '../content/malaysia.js';
import { esc, icon, img, btn, ph } from './helpers.js';
import {
  pageHero,
  sectionHead,
  features,
  timeline,
  steps,
  stats,
  formatsStrip,
  opportunities,
  quotes,
  shopButtons,
  ctaBand
} from './blocks.js';
import { enquiryForm } from './forms.js';
import { FAQ } from '../content/faq.js';

/* ---------- Malaysia footprint map (SVG) ---------- */
export function footprintMap() {
  const W = 440;
  const H = Math.round(W * MAP_ASPECT);
  const d = 'M' + PENINSULA.map((p) => project(p, W).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
  const pin = (o, cls) => {
    const [x, y] = project([o.lat, o.lng], W);
    return `<g class="map-pin ${cls}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${cls === 'is-open' ? 7 : 5}"></circle></g>`;
  };
  const open = outlets.filter((o) => o.status === 'operating');
  return `<figure class="footprint">
  <svg class="footprint__map" viewBox="-10 -10 ${W + 20} ${H + 20}" role="img" aria-labelledby="map-title">
    <title id="map-title">Map of Peninsular Malaysia showing ${open.length} operating Coffeur outlets and ${pipeline.sites.length} pipeline locations</title>
    <path class="map-land" d="${d}"></path>
    ${pipeline.sites.map((s) => pin(s, 'is-planned')).join('')}
    ${open.map((o) => pin(o, 'is-open')).join('')}
  </svg>
  <figcaption class="footprint__legend">
    <span><i class="dot dot--open"></i>Operating outlet</span>
    <span><i class="dot dot--planned"></i>Expansion pipeline</span>
  </figcaption>
</figure>`;
}

function footprintLists() {
  return `<div class="footprint__lists">
  <div>
    <h3 class="h4">Operating outlets</h3>
    <ol class="place-list">${outlets
      .filter((o) => o.status === 'operating')
      .map((o) => `<li><strong>${esc(o.name)}</strong><span>${esc([o.area, o.state].filter(Boolean).join(', '))}</span></li>`)
      .join('')}</ol>
  </div>
  <div${ph(pipeline.placeholder)}>
    <h3 class="h4">Expansion pipeline</h3>
    <ul class="place-list place-list--planned" role="list">${pipeline.sites
      .map((s) => `<li><strong>${esc(s.name)}</strong><span>${esc(s.state)}</span></li>`)
      .join('')}</ul>
  </div>
</div>`;
}

/* ---------- About ---------- */
export function about() {
  const eco = company.ecosystem
    .filter((e) => e.items.length)
    .map(
      (e) => `<li class="eco">
      <div class="eco__thumbs">${e.items
        .map((id) => menuItems.find((m) => m.id === id))
        .map((m) => `<span class="media">${img(m.img, { alt: m.name, sizes: '120px' })}</span>`)
        .join('')}</div>
      <h3 class="h4">${esc(e.title)}</h3><p class="muted small">${esc(e.text)}</p></li>`
    )
    .join('');
  return `<main id="main">
${pageHero({
  crumb: 'About',
  title: 'A growing Malaysian café brand',
  lead: esc(company.intro.summary),
  photo: 'outlets/aeon-kiosk',
  photoAlt: 'The Coffeur kiosk at AEON Mall Shah Alam'
})}

<section class="section" aria-labelledby="who-title">
  <div class="container split split--top">
    <div class="split__copy">
      <h2 class="h2" id="who-title">Who we are</h2>
      <p class="lead">${esc(company.intro.today)}</p>
    </div>
    <div>
      <h3 class="h4 muted" style="margin-bottom:28px">What Coffeur focuses on today</h3>
      ${features(company.focus, { cols: 2 })}
    </div>
  </div>
</section>

<section class="section on-panel vm" aria-label="Vision and mission">
  <div class="container vm__grid">
    <div class="vm__item">${icon('telescope')}<h2 class="h3">Vision</h2><p class="vm__text">${esc(company.vision)}</p></div>
    <div class="vm__item">${icon('flag')}<h2 class="h3">Mission</h2><p class="vm__text">${esc(company.mission)}</p></div>
  </div>
</section>

<section class="section" aria-labelledby="values-title">
  <div class="container">
    ${sectionHead({ id: 'values-title', title: 'What we value' })}
    ${features(company.values, { cols: 4 })}
  </div>
</section>

<section class="section on-light" aria-labelledby="journey-title">
  <div class="container">
    ${sectionHead({
      id: 'journey-title',
      title: 'The Coffeur journey',
      lead: 'From a simple home-based coffee journey to a growing café brand. Every step is guided by passion, consistency and our commitment to serve quality and meaningful café experiences.'
    })}
    ${timeline(company.milestones)}
    <div class="beginnings"${ph('2022 details are from Coffeur’s earlier About page; confirm against the 2023 first-outlet milestone')}>
      <h3 class="h3">How it started</h3>
      <ul class="beginnings__grid" role="list">
        ${company.homeBeginnings
          .map(
            (b, i) =>
              `<li><figure class="media">${img(['about/first-machine', 'about/home-station', 'about/first-counter'][i], {
                alt: '',
                sizes: '(max-width: 900px) 100vw, 33vw'
              })}</figure><h4 class="h4">${esc(b.title)}</h4><p class="small">${esc(b.text)}</p></li>`
          )
          .join('')}
      </ul>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="eco-title">
  <div class="container">
    ${sectionHead({
      id: 'eco-title',
      title: 'Our business and product ecosystem',
      lead: 'Coffeur operates through multiple café formats, supported by a food, beverage and retail product range designed for different locations and customer needs.'
    })}
    ${formatsStrip(company.formats)}
    <ul class="eco-list" role="list">${eco}
      <li class="eco"><div class="eco__thumbs eco__thumbs--pack"><span class="media">${img('premix/box-sachet', {
        alt: 'Coffeur Healthy Mix',
        sizes: '160px'
      })}</span></div><h3 class="h4">Retail: premix coffee</h3><p class="muted small">Premium premix coffee with MCT oil and stevia. <a class="text-link" href="/products/">Healthy Mix</a></p></li>
    </ul>
  </div>
</section>

<section class="section on-panel" aria-labelledby="trade-title">
  <div class="container">
    ${sectionHead({
      id: 'trade-title',
      title: 'FMCG, production and trade',
      lead: 'Beyond our cafés, Coffeur develops retail coffee products and works with partners on wholesale, distribution and international trade.',
      action: btn('Premix & FMCG', '/products/', { variant: 'ghost' })
    })}
    <ul class="features" role="list" style="--cols:4">${tradeRoutes
      .map((t) => `<li class="feature"${ph(t.placeholder)}>${icon(t.icon)}<h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`)
      .join('')}</ul>
  </div>
</section>

<section class="section" aria-labelledby="system-title">
  <div class="container">
    ${sectionHead({
      id: 'system-title',
      title: 'The system behind every cup',
      lead: 'Behind every great cup is a system built on quality, consistency and teamwork. We keep it simple, scalable and sustainable, so our partners can grow with confidence.'
    })}
    ${steps(company.systemSteps)}
    <div class="quality">
      <h3 class="h3">Quality and consistency, every time</h3>
      <ul class="check-list" role="list">${company.quality
        .map((q) => `<li>${icon('circle-check')}<span><strong>${esc(q.title)}</strong>${esc(q.text)}</span></li>`)
        .join('')}</ul>
    </div>
  </div>
</section>

<section class="section on-panel" aria-labelledby="numbers-title">
  <div class="container">
    ${sectionHead({ id: 'numbers-title', title: 'Coffeur by the numbers', lead: 'From local roots to a national footprint.' })}
    ${stats(company.numbers, { note: company.targetsNote })}
  </div>
</section>

<section class="section" aria-labelledby="next-title">
  <div class="container">
    ${sectionHead({ id: 'next-title', title: 'The next chapter', lead: 'Our journey ahead is bigger, and we want you to be part of it.' })}
    ${timeline(company.nextChapter)}
  </div>
</section>

<section class="section section--tight" aria-labelledby="people-title">
  <div class="container">
    ${sectionHead({ id: 'people-title', title: 'Powered by our people', lead: 'The baristas and crew who make every Coffeur cup.' })}
    <ul class="people" role="list">${[1, 2, 3, 4, 5]
      .map((n) => `<li class="media">${img(`people/crew-${n}`, { alt: 'A Coffeur barista at work', sizes: '(max-width: 700px) 50vw, 20vw' })}</li>`)
      .join('')}</ul>
  </div>
</section>

<section class="section section--tight">
  <div class="container">${ctaBand({
    title: 'Be part of Coffeur’s growth story.',
    text: 'Partner with us. Brew success together.',
    actions: btn('Business opportunities', '/business-opportunities/') + btn('Contact us', '/contact/', { variant: 'ghost' })
  })}</div>
</section>
</main>`;
}

/* ---------- Business opportunities ---------- */
export function business() {
  return `<main id="main">
${pageHero({
  crumb: 'Business opportunities',
  title: 'Grow with Coffeur',
  lead: 'Licensing, investment, wholesale, distribution and import/export opportunities with a homegrown Malaysian café brand that is scaling up.',
  actions: btn('Enquire now', '#enquire') + btn('How it works', '#system', { variant: 'ghost' }),
  photo: 'outlets/aeon-sign',
  photoAlt: 'The illuminated Coffeur sign above the AEON Mall Shah Alam kiosk'
})}

<section class="section" aria-labelledby="why-title">
  <div class="container">
    ${sectionHead({
      id: 'why-title',
      title: 'Why partner with Coffeur',
      lead: 'More than a coffee brand: a proven business, a growing community and a long-term opportunity.'
    })}
    ${features(company.whyPartner, { cols: 3 })}
  </div>
</section>

<section class="section on-panel" aria-labelledby="types-title">
  <div class="container">
    ${sectionHead({ id: 'types-title', title: 'Ways to work with us', lead: 'Pick the route that fits you. Each one goes to the right person in our team.' })}
    ${opportunities()}
  </div>
</section>

<section class="section" aria-labelledby="formats-title">
  <div class="container">
    ${sectionHead({
      id: 'formats-title',
      title: 'Licensing formats',
      lead: 'Four ways to bring Coffeur to your location, from a full shop lot café to a flexible kiosk.'
    })}
    ${formatsStrip(company.formats)}
  </div>
</section>

<section class="section on-light" id="system" aria-labelledby="sys-title">
  <div class="container">
    ${sectionHead({
      id: 'sys-title',
      title: 'How the Coffeur system works',
      lead: 'Every outlet follows the same six steps, from choosing the site to growing performance.'
    })}
    ${steps(company.systemSteps)}
  </div>
</section>

<section class="section" aria-labelledby="support-title">
  <div class="container">
    ${sectionHead({ id: 'support-title', title: 'How we support our partners', lead: 'You run the outlet. We back you with the brand, the recipes and the know-how.' })}
    ${features(company.partnerSupport, { cols: 4, sub: true })}
  </div>
</section>

<section class="section on-panel" aria-labelledby="footprint-title">
  <div class="container">
    ${sectionHead({
      id: 'footprint-title',
      title: 'Our footprint and where we are heading',
      lead: '4 active outlets today, 10 targeted for 2026 and 50 for 2027, through strategic locations, scalable formats and long-term partnerships.'
    })}
    <div class="footprint-grid">${footprintMap()}${footprintLists()}</div>
    <div style="margin-top:40px">${stats(company.numbers, { note: company.targetsNote })}</div>
  </div>
</section>

<section class="section" aria-labelledby="chapter-title">
  <div class="container">
    ${sectionHead({ id: 'chapter-title', title: 'The next chapter', lead: 'Our journey ahead is bigger, and we want you to be part of it.' })}
    ${timeline(company.nextChapter)}
  </div>
</section>

<section class="section section--tight" aria-labelledby="faq-title">
  <div class="container split split--top">
    <div class="split__copy">
      <h2 class="h2" id="faq-title">Questions partners ask</h2>
      <p class="lead">Can’t see your question? Ask it in the enquiry form and we will answer it on the call.</p>
    </div>
    <div class="faq"${ph('FAQ answers to be approved by Coffeur')}>${FAQ.map(
      (f) => `<details><summary>${esc(f.q)}${icon('plus')}</summary><div class="faq__body"><p>${esc(f.a)}</p></div></details>`
    ).join('')}</div>
  </div>
</section>

<section class="section enquire" id="enquire" aria-labelledby="enquire-title">
  <div class="container enquire__grid">
    <div class="enquire__aside">
      <h2 class="h2" id="enquire-title">Start your enquiry</h2>
      <p class="lead">Tell us a little about yourself and what you have in mind. It takes about two minutes.</p>
      <ol class="next-steps">
        <li><strong>We receive your enquiry</strong><span>You get an email confirmation with your reference number.</span></li>
        <li><strong>Our team reviews it</strong><span>Your enquiry goes to the business development team for your chosen route.</span></li>
        <li><strong>We contact you</strong><span>We call or email to talk through formats, locations and next steps.</span></li>
      </ol>
      <div class="enquire__contact">
        <p class="small muted">Prefer to talk first?</p>
        <p><strong>${esc(businessContact.name)}</strong><br><span class="muted small">${esc(businessContact.role)}</span></p>
        <p><a href="mailto:${site.email}">${site.email}</a><br><a href="tel:${site.phone}">${site.phoneDisplay}</a></p>
      </div>
    </div>
    <div class="enquire__form">${enquiryForm()}</div>
  </div>
</section>
</main>`;
}

/* ---------- Premix & FMCG ---------- */
export function products() {
  return `<main id="main">
<section class="page-hero product-hero glow-tl">
  <div class="container page-hero__grid">
    <div class="page-hero__copy">
      <nav aria-label="Breadcrumb"><ol class="crumbs" role="list"><li><a href="/">Home</a></li><li aria-current="page">Premix & FMCG</li></ol></nav>
      <h1 class="display">Coffeur Healthy Mix</h1>
      <p class="lead">${esc(healthyMix.summary)}</p>
      <div class="btn-row">${shopButtons()}</div>
      <a class="text-link" href="#trade">Wholesale, distribution and export</a>
    </div>
    <div class="product-hero__visual">
      <div class="fmcg__glow" aria-hidden="true"></div>
      ${img('premix/box-sachet', { alt: 'Coffeur Healthy Mix box and a 25 g sachet', priority: true, sizes: '(max-width: 900px) 90vw, 45vw', cls: 'fmcg__pack' })}
    </div>
  </div>
</section>

<section class="section section--tight" aria-labelledby="hl-title">
  <div class="container">
    <h2 class="visually-hidden" id="hl-title">Product highlights</h2>
    ${features(healthyMix.highlights, { cols: 3 })}
    <p class="ingredients"><strong>Ingredients:</strong> ${healthyMix.ingredients.map(esc).join(', ')}.</p>
  </div>
</section>

<section class="section on-light" aria-labelledby="packs-title">
  <div class="container">
    ${sectionHead({ id: 'packs-title', title: 'Pack options', lead: 'One focused product, two ways to buy it.' })}
    <ul class="packs" role="list">
      ${healthyMix.packs
        .map(
          (p) =>
            `<li class="pack"><div class="pack__img">${img(p.img, { alt: `Coffeur Healthy Mix ${p.title.toLowerCase()}`, sizes: '(max-width: 800px) 90vw, 40vw' })}</div><h3 class="h3">${esc(
              p.title
            )}</h3><p>${esc(p.text)}</p></li>`
        )
        .join('')}
    </ul>
    <ul class="lifestyle" role="list">
      <li class="media">${img('premix/lifestyle-hand', { alt: 'A Healthy Mix sachet held over coffee beans', sizes: '(max-width: 800px) 50vw, 25vw' })}</li>
      <li class="media">${img('premix/lifestyle-open', { alt: 'An open Healthy Mix box with sachets inside', sizes: '(max-width: 800px) 50vw, 25vw' })}</li>
      <li class="media lifestyle__wide">${img('premix/lifestyle-wide', { alt: 'Healthy Mix boxes with MCT oil, coconut and coffee beans', sizes: '(max-width: 800px) 100vw, 50vw' })}</li>
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="reviews-title">
  <div class="container">
    ${sectionHead({ id: 'reviews-title', title: 'What buyers say', lead: 'Feedback from Healthy Mix buyers on Shopee, in their own words.' })}
    ${quotes(testimonials)}
  </div>
</section>

<section class="section section--tight" aria-labelledby="soon-title">
  <div class="container">
    ${sectionHead({ id: 'soon-title', title: 'Coming soon to the Coffeur range' })}
    <ul class="soon" role="list">${comingSoon
      .map((c) => `<li>${icon(c.icon)}<div><span class="status status--soon">Coming soon</span><h3 class="h4">${esc(c.title)}</h3><p class="muted small">${esc(c.text)}</p></div></li>`)
      .join('')}</ul>
  </div>
</section>

<section class="section on-panel" id="trade" aria-labelledby="trade-title">
  <div class="container">
    ${sectionHead({
      id: 'trade-title',
      title: 'Wholesale, distribution and export',
      lead: 'Healthy Mix is Coffeur’s priority retail product for onboarding and market development, suited to retail shelves, specialty food distribution, gifting and international markets.',
      action: btn('Enquire about trade', '/business-opportunities/?type=wholesale#enquire')
    })}
    <ul class="features" role="list" style="--cols:4">${tradeRoutes
      .map((t) => `<li class="feature"${ph(t.placeholder)}>${icon(t.icon)}<h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></li>`)
      .join('')}</ul>
    <div class="trade-detail">
      <div>
        <h3 class="h3">Product and pack configuration</h3>
        <dl class="spec">${healthyMix.spec.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="small muted" style="margin-top:14px">${esc(healthyMix.specNote)}</p>
      </div>
      <div class="trade-detail__side">
        <h3 class="h3">Quality and export support</h3>
        <ul class="certs" role="list">${healthyMix.certs.map((c) => `<li><strong>${esc(c.name)}</strong><span>${esc(c.text)}</span></li>`).join('')}</ul>
        <h4 class="h4" style="margin-top:28px">Documents available on request</h4>
        <ul class="doc-list">${healthyMix.documents.map((d) => `<li>${icon('file-text')}${esc(d)}</li>`).join('')}</ul>
        <p class="small muted">${esc(healthyMix.exportNote)}</p>
        <div class="btn-row" style="margin-top:22px">${btn('Enquire about export', '/business-opportunities/?type=export#enquire')}</div>
      </div>
    </div>
  </div>
</section>
</main>`;
}
