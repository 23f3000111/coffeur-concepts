/** Reusable content blocks, rendered to static HTML at build time. */
import { menuItems, menuCategories } from '../content/menu.js';
import { outlets, mapsPlaceholder } from '../content/outlets.js';
import { shops } from '../content/site.js';
import { esc, icon, img, ph, btn, logo, asset } from './helpers.js';

/**
 * Inner page hero. Variants: plain, with a media card (media), with a full-bleed photo (photo), or full height with a
 * picture filling the right side and blending into the green (side: an image key, sideAlt, sidePos = object-position),
 * the look of the home hero, used where the client asked for a hero that "covers the full page with a blend".
 * sideFit keeps a portrait picture whole enough to show its subject (face to counter) in a frame on the right, and fills
 * the rest of the right half with its blurred copy (`<side>-soft` in the manifest) that fades into the green.
 */
export function pageHero({ crumb, title, lead, actions = '', after = '', media = '', photo, photoAlt = '', side, sideAlt = '', sidePos = '50% 50%', sidePortrait = false, sideFit = false, sideHtml = '', cls = '' }) {
  const crumbs = crumb
    ? `<nav aria-label="Breadcrumb"><ol class="crumbs" role="list"><li><a href="/">Home</a></li><li aria-current="page">${esc(crumb)}</li></ol></nav>`
    : '';
  const copy = `${crumbs}<h1 class="display">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${actions ? `<div class="btn-row">${actions}</div>` : ''}${after}`;
  if (side || sideHtml) {
    const picture = side && img(side, { alt: sideAlt, priority: true, sizes: '(max-width: 759px) 100vw, 58vw' });
    const inner = sideFit ? `${img(`${side}-soft`, { cls: 'page-hero__ambient', placeholder: false })}<div class="page-hero__frame">${picture}</div>` : picture;
    const box = sideHtml || `<div class="page-hero__side" style="--side-pos:${sidePos}">${inner}</div>`;
    return `<section class="page-hero page-hero--side${sidePortrait ? ' page-hero--portrait' : ''}${sideFit ? ' page-hero--fit' : ''} ${cls}">
  ${box}
  <div class="container"><div class="page-hero__copy">${copy}</div></div>
</section>`;
  }
  if (photo) {
    return `<section class="page-hero page-hero--photo ${cls}">
  <div class="page-hero__bg">${img(photo, { alt: photoAlt, priority: true })}</div>
  <div class="container"><div class="page-hero__copy">${crumbs}<h1 class="display">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${
      actions ? `<div class="btn-row">${actions}</div>` : ''
    }</div></div>
</section>`;
  }
  return `<section class="page-hero glow-tl ${cls}">
  <div class="container page-hero__grid">
    <div class="page-hero__copy">${crumbs}<h1 class="display">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${
      actions ? `<div class="btn-row">${actions}</div>` : ''
    }</div>
    ${media ? `<div class="page-hero__media">${media}</div>` : ''}
  </div>
</section>`;
}

export function sectionHead({ title, lead, action = '', center = false, tag = 'h2', id }) {
  return `<div class="section-head${center ? ' section-head--center' : ''}"><div><${tag} class="h2"${id ? ` id="${id}"` : ''}>${title}</${tag}>${
    lead ? `<p class="lead">${lead}</p>` : ''
  }</div>${action ? `<div>${action}</div>` : ''}</div>`;
}

