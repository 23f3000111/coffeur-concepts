/**
 * Which originals become which web assets. Paths are relative to the project folder (one level above website/).
 * Images: { key, src, widths, aspect?, crop?, position?, quality?, frame? (video still at seconds) }
 *   aspect  'w:h'  → centre-crop (or `position`) to that ratio before resizing
 *   crop    { left, top, width, height } in source pixels, applied first
 *   vf      ffmpeg filters for a video still (frame), applied before crop
 * Videos: { key, src, vf, crf, maxSeconds?, start?, poster (seconds) }
 * Loops: { key, src, vf?, width, fps, start?/end? (s, trim the source), loopFade (s, 0 = already loops), blackPoint?, crf }
 */
import { menuItems } from '../src/content/menu.js';

const DRIVE = 'Client Drive';
const MENU = `${DRIVE}/03 - Menu & Outlet Photos/Cafe Menu Product`;
const AEON = `${DRIVE}/03 - Menu & Outlet Photos/Aeon Shah Alam/Launching Coffeur Shop`;
const PREMIX = `${DRIVE}/02 - Product Photos & Information/Coffeur Premix`;
const SOCIAL = `${DRIVE}/05 - Website Content & References/Content to Publish`;
const HIGGS = `${DRIVE}/05 - Website Content & References/Higgsfield - Website Creative References`;
const HIGGS_CLIPS = `${HIGGS}/Full-Resolution Downloads/extracted`;
const UI = 'UI Images';
const STOCK = 'Stock'; // Pexels originals (git-ignored), see README
const OLD = 'assets/img';
const DOCX = 'website/.cache/about-doc'; // unpacked from "OLD - About Us & Contract.docx" by the script

const photo = (key, src, extra = {}) => ({ key, src, widths: [640, 1024, 1600], quality: 74, ...extra });

export const images = [
  /* Café menu: square studio shots */
  ...menuItems
    .filter((m) => m.file)
    .map((m) => ({ key: m.img, src: `${MENU}/${m.file}`, widths: [360, 720, 1080], aspect: '1:1', quality: 78 })),
  /* Cone ice cream: developer render (brief 05 allows developer-supplied imagery), made with tools/softserve.html */
  { key: 'menu/soft-serve-cone', src: 'website/tools/renders/soft-serve-cone.png', widths: [360, 720, 1080], aspect: '1:1', quality: 80 },

  /* Outlets */
  photo('outlets/aeon-kiosk', `${AEON}/DSC06393.jpg`),
  photo('outlets/aeon-sign', `${AEON}/DSC06414.jpg`),
  photo('outlets/aeon-motion', `${AEON}/DSC06403.jpg`),
  photo('outlets/aeon-arch', `${AEON}/DSC06510.jpg`),
  photo('outlets/mutiara-damansara', `${UI}/724313243_1029124063206763_6019655692962644595_n.jpg`, { aspect: '3:4' }),
  // Frame from Coffeur's Lunas video; cropped above the TikTok watermark in the lower right.
  {
    key: 'outlets/lunas-counter',
    frame: 17.2,
    src: `${SOCIAL}/09. Coffeur LUNAS, Perak.mp4`,
    crop: { left: 0, top: 0, width: 576, height: 690 },
    widths: [480],
    aspect: '3:4',
    position: 'top',
    quality: 78
  },
  photo('outlets/kuala-lipis', `${DOCX}/image7.jpg`, { widths: [480, 800], aspect: '3:4' }),

  /* About: journey and team */
  photo('about/home-station', `${DOCX}/image25.jpg`, { widths: [480, 800] }),
  photo('about/first-machine', `${DOCX}/image26.jpg`, { widths: [480, 800] }),
  photo('about/first-counter', `${DOCX}/image17.jpg`, { widths: [480, 800] }),
  photo('about/team-aeon', `${AEON}/DSC06456.jpg`),

  /* People */
  ...[1, 2, 3, 4, 5].map((n) => ({ key: `people/crew-${n}`, src: `${OLD}/crew-${n}.webp`, widths: [400], aspect: '3:4', quality: 80 })),
  photo('people/baristas-grinders', `${AEON}/DSC06417.jpg`),
  photo('people/barista-serve', `${AEON}/DSC06524.jpg`),
  // Careers and Contact heroes: stills from Coffeur's own AI clips (Higgsfield), portrait 1080 x 1920
  { key: 'people/barista-drinks', src: `${HIGGS_CLIPS}/Coffeur_Creative_20261129_24964626.mp4`, frame: 11.4, widths: [540, 1080], quality: 82 },
  { key: 'people/barista-handoff', src: `${HIGGS_CLIPS}/Coffeur_Cafe_Concept_20261130_8fe24246.mp4`, frame: 0.8, widths: [540, 1080], quality: 82 },

  /* Community / media */
  photo('media/customers-smile', `${AEON}/DSC06549.jpg`),
  photo('media/customers-trio', `${AEON}/DSC06553.jpg`),
  photo('media/customer-drink', `${AEON}/DSC06563.jpg`),
  photo('media/customers-order', `${AEON}/DSC06475.jpg`),
  photo('media/grinders', `${AEON}/DSC06451.jpg`),
  photo('media/launch-wide', `${AEON}/DSC06390.jpg`),
  photo('media/drinks-trio', `${UI}/605183521_886263627492808_8287057532943577744_n.jpg`),

  /* Premix: Coffeur's AI product scenes (Editing folder) replace the studio cut-outs, as the client asked (Dec 2026) */
  photo('premix/hero-bright', `${PREMIX}/Editing/image654.png`, { widths: [768, 1536], quality: 82 }),
  photo('premix/scene-warm', `${PREMIX}/Editing/From Siddik.png`, { widths: [768, 1280, 1920], quality: 80 }),
  photo('premix/box-scene', `${PREMIX}/Editing/image1q.png`, { widths: [640, 1024], aspect: '1:1', quality: 80 }),
  photo('premix/sachet-scene', `${PREMIX}/Editing/image5.png`, { widths: [640, 1024], aspect: '1:1', quality: 80 }),
  photo('premix/lifestyle-hand', `${PREMIX}/Shopee Pict/03.png`, { widths: [640, 1024], aspect: '1:1' }),
  photo('premix/lifestyle-open', `${PREMIX}/Shopee Pict/02.png`, { widths: [640, 1024], aspect: '1:1' }),
  photo('premix/lifestyle-wide', `${PREMIX}/Editing/image234.png`, { widths: [768, 1536] }),
];

