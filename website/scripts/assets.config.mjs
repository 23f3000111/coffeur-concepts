/**
 * Which originals become which web assets. Paths are relative to the project folder (one level above website/).
 * Images: { key, src, widths, aspect?, crop?, position?, quality?, frame? (video still at seconds) }
 *   aspect  'w:h'  → centre-crop (or `position`) to that ratio before resizing
 *   crop    { left, top, width, height } in source pixels, applied first
 *   vf      ffmpeg filters for a video still (frame), applied before crop
 * Videos: { key, src, vf, crf, maxSeconds?, start?, poster (seconds) }
 * Loops: { key, src, vf?, width, fps, loopFade (s, 0 = already loops), blackPoint?, crf }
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
 * Home hero (replaces the café montage and the generated swirl, Dec 2026). Stock footage from Pexels:
 * "Fresh Coffee Being Poured In Slow Motion In Mug" (video 19157857) by Joshua Woroniecki, Pexels License
 * (free for commercial use, editing allowed, no attribution required). The original is kept in ../Stock/ (git-ignored);
 * re-download the 2730x1440 file from https://www.pexels.com/video/fresh-coffee-being-poured-in-slow-motion-in-mug-19157857/
 * Mirrored and cropped to 16:9 so the mug sits right of the headline, kept at its natural exposure (the page's shade
 * darkens it behind the text), 30 fps, and the tail crossfades into the head so it loops. The still is the loop's
 * first frame with the same crop, so the video takes over without a jump. Phones get a 4:5 crop and no video.
 */
const HERO_SRC = 'Stock/pexels-19157857-2730.mp4';
const HERO_LOOK = 'hflip';
const HERO_CROP = { left: 0, top: 20, width: 2460, height: 1384 };
const HERO_START = 1.5; // the loop starts here: the crossfade uses the first 1.5 s
export const loops = [
  {
    key: 'film/hero-coffee',
    src: HERO_SRC,
    vf: `${HERO_LOOK},crop=${HERO_CROP.width}:${HERO_CROP.height}:${HERO_CROP.left}:${HERO_CROP.top}`,
    width: 1920,
    fps: 30,
    loopFade: HERO_START,
    crf: 26
  }
];
images.push(
  { key: 'hero/coffee-pour', src: HERO_SRC, frame: HERO_START, vf: HERO_LOOK, crop: HERO_CROP, widths: [960, 1440, 1920, 2460], quality: 80 },
  {
    key: 'hero/coffee-pour-portrait',
    src: HERO_SRC,
    frame: HERO_START,
    vf: HERO_LOOK,
    crop: { left: 724, top: 0, width: 1152, height: 1440 },
    widths: [640, 1080],
    quality: 80
  }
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
