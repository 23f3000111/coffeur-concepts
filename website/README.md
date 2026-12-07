# Coffeur website

Production website for **Coffeur Sdn Bhd** (www.coffeur.com, "Till The Last Sip"). A static, multi-page site
with a scroll-driven 3D story on the home page, built from Coffeur's own brand assets, menu photography,
outlet footage and company profile.

| | |
|---|---|
| Pages | Home, About, Business opportunities, Premix & FMCG, Menu, Outlets, Media, Careers, Contact, Privacy, 404 |
| Stack | Vite (static build), vanilla JavaScript, three.js (3D story), GSAP + ScrollTrigger, Lenis |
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

Two images were made for this site and are flagged for approval: the cone ice cream render
(`tools/softserve.html`) and the still of the 3D hero (shown to visitors who turn off animation).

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

`src/three/story.js` builds one three.js scene (mug, coffee ribbon, pour and splash, Healthy Mix box and sachets,
coffee beans that form a map of Malaysia) and plays it as the visitor scrolls. It loads only on the home page.
Phones get a lighter version (`src/three/quality.js`), and visitors who prefer reduced motion, or whose device
has no WebGL, see a still image and the same text.

## Ownership

Coffeur owns the domain, hosting, content and all enquiry data (in Coffeur's own Google account). Third-party
code shipped on the site: three.js and Lenis (MIT), GSAP (GreenSock's standard "no charge" licence, which allows
use on commercial websites), Lucide icons (ISC), Simple Icons brand marks (CC0), and the Antonio and Lexend fonts
(SIL Open Font License). Build tools only, not shipped: Vite (MIT) and sharp (Apache-2.0).