export const videos = [
  /* Customer & influencer reels (brief 12). Vertical 9:16, played on request only. */
  ...[
    ['coffee-music', '01. Coffee Music.mp4'],
    ['simple-trick', '02. Simple Trick.mp4'],
    ['lunas', '03. LUNAS.mp4'],
    ['khaidir-adam', '04. Khaidir Adam Video 1.mp4'],
    ['port-makan-malaya', '05. Port Makan Malaya.mp4'],
    ['zulaeikha', '06. zulaeikha.mp4'],
    ['community', '07. Download (6).mp4'],
    ['my-food-delivery', '08. My Food Delivery.mp4'],
    ['lunas-perak', '09. Coffeur LUNAS, Perak.mp4'],
    ['koi-anak-maran', '10. Koi Anak Maran Video 2.mp4'],
    ['diari-melaka', '12. Diari Melaka.mp4'],
    ['damansara-1', '13. Damansara 1.mp4'],
    ['capik', '14. capikkkkkk.mp4'],
    ['syok-wei', '15.Syok Wei .mp4'],
    ['damansara', '16. Damansara.mp4']
  ].map(([key, file]) => ({
    key: `reels/${key}`,
    src: `${SOCIAL}/${file}`,
    vf: 'scale=540:-2',
    crf: 30,
    maxSeconds: 75,
    poster: 1.2
  })),

];

/*
 * Home hero video, chosen by the client (Dec 2026): Pexels "Footage Of A Person Pouring Coffee In The Mug" (video 3772013),
 * Pexels License (free for commercial use, editing allowed, no attribution required). Download the 1920 x 1080 file from
 * https://www.pexels.com/video/footage-of-a-person-pouring-coffee-in-the-mug-3772013/ to ../Stock/pexels-3772013/.
 * Top-down cup on a table: the centre 1440 x 1080 is kept (the page shows it in a box on the right of the hero), warmed
 * and brightened a little, trimmed to 2–13 s (before 2 s the cup is empty; after 13 s the pouring hand covers it) and
 * crossfaded into a loop. The still is the loop's first frame with the same crop and grade; phones get a 4:5 crop of it
 * and no video.
 */
const HERO_SRC = `${STOCK}/pexels-3772013/pexels-3772013-1920.mp4`;
const HERO_LOOK = 'eq=contrast=1.12:saturation=1.16:brightness=0.02,colorbalance=rs=0.04:bs=-0.06:rm=0.03:bm=-0.05:rh=0.02:bh=-0.02';
const HERO_IN = 2;
const HERO_FADE = 1; // the first second after HERO_IN is crossfaded into the tail
const HERO_START = HERO_IN + HERO_FADE; // source time of the loop's first frame
export const loops = [
  { key: 'film/hero-pour', src: HERO_SRC, vf: `crop=1440:1080:240:0,${HERO_LOOK}`, width: 1440, fps: 25, start: HERO_IN, end: 13, loopFade: HERO_FADE, crf: 25 }
];
images.push(
  { key: 'hero/pour', src: HERO_SRC, frame: HERO_START, vf: HERO_LOOK, crop: { left: 240, top: 0, width: 1440, height: 1080 }, widths: [720, 1080, 1440], quality: 80 },
  { key: 'hero/pour-portrait', src: HERO_SRC, frame: HERO_START, vf: HERO_LOOK, crop: { left: 624, top: 0, width: 864, height: 1080 }, widths: [540, 864], quality: 80 },
  /* Coming soon range: Pexels stock stand-ins until Coffeur has its own product shots (ids in the file names) */
  { key: 'soon/tumbler', src: `${STOCK}/pexels-photos/pexels-7734743.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 },
  { key: 'soon/keychain', src: `${STOCK}/pexels-photos/pexels-15947229.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 },
  { key: 'soon/beans', src: `${STOCK}/pexels-photos/pexels-33417741.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 }
);

/* Pack textures for the 3D Healthy Mix box (front face is unwarped from a straight-on shot). */
export const textures = [
  {
    key: 'box-front',
    src: `${PREMIX}/Shopee Pict/01.jpg`,
    quad: [
      [824, 809],
      [3031, 809],
      [3004, 3312],
      [903, 3304]
    ],
    out: [1024, 1160]
  }
];
