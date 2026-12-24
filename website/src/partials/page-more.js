/** Menu, Outlets, Media, Careers, Contact, Privacy and 404 pages. */
import { menuCategories, menuItems } from '../content/menu.js';
import { outlets } from '../content/outlets.js';
import { reels, photos, testimonials } from '../content/media.js';
import { roles, perks } from '../content/careers.js';
import { site, socials, shops } from '../content/site.js';
import { esc, icon, img, btn, ph, asset } from './helpers.js';
import { pageHero, sectionHead, features, outletCards, menuGrid, reelCards, quotes, ctaBand, videoDialog, imageDialog } from './blocks.js';
import { careersForm, contactForm } from './forms.js';
import { deliveryLogos } from './layout.js';
import { footprintMap } from './page-company.js';

/* ---------- Menu ---------- */
export function menu() {
  const tabs = [{ id: 'all', name: 'All' }, ...menuCategories]
    .map(
      (c, i) =>
        `<button class="tab" type="button" aria-pressed="${i === 0}" data-menu-tab="${c.id}">${esc(c.name)}${
          c.id === 'all' ? '' : ` <span class="tab__count">${menuItems.filter((m) => m.cat === c.id).length}</span>`
        }</button>`
    )
    .join('');
  const notes = menuCategories.map((c) => `<p class="menu-note" data-menu-note="${c.id}" hidden>${esc(c.blurb)}</p>`).join('');
  return `<main id="main">
${pageHero({
  crumb: 'Menu',
  title: 'Café menu',
  lead: 'Signature coffee, refreshing non-coffee drinks, frappes, croffles and cone ice cream, made the same way at every Coffeur.',
  actions: btn('See the menu', '#menu-heading'),
  sideHtml: menuWall(),
  cls: 'menu-hero'
})}
<section class="section on-light" aria-labelledby="menu-heading">
  <div class="container">
    <h2 class="visually-hidden" id="menu-heading">Browse the menu</h2>
    <div class="menu-filter">
      <div class="tabs" role="group" aria-label="Show menu category">${tabs}</div>
      ${notes}
    </div>
    ${menuGrid(menuItems)}
    <p class="small menu-foot">Prices and availability vary by outlet. Ask our baristas about today’s specials.</p>
  </div>
</section>
<section class="section section--tight" aria-labelledby="deliver-title">
  <div class="container split">
    <div class="split__copy">
      <h2 class="h2" id="deliver-title">Order Coffeur to your door</h2>
      <p class="lead">Get your favourites delivered from your nearest outlet.</p>
    </div>
    <div>${deliveryLogos()}</div>
  </div>
</section>
<dialog class="dialog menu-dialog" data-menu-dialog aria-labelledby="menu-dialog-title">
  <button class="dialog__close" type="button" data-dialog-close>${icon('x')}<span class="visually-hidden">Close</span></button>
  <div class="menu-dialog__body">
    <div class="media"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" data-menu-dialog-img></div>
    <div class="menu-dialog__copy">
      <p class="small muted" data-menu-dialog-cat></p>
      <h3 class="h2" id="menu-dialog-title" data-menu-dialog-name></h3>
      <p class="muted" data-menu-dialog-blurb></p>
      <p class="small muted">Available at Coffeur outlets. Selection may vary by location.</p>
      <div class="btn-row">${btn('Find an outlet', '/outlets/', { variant: 'ghost', size: 'sm' })}</div>
    </div>
  </div>
</dialog>
<script type="application/json" id="menu-data">${JSON.stringify(
    menuItems.map((m) => ({ id: m.id, name: m.name, cat: m.cat, tag: m.tag || null, src: asset(m.img).src.replace(/-\d+\.webp$/, '-1080.webp') }))
  ).replace(/</g, '\\u003c')}</script>
<script type="application/json" id="menu-cats">${JSON.stringify(menuCategories).replace(/</g, '\\u003c')}</script>
</main>`;
}

/*
 * Menu hero: three columns of menu photos drifting slowly up and down behind a soft fade, so the hero shows the range
 * instead of three small pictures (the client's request, Dec 2026). Each column repeats its photos once so the loop
 * is seamless; reduced motion keeps it still and it pauses off screen (site.js).
 */
