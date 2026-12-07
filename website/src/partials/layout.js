/** Site chrome: <head>, header, mobile menu, footer and the chat assistant. */
import { pages, pageById, SITE_URL } from '../content/pages.js';
import { site, socials, deliveryPartners, app } from '../content/site.js';
import { esc, icon, logo, btn, ph } from './helpers.js';
import { jsonLd } from './seo.js';

const NAV = ['about', 'menu', 'outlets', 'products', 'media', 'careers', 'contact'];

export function head(ctx) {
  const page = pageById(ctx.page);
  const url = SITE_URL + (page.path === '/404.html' ? '/' : page.path);
  const og = `${SITE_URL}/og-image.jpg`;
  const ga = site.ga4
    ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.ga4}');</script>`
    : '';
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${process.env.SITE_NOINDEX ? '<meta name="robots" content="noindex, nofollow">' : ''}
${page.noindex ? (process.env.SITE_NOINDEX ? '' : '<meta name="robots" content="noindex">') : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#04120d">
<meta name="color-scheme" content="dark light">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Coffeur">
<meta property="og:locale" content="en_MY">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${site.searchConsole ? `<meta name="google-site-verification" content="${esc(site.searchConsole)}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/src/styles/main.css">
${jsonLd(ctx.page)}
${ga}`;
}

function navLink(id, cls = '') {
  const p = pageById(id);
  return `<a${cls ? ` class="${cls}"` : ''} href="${p.path}"${p.id === this?.page ? ' aria-current="page"' : ''}>${esc(p.nav)}</a>`;
}

export function header(ctx) {
  const link = navLink.bind(ctx);
  const bizCurrent = ctx.page === 'business-opportunities' ? ' aria-current="page"' : '';
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="/" aria-label="Coffeur home">${logo({ title: '', cls: 'brand__logo' })}</a>
    <nav class="primary-nav" aria-label="Main">
      <ul role="list">${NAV.map((id) => `<li>${link(id)}</li>`).join('')}</ul>
    </nav>
    <a class="btn btn--gold btn--sm header-cta" href="/business-opportunities/"${bizCurrent}>Business opportunities</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
      <span class="menu-toggle__bars"></span><span class="visually-hidden">Menu</span>
    </button>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-mobile-menu inert>
  <nav aria-label="Main">
    <ul role="list">
      <li>${link('business-opportunities', 'mobile-menu__link')}</li>
      ${NAV.map((id) => `<li>${link(id, 'mobile-menu__link')}</li>`).join('')}
    </ul>
  </nav>
  <div class="mobile-menu__foot">
    ${btn('Enquire now', '/business-opportunities/#enquire')}
    <div class="socials">${socials.map(socialLink).join('')}</div>
  </div>
</div>`;
}

const socialLink = (s) =>
  `<a href="${s.url}" target="_blank" rel="noopener">${icon(s.icon, { label: `Coffeur on ${s.label}` })}</a>`;

export function storeBadges() {
  return `<div class="store-badges">${app.stores
    .map(
      (s) =>
        `<span class="store-badge" role="img" aria-label="${esc(`${s.label}: ${app.status.toLowerCase()}`)}">${icon(s.icon)}<span><small>${esc(
          s.small
        )}</small><strong>${esc(s.label)}</strong></span></span>`
    )
    .join('')}</div>`;
}

export function deliveryLogos() {
  return `<div class="partner-logos">${deliveryPartners
    .map((d) => {
      const inner = `${icon(d.icon)}<span class="partner-logo__name">${esc(d.label)}</span>`;
      return d.url
        ? `<a class="partner-logo partner-logo--${d.id}" href="${d.url}" target="_blank" rel="noopener"${ph(d.placeholder)}>${inner}</a>`
        : `<span class="partner-logo partner-logo--${d.id}"${ph(d.placeholder)}>${inner}</span>`;
    })
    .join('')}</div>`;
}

export function footer() {
  const col = (title, links) =>
    `<div class="footer-col"><h2>${esc(title)}</h2><ul role="list">${links.map(([label, href]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul></div>`;
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        <a href="/" aria-label="Coffeur home">${logo({ title: '', cls: 'footer-logo' })}</a>
        <p>A homegrown Malaysian café brand, founded in Pahang in 2022 and growing through cafés, kiosks and retail coffee.</p>
        <div class="socials" style="margin-top:22px">${socials.map(socialLink).join('')}</div>
      </div>
      ${col('Coffeur', [
        ['About us', '/about/'],
        ['Café menu', '/menu/'],
        ['Outlets', '/outlets/'],
        ['Customer & influencer media', '/media/'],
        ['Careers', '/careers/']
      ])}
      ${col('Work with us', [
        ['Licensing', '/business-opportunities/?type=licensing#enquire'],
        ['Investors', '/business-opportunities/?type=investor#enquire'],
        ['Wholesale & distribution', '/business-opportunities/?type=wholesale#enquire'],
        ['Import / export', '/business-opportunities/?type=export#enquire'],
        ['Healthy Mix premix', '/products/']
      ])}
      <div class="footer-col"><h2>Contact</h2><ul role="list">
        <li><a href="mailto:${site.email}">${site.email}</a></li>
        <li><a href="tel:${site.phone}">${site.phoneDisplay}</a></li>
        <li><a href="/contact/">Send us a message</a></li>
      </ul></div>
    </div>
    <div class="footer-strip">
      <div class="footer-col"><h2>Order Coffeur delivered</h2>${deliveryLogos()}</div>
      <div class="footer-col"><h2>The Coffeur app is coming soon</h2>${storeBadges()}</div>
    </div>
    <div class="footer-legal">
      <span>© ${year} ${site.legalName}. ${site.tagline}.</span>
      <span><a href="/privacy/">Privacy notice</a></span>
    </div>
    <div class="footer-wordmark" aria-hidden="true">${logo({ variant: 'word', title: '' })}</div>
  </div>
</footer>`;
}

export function chat() {
  return `<div class="chat" data-chat data-endpoint="${esc(site.formEndpoint)}">
  <div class="chat__panel" id="chat-panel" role="dialog" aria-label="Ask Coffeur" aria-modal="false" inert>
    <div class="chat__head">
      <span class="chat__avatar">${logo({ variant: 'mark', title: '' })}</span>
      <div><strong>Ask Coffeur</strong><small>Quick answers about Coffeur</small></div>
    </div>
    <div class="chat__log" data-chat-log aria-live="polite"></div>
    <div class="chat__chips" data-chat-chips></div>
    <form class="chat__form" data-chat-form>
      <label class="visually-hidden" for="chat-input">Type a question</label>
      <input id="chat-input" name="q" autocomplete="off" placeholder="Ask about licensing, menu, outlets…" maxlength="300">
      <button type="submit" aria-label="Send">${icon('send')}</button>
    </form>
  </div>
  <button class="chat__toggle" type="button" aria-expanded="false" aria-controls="chat-panel" data-chat-toggle>
    ${icon('message-circle')}<span class="visually-hidden">Ask Coffeur</span>
  </button>
</div>`;
}

export const navPages = () => pages.filter((p) => p.nav);