export function features(items, { cols = 3, sub = false } = {}) {
  return `<ul class="features" role="list" style="--cols:${cols}">${items
    .map(
      (f) =>
        `<li class="feature">${f.icon ? icon(f.icon) : ''}<h3>${esc(f.title)}</h3>${f.text ? `<p>${esc(f.text)}</p>` : ''}${
          sub && f.items ? `<ul>${f.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''
        }</li>`
    )
    .join('')}</ul>`;
}

export function timeline(items) {
  return `<ol class="timeline" style="--cols:${items.length}">${items
    .map(
      (m) =>
        `<li${m.now ? ' class="is-now"' : ''}><span class="year">${esc(m.year)}</span><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p></li>`
    )
    .join('')}</ol>`;
}

export function steps(items) {
  return `<ol class="steps">${items.map((s) => `<li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>`;
}

export function stats(items, { note } = {}) {
  return `<div class="stats" data-stats>${items
    .map(
      (n) =>
        `<div class="stat"><span class="figure-num" data-count="${n.value}">${n.value}${n.suffix ? `<sup>${esc(n.suffix)}</sup>` : ''}</span><p>${esc(
          n.label
        )}</p></div>`
    )
    .join('')}</div>${note ? `<p class="small muted" style="margin-top:18px">${esc(note)}</p>` : ''}`;
}

export function formatsStrip(items) {
  return `<ul class="formats" role="list">${items
    .map(
      (f) =>
        `<li class="format">${
          f.img
            ? `<div class="media">${img(f.img, { alt: '', sizes: '(max-width: 1000px) 50vw, 25vw' })}</div>`
            : `<div class="media media--plan">${icon(f.icon)}</div>`
        }<h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></li>`
    )
    .join('')}</ul>`;
}

export const OPPORTUNITIES = [
  {
    id: 'licensing',
    icon: 'store',
    title: 'Licensing',
    text: 'Open a Coffeur café, mall outlet, petrol station café or kiosk with our brand, recipes, training and operations support.'
  },
  {
    id: 'investor',
    icon: 'trending-up',
    title: 'Investors',
    text: 'Back the growth of a homegrown café brand that plans to reach 10 outlets in 2026 and 50 in 2027.'
  },
  {
    id: 'wholesale',
    icon: 'boxes',
    title: 'Wholesale / distribution',
    text: 'Stock or distribute Coffeur Healthy Mix premix coffee for retail shelves, offices, gifting and food service.'
  },
  {
    id: 'export',
    icon: 'globe',
    title: 'Import / export',
    text: 'Take a Malaysian premix brand to your market, with Halal, HACCP, GMP and MeSTI documentation available.'
  }
];

export function opportunities() {
  return `<ul class="opps" role="list">${OPPORTUNITIES.map(
    (o) =>
      `<li class="opp">${icon(o.icon)}<h3>${esc(o.title)}</h3><p>${esc(o.text)}</p><a class="text-link" href="/business-opportunities/?type=${
        o.id
      }#enquire">Enquire about ${esc(o.title.toLowerCase())}</a></li>`
  ).join('')}</ul>`;
}

export function outletCards(list = outlets) {
  return `<ul class="outlets" role="list">${list
    .map((o) => {
      const soon = o.status === 'coming-soon';
      const media = soon
        ? `<div class="media">${logo({ variant: 'mark', title: '' })}</div>`
        : `<div class="media"${ph(o.imgPlaceholder)}>${img(o.img, {
            alt: `Coffeur ${o.name}`,
            sizes: '(max-width: 520px) 100vw, (max-width: 800px) 50vw, (max-width: 1200px) 33vw, 20vw'
          })}</div>`;
      return `<li class="outlet${soon ? ' outlet--soon' : ''}">${media}<div class="outlet__meta"><span class="status${soon ? ' status--soon' : ''}">${
        soon ? 'Coming soon' : 'Open now'
      }</span><h3>${esc(o.name)}</h3><p class="small">${esc([o.area, o.state].filter(Boolean).join(', '))}${soon ? '' : `. ${esc(o.format)}`}</p><p${ph(
        o.placeholder
      )}>${esc(o.text)}</p><button class="outlet__map" type="button" data-outlet="${o.id}">${icon('map-pin')}<span>Map &amp; directions<span class="visually-hidden"> to Coffeur ${esc(
        o.name
      )}</span></span></button></div></li>`;
    })
    .join('')}</ul>
${outletDialog(list)}`;
}

/*
 * Clicking an outlet opens this dialog: the outlet on an embedded Google map (loaded only then), a route from the
 * visitor's location on request, and links that open directions in Google Maps or Waze (js/outlets.js).
 */
function outletDialog(list) {
  const data = list.map((o) => ({
    id: o.id,
    name: `Coffeur ${o.name}`,
    where: [o.area, o.state].filter(Boolean).join(', '),
    soon: o.status === 'coming-soon',
    query: o.mapQuery
  }));
  return `<dialog class="dialog outlet-dialog" data-outlet-dialog aria-labelledby="outlet-dialog-title">
  <button class="dialog__close" type="button" data-dialog-close>${icon('x')}<span class="visually-hidden">Close map</span></button>
  <div class="outlet-dialog__head"><span class="status" data-outlet-status>Open now</span><h2 class="h3" id="outlet-dialog-title" data-outlet-name>Coffeur</h2><p class="small" data-outlet-where></p></div>
  <div class="outlet-dialog__map"${ph(mapsPlaceholder)}><iframe title="Map showing the outlet" data-outlet-frame src="about:blank" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
  <div class="outlet-dialog__foot">
    <button class="btn btn--gold btn--sm" type="button" data-outlet-route>${icon('locate-fixed')}<span>Route from my location</span></button>
    <a class="btn btn--ghost btn--sm" data-outlet-gmaps href="https://www.google.com/maps" target="_blank" rel="noopener">${icon('si-googlemaps')}<span>Google Maps</span></a>
    <a class="btn btn--ghost btn--sm" data-outlet-waze href="https://waze.com" target="_blank" rel="noopener">${icon('si-waze')}<span>Waze</span></a>
    <p class="small outlet-dialog__note" data-outlet-note role="status"></p>
  </div>
