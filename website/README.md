# Coffeur website

Production website for **Coffeur Sdn Bhd** (www.coffeur.com, "Till The Last Sip"). A static, multi-page site
with a scroll-driven 3D story on the home page, built from Coffeur's own brand assets, menu photography,
outlet footage and company profile.

| | |
|---|---|
| Pages | Home, About, Business opportunities, Premix & FMCG, Menu, Outlets, Media, Careers, Contact, Privacy, 404 |
| Stack | Vite (static build), vanilla JavaScript, three.js (3D story), GSAP + ScrollTrigger |
| Forms | Business enquiry, careers (CV upload), contact and the chat assistant, all saved to Google Sheets through Google Apps Script (`backend/`) |
| Hosting | Any static host with SSL: Netlify, Cloudflare Pages, Vercel or cPanel / Apache (`public/.htaccess` included) |

## Run it

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev        # http://localhost:5173 (live reload)
npm test           # 70 checks: content, forms, layout, map, chat, base path, quality tiers
npm run build      # production files in dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Upload the contents of `dist/` to the web host. That folder is the whole website.

### GitHub Pages (staging preview)

Every push to `main` runs `.github/workflows/deploy-pages.yml`: it installs, runs the tests, builds with
`SITE_BASE=/<repo>/` (Pages serves the site under the repository name) and `SITE_NOINDEX=1` (adds
`noindex, nofollow` so search engines wait for the real domain), then publishes `dist/`.

- Live preview: https://23f3000111.github.io/coffeur-concepts/
- To build the same way locally (PowerShell): `$env:SITE_BASE='/coffeur-concepts/'; npm run build; npm run preview`
- For launch on www.coffeur.com, build without these variables, so pages are indexable with root-relative links.

## Editing content

All words, facts and links live in `src/content/`. Edit, then `npm run build` and re-upload.

| File | What it holds |
|---|---|
| `site.js` | Company name, email, phone, social links, Shopee / TikTok Shop links, delivery partners, **form endpoint, GA4 ID, Search Console token** |
| `company.js` | Company profile: story, vision, mission, values, milestones, numbers, formats, system, partner support |
| `outlets.js` | Outlets (operating / coming soon) and the expansion pipeline |
| `menu.js` | Café menu items and categories |
| `products.js` | Healthy Mix details, specifications, certifications, coming-soon range, trade routes |
| `media.js` | Videos, photos and testimonials for the gallery |
| `careers.js` | Open roles |
| `faq.js` | Business opportunities FAQ |
| `pages.js` | Page titles and search descriptions |

The chat assistant's answers are in `src/js/chat.js` (`ANSWERS`).

## Images and videos

Originals stay in `../Client Drive/` and `../UI Images/` (not uploaded). `npm run assets` turns them into
web-sized WebP images, compressed MP4 videos, the logo SVGs, favicons and the sharing image, and records them
in `src/content/asset-manifest.json`. To add a photo, add a line to `scripts/assets.config.mjs`, run
`npm run assets`, then reference its key from the content files.

The cone ice cream photo is a render made for this site (`tools/softserve.html`) and is flagged for approval.

### Home hero video and still

The home hero video was chosen by Coffeur: Pexels "Footage Of A Person Pouring Coffee In The Mug" (video 3772013),
under the Pexels License (free for commercial use, editing allowed, no credit required). The original is not in the
repository: download the 1920 x 1080 file from
https://www.pexels.com/video/footage-of-a-person-pouring-coffee-in-the-mug-3772013/ to
`../Stock/pexels-3772013/pexels-3772013-1920.mp4`, then run `npm run assets -- film/ hero/`. The script keeps the
centre 1440 x 1080, warms and brightens it a little, trims it to 2–13 s, crossfades the end into the start so it
loops (`public/video/film/hero-pour.mp4`, about 1.5 MB), and takes the still from the loop's first frame
(`public/img/hero/`), with a 4:5 crop for phones.

The video sits in a box on the right of the hero, blended into the green. Phones, visitors who prefer reduced motion
and data saver get the still only. Larger screens show the still at once and fade the video in when it plays; it
pauses whenever the hero is off screen.