const WALL = [
  ['coffeur-latte', 'matcha-strawberry', 'croffle-biscoff', 'caramel-macchiato', 'mojito-ocean-blue', 'avocado-frappe'],
  ['lotus-biscoff-frappe', 'spanish-latte', 'iced-mocha-strawberry', 'croffle-hazelnut', 'passion-fruit-sparkling', 'pistachio-chocolate-latte'],
  ['strawberry-cheesecake-frappe', 'buttercream-latte', 'roselle-tea', 'croffle-pistachio', 'matcha-brown-sugar', 'mocha-chip-frappe']
];
function menuWall() {
  const tile = (id, i) => {
    const m = menuItems.find((x) => x.id === id);
    const a = asset(m.img);
    return `<li><img src="${a.src}" srcset="${a.srcset}" sizes="(max-width: 759px) 34vw, 18vw" width="${a.w}" height="${a.h}" alt="" decoding="async"${
      i < 3 ? ' fetchpriority="high"' : ' loading="lazy"'
    }></li>`;
  };
  const cols = WALL.map((ids) => `<div class="menu-wall__col"><ul class="menu-wall__track" role="list">${ids.map(tile).join('')}${ids.map((id) => tile(id, 9)).join('')}</ul></div>`);
  return `<div class="page-hero__side menu-wall" data-marquee aria-hidden="true"><div class="menu-wall__inner">${cols.join('')}</div></div>`;
}

/* ---------- Outlets ---------- */
export function outletsPage() {
  return `<main id="main">
${pageHero({
  crumb: 'Outlets',
  title: 'Our outlets',
  lead: 'Find Coffeur in Pahang, Perak and Selangor, with Kuala Lumpur coming soon. Every outlet serves the same recipes, made to the same standard.',
  side: 'outlets/aeon-front',
  sideAlt: 'The Coffeur kiosk at AEON Mall Shah Alam, its sign lit, beside a green and gold balloon column',
  sidePos: '56% 60%'
})}
<section class="section on-light" aria-labelledby="list-title">
  <div class="container">
    <h2 class="visually-hidden" id="list-title">Outlet list</h2>
    ${outletCards(outlets)}
  </div>
</section>
<section class="section on-panel" aria-labelledby="map-heading">
  <div class="container footprint-grid">
    <div class="split__copy">
      <h2 class="h2" id="map-heading">Growing across Malaysia</h2>
      <p class="lead">5 outlets today, 10 targeted for 2026 and 50 for 2027. Want Coffeur in your area? Our licensing partners make it happen.</p>
      <div class="btn-row">${btn('Bring Coffeur to your area', '/business-opportunities/?type=licensing#enquire')}</div>
      <p class="small muted">Targets are Coffeur’s plans and projections based on current strategies.</p>
    </div>
    ${footprintMap()}
  </div>
</section>
<section class="section section--tight on-light" aria-labelledby="delivery-title">
  <div class="container split">
    <div class="split__copy">
      <h2 class="h2" id="delivery-title">Prefer delivery?</h2>
      <p class="lead">Order from Coffeur through our delivery partners.</p>
    </div>
    <div>${deliveryLogos()}</div>
  </div>
</section>
</main>`;
}

/* ---------- Media ---------- */
export function media() {
  const filters = [
    ['all', 'All videos'],
    ['Influencer', 'Creators'],
    ['Coffeur', 'From Coffeur']
  ]
    .map(([id, label], i) => `<button class="tab" type="button" aria-pressed="${i === 0}" data-reel-filter="${id}">${label}</button>`)
    .join('');
  return `<main id="main">
${pageHero({
  crumb: 'Media',
  title: 'Customer, influencer & media gallery',
  lead: 'Customers, creators and our own team, sharing Coffeur moments from our outlets.',
  photo: 'media/customers-trio',
  photoAlt: 'Three friends holding Coffeur drinks at the AEON Mall Shah Alam kiosk'
})}
<section class="section" aria-labelledby="videos-title">
  <div class="container">
    ${sectionHead({ id: 'videos-title', title: 'Short videos', lead: 'Reviews, visits and behind-the-scenes clips. Tap a video to play it with sound.', action: `<div class="tabs" role="group" aria-label="Filter videos">${filters}</div>` })}
    <div data-reel-list>${reelCards(reels, { grid: true })}</div>
  </div>
</section>
<section class="section on-light" aria-labelledby="photos-title">
  <div class="container">
    ${sectionHead({ id: 'photos-title', title: 'Photos from our outlets', lead: 'From the AEON Mall Shah Alam launch and our everyday counters.' })}
    <div class="mosaic">${photos
      .map(
        (p) =>
          `<figure><button type="button" data-photo="${asset(p.img).src.replace(/-\d+\.webp$/, '-1600.webp')}" data-photo-alt="${esc(
            p.alt
          )}" aria-label="Open photo: ${esc(p.alt)}"><span class="media">${img(p.img, { alt: p.alt, sizes: '(max-width: 700px) 100vw, 33vw' })}</span></button></figure>`
      )
      .join('')}</div>
  </div>