</dialog>
<script type="application/json" id="outlet-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

export function menuCard(item, { sizes = '(max-width: 600px) 50vw, 240px', dialog = true } = {}) {
  const cat = menuCategories.find((c) => c.id === item.cat);
  const meta = item.tag || cat.name;
  const inner = `<div class="media">${img(item.img, { alt: item.name, sizes })}</div><span><span class="menu-item__name">${esc(
    item.name
  )}</span><span class="menu-item__meta">${esc(meta)}</span></span>`;
  return `<li class="menu-item" data-cat="${item.cat}"${ph(item.placeholder)}>${
    dialog ? `<button type="button" data-menu-open="${item.id}">${inner}</button>` : inner
  }</li>`;
}

export function menuGrid(items = menuItems) {
  return `<ul class="menu-grid" role="list" data-menu-grid>${items.map((m) => menuCard(m)).join('')}</ul>`;
}

export function reelCards(list, { grid = false } = {}) {
  return `<ul class="reels${grid ? ' reels--grid' : ''}" role="list">${list
    .map((r) => {
      const v = asset(r.video);
      return `<li class="reel" data-source="${esc(r.source)}"><button type="button" data-reel="${v.src}" data-reel-title="${esc(r.title)}" data-poster="${v.poster}">
  <div class="media"><img src="${v.poster}" width="${v.w}" height="${v.h}" alt="" loading="lazy" decoding="async"></div>
  <span class="reel__play">${icon('play')}</span>
  <span class="reel__caption"><small>${esc(r.source)}</small><strong>${esc(r.title)}</strong></span>
  <span class="visually-hidden">Play video: ${esc(r.title)}</span>
</button></li>`;
    })
    .join('')}</ul>`;
}

export function quotes(list) {
  const stars = `<span class="stars" aria-label="Rated 5 out of 5">${icon('star').repeat(5)}</span>`;
  return `<ul class="quotes" role="list">${list
    .map(
      (t) =>
        `<li><figure class="quote">${stars}<blockquote><p>${esc(t.quote)}</p></blockquote>${
          t.gist ? `<p class="translation">In short: ${esc(t.gist)}</p>` : ''
        }<figcaption>${esc(t.source)}</figcaption></figure></li>`
    )
    .join('')}</ul>`;
}

export function shopButtons({ size } = {}) {
  return shops
    .map((s, i) =>
      btn(`Buy on ${s.label}`, s.url, {
        variant: i === 0 ? 'gold' : 'ghost',
        size,
        iconName: s.icon,
        attrs: `target="_blank" rel="noopener"${ph(s.placeholder)}`
      })
    )
    .join('');
}

export function ctaBand({ title, text, actions }) {
  return `<div class="cta-band"><div><h2 class="h2">${title}</h2>${text ? `<p>${text}</p>` : ''}</div><div class="btn-row">${actions}</div>${logo({
    variant: 'mark',
    title: '',
    cls: 'cta-band__mark'
  })}</div>`;
}

export function videoDialog() {
  return `<dialog class="dialog dialog--video" data-video-dialog aria-label="Video">
  <button class="dialog__close" type="button" data-dialog-close>${icon('x')}<span class="visually-hidden">Close video</span></button>
  <video controls playsinline preload="none"></video>
</dialog>`;
}

export function imageDialog() {
  return `<dialog class="dialog" data-image-dialog aria-label="Photo">
  <button class="dialog__close" type="button" data-dialog-close>${icon('x')}<span class="visually-hidden">Close photo</span></button>
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" style="width:100%;height:auto;max-height:calc(100vh - 32px);object-fit:contain">
</dialog>`;
}