### Other photography

- Careers and Contact heroes: stills from Coffeur's own AI clips (Drive: Higgsfield folder, `Coffeur_Creative_…24964626`
  at 11.4 s and `Coffeur_Cafe_Concept_…8fe24246` at 0.8 s).
- Healthy Mix: Coffeur's AI product scenes from the Drive's `Coffeur Premix/Editing` folder (hero, pack cards, home).
- Coming soon (tumbler, keychain, coffee beans): Pexels stock photos 7734743, 15947229 and 33417741 as stand-ins,
  kept in `../Stock/pexels-photos/` (git-ignored) and flagged in review mode until Coffeur has its own products.

## Forms and leads

See `backend/README.md`. Until `formEndpoint` is set in `src/content/site.js`, forms run in a clearly labelled
**preview mode** (they validate and show a reference number, but send nothing).

## Search and analytics (brief 16)

- Every page has its own title, description, canonical URL, Open Graph tags and structured data
  (Organization, WebSite, BreadcrumbList, Product, CafeOrCoffeeShop). `sitemap.xml` and `robots.txt` are
  generated on build.
- Google Analytics 4: put the measurement ID in `site.js` → `ga4`. Form submissions send a `generate_lead` event.
  Google updates gtag.js often, so that script cannot use Subresource Integrity; it only loads when `ga4` is set.
- Google Search Console: put the HTML-tag token in `site.js` → `searchConsole`, rebuild, then verify and submit
  `https://www.coffeur.com/sitemap.xml`.

## Review mode

Add `?review` to any page address (for example `/about/?review`) to outline every placeholder that still needs
Coffeur's approval or real content. The full list is in `CONTENT-TODO.md`.

## How the 3D story works

The home story is four panels (welcome, our journey, Healthy Mix, growth) that scroll like a normal page over a
sticky stage: the hero video sits behind the first two, a photo of the Healthy Mix box (one of Coffeur's AI product
scenes) behind the third, and `src/three/story.js` draws roasted beans that drift in and regroup into a map of
Malaysia behind the last. (A 3D box and sachets were dropped in Dec 2026: the client found them unconvincing.) Nothing
is pinned, so the page always moves with the wheel or finger. The 3D code loads only on the home page, once the page
has settled. Phones get a lighter version (`src/three/quality.js`), and visitors who prefer
reduced motion, or whose device has no WebGL, see the same panels without the 3D layer.

Performance rules (the first versions made some laptops lag; measured with Chrome's performance tools):

- Scrolling is the browser's own. A JavaScript smooth-scroll library used to intercept the wheel, so every busy
  moment on a slow laptop stalled the page; there must be no non-passive wheel or touch listeners.
- One video at a time, with no CSS filter, blend mode or mask over it.
- No WebGL work while the hero shows: the scene is built when the page is idle and draws only from the hand-over to
  the map, while it is on screen. No environment map (its shader compile froze the page for ~0.8 s).
- The canvas renders at no more than 1.5x pixel density (1x on low-end devices) and lowers its resolution
  automatically if the median frame takes longer than 22 ms.
- No `backdrop-filter` on elements that sit over moving content (the scrolled header uses a solid tint).

### Outlet maps

Every outlet card opens a dialog with the outlet on an embedded Google map (keyless embed, loaded only when opened),
a route from the visitor's location on request (the browser asks first), and links to directions in Google Maps and
Waze (`src/js/outlets.js`, `src/content/maps.js`). Each outlet's `mapQuery` in `src/content/outlets.js` is what the
map searches for; replace it with the exact address or place name from Coffeur's Google Business listing.

## Ownership

Coffeur owns the domain, hosting, content and all enquiry data (in Coffeur's own Google account). Third-party
code shipped on the site: three.js (MIT), GSAP (GreenSock's standard "no charge" licence, which allows
use on commercial websites), Lucide icons (ISC), Simple Icons brand marks (CC0), and the Antonio and Lexend fonts
(SIL Open Font License). Build tools only, not shipped: Vite (MIT) and sharp (Apache-2.0).