</section>
<section class="section" aria-labelledby="testimonials-title">
  <div class="container">
    ${sectionHead({ id: 'testimonials-title', title: 'In our customers’ words', lead: 'Healthy Mix buyers on Shopee.' })}
    ${quotes(testimonials.slice(0, 3))}
  </div>
</section>
<section class="section section--tight on-light">
  <div class="container">${ctaBand({
    title: 'Follow Coffeur',
    text: 'New drinks, outlet openings and community moments, first on our social channels.',
    actions: socials.map((s) => btn(s.label, s.url, { variant: 'ghost', iconName: s.icon, attrs: 'target="_blank" rel="noopener"' })).join('')
  })}</div>
</section>
${videoDialog()}
${imageDialog()}
</main>`;
}

/* ---------- Careers ---------- */
export function careers() {
  return `<main id="main">
${pageHero({
  crumb: 'Careers',
  title: 'Careers at Coffeur',
  lead: 'Coffeur is growing, and so are the teams behind every cup. Find a role at our outlets or head office and apply online.',
  actions: btn('See open roles', '#roles') + btn('Apply now', '#apply', { variant: 'ghost' }),
  // A wide photo, so it fills the right side like Outlets and Premix; the face and all three cups stay in view
  side: 'people/barista-counter',
  sideAlt: 'A smiling Coffeur barista in a green apron behind the counter, presenting three iced Coffeur drinks',
  sidePos: '50% 50%'
})}
<section class="section section--tight on-light" aria-labelledby="why-work-title">
  <div class="container">
    <h2 class="visually-hidden" id="why-work-title">Why work with us</h2>
    ${features(perks, { cols: 3 })}
  </div>
</section>
<section class="section on-panel" id="roles" aria-labelledby="roles-title">
  <div class="container">
    ${sectionHead({ id: 'roles-title', title: 'Open roles', lead: 'Don’t see your role? Send a general application and we will keep your CV on file.' })}
    <ul class="roles" role="list"${ph(roles.placeholder)}>${roles.items
      .map(
        (r) => `<li class="role"><div><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div><p class="role__meta">${esc(r.type)}<br>${esc(r.where)}</p>
      <a class="btn btn--ghost btn--sm" href="#apply" data-apply="${esc(r.title)}" aria-label="Apply for ${esc(r.title.toLowerCase())}"><span>Apply now</span></a></li>`
      )
      .join('')}</ul>
  </div>
</section>
<section class="section enquire" id="apply" aria-labelledby="apply-title">
  <div class="container enquire__grid">
    <div class="enquire__aside">
      <h2 class="h2" id="apply-title">Apply online</h2>
      <p class="lead">Send your details and CV. Our HR team reviews every application and contacts shortlisted candidates.</p>
      <p class="small muted">Your application is stored securely and used only for recruitment at Coffeur Sdn Bhd.</p>
    </div>
    <div class="enquire__form">${careersForm()}</div>
  </div>
</section>
</main>`;
}

/* ---------- Contact ---------- */
export function contact() {
  return `<main id="main">
