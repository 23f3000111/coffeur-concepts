/**
 * Which originals become which web assets. Paths are relative to the project folder (one level above website/).
 * Images: { key, src, widths, aspect?, crop?, position?, quality?, frame? (video still at seconds) }
 *   aspect  'w:h'  → centre-crop (or `position`) to that ratio before resizing
 *   crop    { left, top, width, height } in source pixels, applied first
 * Videos: { key, src, vf, crf, maxSeconds?, start?, poster (seconds) }
 */
import { menuItems } from '../src/content/menu.js';

const DRIVE = 'Client Drive';
const MENU = `${DRIVE}/03 - Menu & Outlet Photos/Cafe Menu Product`;
const AEON = `${DRIVE}/03 - Menu & Outlet Photos/Aeon Shah Alam/Launching Coffeur Shop`;
const PREMIX = `${DRIVE}/02 - Product Photos & Information/Coffeur Premix`;
const SOCIAL = `${DRIVE}/05 - Website Content & References/Content to Publish`;
const HIGGS = `${DRIVE}/05 - Website Content & References/Higgsfield - Website Creative References`;
const UI = 'UI Images';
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

  /* Community / media */
  photo('media/customers-smile', `${AEON}/DSC06549.jpg`),
  photo('media/customers-trio', `${AEON}/DSC06553.jpg`),
  photo('media/customer-drink', `${AEON}/DSC06563.jpg`),
  photo('media/customers-order', `${AEON}/DSC06475.jpg`),
  photo('media/grinders', `${AEON}/DSC06451.jpg`),
  photo('media/launch-wide', `${AEON}/DSC06390.jpg`),
  photo('media/drinks-trio', `${UI}/605183521_886263627492808_8287057532943577744_n.jpg`),

  /* Premix (cut-outs keep their transparency) */
  { key: 'premix/box-sachet', src: `${PREMIX}/DSC01937.png`, widths: [640, 1200], trim: true, quality: 82 },
  { key: 'premix/sachet', src: `${PREMIX}/DSC01942.png`, widths: [480, 900], trim: true, quality: 82 },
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
 * Home background film (brief 03: cafés, coffee preparation, customers and products).
 * Cut from Coffeur's own AEON Mall Shah Alam launch footage (portrait phone video), joined with crossfades
 * and faded through black at both ends so the loop is seamless. `y` = vertical position of the 16:9 crop band.
 */
const AEON_DIR = `${DRIVE}/03 - Menu & Outlet Photos/Aeon Shah Alam`;
export const montages = [
  {
    keyBase: 'film/cafe-montage',
    clips: [
      { src: `${AEON_DIR}/Video Aug 08 2026, 11 47 57.mov`, start: 8.6, dur: 3.2, y: 0.82 },
      { src: `${AEON_DIR}/Video Aug 08 2026, 13 09 27.mov`, start: 4.4, dur: 3.4, y: 0.5 },
      { src: `${AEON_DIR}/Video Aug 08 2026, 14 31 01.mov`, start: 2.0, dur: 3.4, y: 0.45 },
      { src: `${AEON_DIR}/WhatsApp Video 2026-08-08 at 23.34.11.mp4`, start: 4.0, dur: 3.2, y: 0.45 },
      { src: `${AEON_DIR}/WhatsApp Video 2026-08-08 at 23.32.31.mp4`, start: 6.0, dur: 3.2, y: 0.5 }
    ],
    fade: 0.6,
    outputs: [
      { suffix: 'wide', w: 1280, h: 720, crf: 31 },
      { suffix: 'tall', w: 540, h: 960, crf: 31 }
    ]
  }
];

/*
 * Hero visual (replaces the 3D cup the client rejected): a short AI-generated coffee clip on a pure black
 * background, composited over the café film with screen blending. Drop the generated file at
 * Client Drive/Generated/hero-visual.mp4 and run `npm run assets`. `loopFade` crossfades the end into the
 * start so any clip loops seamlessly; `blackPoint` pushes near-black to true black so no box shows.
 */
export const loops = [
  {
    key: 'film/hero-visual',
    src: `${DRIVE}/Generated/hero-visual.mp4`,
    width: 1600,
    fps: 24,
    loopFade: 0, // the ElevenLabs clip (Seedance, same start and end frame) already loops; use 0.8 for clips that don't
    blackPoint: 0.06,
    crf: 25
  }
];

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
