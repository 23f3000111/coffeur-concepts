# Coffeur website

Production website for **Coffeur Sdn Bhd** (www.coffeur.com, "Till The Last Sip"). A static, multi-page site
with a brand film, photo chapters and a sideways-scrolling journey ending on a 3D map on the home page, built from
Coffeur's own brand assets, menu photography, outlet footage and company profile.

| | |
|---|---|
| Pages | Home, About, Business opportunities, Premix & FMCG, Menu, Outlets, Media, Careers, Contact, Privacy, 404 |
| Stack | Vite (static build), vanilla JavaScript, three.js (3D bean map), GSAP + ScrollTrigger |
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

### Home brand film

The client asked for a brand video behind the home headline after seeing zuscoffee.com (Dec 2026). The film is cut
by `npm run assets -- film/` (the `films` list in `scripts/assets.config.mjs`) from two sources:

- Coffeur's own AI clips (Drive: `05 - Website Content & References/Higgsfield - Website Creative References/
  Full-Resolution Downloads/extracted`). They are all vertical (1080 x 1920).
- The pour the client chose earlier: Pexels "Footage Of A Person Pouring Coffee In The Mug" (video 3772013, Pexels
  License: free for commercial use, editing allowed, no credit required). It is not in the repository: download the
  1920 x 1080 file from https://www.pexels.com/video/footage-of-a-person-pouring-coffee-in-the-mug-3772013/ to
  `../Stock/pexels-3772013/pexels-3772013-1920.mp4`.

There are two cuts, each about 17 s, and each crossfades its end into its start so it loops:

- `film/brand-wide`, for laptops: 1920 x 1080, about 3.5 MB.
  - The pour full frame, then three beats of three vertical clips side by side, with thin green gutters, so the
    clips keep their own sharpness instead of being stretched.
  - The left column is coffee-making close-ups, because the headline sits over it.
  - The middle and right columns are the brand moments: a pour into a Coffeur cup, the bird becoming the Coffeur cup,
    friends outside a Coffeur café, a barista in the green apron, Healthy Mix, and the logo.
- `film/brand-tall`, for phones and tall windows: 720 x 1280, about 1.5 MB. Six of the same clips, one at a time,
  ending on the logo.

Each film's first frame is saved as its still (`hero/brand-wide`, `hero/brand-tall`). The page paints the still at once
and fades the film in when it plays. The film loads after the page has settled, plays only while the hero is on screen,
and is skipped for reduced motion and data saver.

### Home photo chapters

Three full-screen pictures with big wording (`chapter/*` in `assets.config.mjs`, cropped from the originals):

- The AEON Mall Shah Alam kiosk sign (DSC06414).
- The espresso bar (DSC06451).
- Coffeur's Healthy Mix AI scene (`From Siddik.png`).

Each has a wide cut and a tall cut for phones. The chapters are sticky, so each one slides up over the one before.
On laptops the Healthy Mix picture fills the right 70% of the screen, because its box is large and central. On phones
each picture fills the top of its chapter, above the text.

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

## How the home page moves

**Hero film and photo chapters.** See "Home brand film" and "Home photo chapters" above.

**Our journey.** The journey (`initJourney` in `src/home.js`, maths in `src/js/journey-math.js`) works like this:

- **Pinned mode:** the section is made as tall as its track's sideways distance plus one screen and a half-screen
  hold. Its stage is sticky, so it stays on screen, and every scroll position moves the card track left by the same
  distance. The cards run 2022 → 2027, and the last panel is the map of Malaysia.
- **The 3D map:** as that panel comes in, `src/three/story.js` draws roasted beans that drift in and gather into the
  map, and the outlet pins light up during the hold. Pointing at or tapping a pin shows its pop-up.
- **Fallbacks:** with reduced motion the track is a row of cards you can swipe. Without WebGL, or until the 3D scene
  is ready, the panel shows the SVG bean map from the outlets page.

The 3D code loads only on the home page, once the page has settled or the journey comes near. Phones get a lighter
version (`src/three/quality.js`).

Performance rules (the first versions made some laptops lag; measured with Chrome's performance tools):

- **Native scrolling:** scrolling is the browser's own. The sideways move is computed from the scroll position, never
  from wheel or touch events. A JavaScript smooth-scroll library used to intercept the wheel, so every busy moment on a
  slow laptop stalled the page; there must be no non-passive wheel or touch listeners.
- **One video at a time:** no CSS filter, blend mode or mask over it. The hero film pauses once the hero leaves the
  screen.
- **WebGL only for the map:** the scene is built when the page is idle and draws only while the map panel is coming
  in and on screen. No environment map (its shader compile froze the page for ~0.8 s).
- **Canvas resolution:** no more than 1.5x pixel density (1x on low-end devices), lowered automatically if the median
  frame takes longer than 22 ms.
- **No backdrop blur:** no `backdrop-filter` on elements that sit over moving content (the scrolled header uses a
  solid tint).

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