${pageHero({
  crumb: 'Contact',
  title: 'Contact Coffeur',
  lead: 'Questions, feedback, media or partnerships: we would like to hear from you.',
  actions: btn('Send us a message', '#message') + btn('Call us', `tel:${site.phone}`, { variant: 'ghost', iconName: 'phone' }),
  // The client asked for someone smiling at the camera (Dec 2026)
  side: 'people/friends-coffeur',
  sideAlt: 'Two friends smiling at the camera outside a Coffeur café, one holding out an iced Coffeur coffee',
  sidePos: '50% 0%',
  sideFit: true,
  sideTop: 0.85
})}
<section class="section on-light" aria-label="Contact details and form">
  <div class="container enquire__grid">
    <div class="enquire__aside">
      <ul class="contact-list" role="list">
        <li>${icon('building-2')}<span><small>Company</small>${esc(site.legalName)}</span></li>
        <li>${icon('mail')}<span><small>Email</small><a href="mailto:${site.email}">${site.email}</a></span></li>
        <li>${icon('phone')}<span><small>Phone</small><a href="tel:${site.phone}">${site.phoneDisplay}</a></span></li>
        <li>${icon('globe')}<span><small>Website</small><a href="${site.url}">www.coffeur.com</a></span></li>
      </ul>
      <div class="socials" style="margin-top:28px">${socials
        .map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${icon(s.icon, { label: `Coffeur on ${s.label}` })}</a>`)
        .join('')}</div>
      <div class="routes">
        <h2 class="h4">Looking for something specific?</h2>
        <ul role="list">
          <li><a class="text-link" href="/business-opportunities/#enquire">Licensing, investment and trade enquiries</a></li>
          <li><a class="text-link" href="/careers/#apply">Job applications</a></li>
          <li><a class="text-link" href="${shops[0].url}" target="_blank" rel="noopener"${ph(shops[0].placeholder)}>Buy Healthy Mix on Shopee</a></li>
        </ul>
      </div>
    </div>
    <div class="enquire__form" id="message">
      <h2 class="h3" style="margin-bottom:24px">Send us a message</h2>
      ${contactForm()}
    </div>
  </div>
</section>
</main>`;
}

/* ---------- Privacy (PDPA 2010 notice, draft for Coffeur's review) ---------- */
export function privacy() {
  return `<main id="main">
${pageHero({ crumb: 'Privacy notice', title: 'Privacy notice', lead: 'How Coffeur Sdn Bhd handles the personal data you share through this website.' })}
<section class="section section--tight">
  <div class="container legal prose"${ph('Draft privacy notice: Coffeur to review with its legal adviser before launch')}>
    <p>This notice is issued under Malaysia’s Personal Data Protection Act 2010 (PDPA). It explains what we collect through www.coffeur.com, why, and the choices you have.</p>
    <h2>What we collect</h2>
    <ul>
      <li>Business enquiries: your name, phone number, email, preferred location, type of interest, budget range, business experience, premises details and remarks.</li>
      <li>Job applications: your name, phone number, email, the position you apply for, your current location, your CV and remarks.</li>
      <li>Messages: your name, email, optional phone number and your message.</li>
      <li>Website use: anonymous usage statistics through Google Analytics, if enabled.</li>
    </ul>
    <h2>Why we use it</h2>
    <p>We use your details to reply to you, to assess and follow up business enquiries, to process job applications, and, only if you opt in, to send news and promotions. Clicking through to Shopee or TikTok Shop does not give us your details; those platforms handle purchases under their own terms.</p>
    <h2>Where it is kept and who sees it</h2>
    <p>Submissions are stored in Coffeur’s Google Workspace (Google Sheets and Google Drive) with access limited to the staff who handle them: the business development team for enquiries and the HR team for job applications. We do not sell your personal data.</p>
    <h2>How long we keep it</h2>
    <p>We keep enquiries and applications only as long as needed for the purpose they were given for, and then delete them.</p>
    <h2>Your choices</h2>
    <p>You may ask to access or correct your personal data, withdraw consent to marketing at any time, or ask us to delete your details by emailing <a href="mailto:${site.email}">${site.email}</a>.</p>
    <h2>Contact</h2>
    <p>${esc(site.legalName)}, <a href="mailto:${site.email}">${site.email}</a>, ${site.phoneDisplay}.</p>
  </div>
</section>
</main>`;
}

/* ---------- 404 ---------- */
export function notFound() {
  return `<main id="main">
<section class="page-hero glow-tl not-found">
  <div class="container">
    <div class="page-hero__copy">
      <h1 class="display">This page has moved or no longer exists.</h1>
      <p class="lead">Check the address, or pick up from one of these.</p>
      <div class="btn-row">${btn('Back to the homepage', '/')}${btn('Business opportunities', '/business-opportunities/', { variant: 'ghost' })}${btn(
        'Café menu',
        '/menu/',
        { variant: 'ghost' }
      )}</div>
    </div>
  </div>
</section>
</main>`;
}
