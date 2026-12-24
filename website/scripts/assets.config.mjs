/**
 * Which originals become which web assets. Paths are relative to the project folder (one level above website/).
 * Images: { key, src, widths, aspect?, crop?, position?, quality?, frame? (video still at seconds) }
 *   aspect  'w:h'  → centre-crop (or `position`) to that ratio before resizing
 *   crop    { left, top, width, height } in source pixels, applied first
 *   tone    { lift, gain: [r, g, b] } brightens the midtones, then balances the colour
 *   vf      ffmpeg filters for a video still (frame), applied before crop
 * Videos: { key, src, vf, crf, maxSeconds?, start?, poster (seconds) }
 * Films (home hero): see `films` below.
 */
import { menuItems } from '../src/content/menu.js';

const DRIVE = 'Client Drive';
const MENU = `${DRIVE}/03 - Menu & Outlet Photos/Cafe Menu Product`;
const AEON = `${DRIVE}/03 - Menu & Outlet Photos/Aeon Shah Alam/Launching Coffeur Shop`;
const PREMIX = `${DRIVE}/02 - Product Photos & Information/Coffeur Premix`;
const SOCIAL = `${DRIVE}/05 - Website Content & References/Content to Publish`;
const HIGGS = `${DRIVE}/05 - Website Content & References/Higgsfield - Website Creative References`;
const HIGGS_CLIPS = `${HIGGS}/Full-Resolution Downloads/extracted`;
const WHATSAPP = `${DRIVE}/06 - WhatsApp 2026-12-14`; // photos the client sent by WhatsApp (round 6)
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
  /* Cone ice cream: a real photo (Pexels 1739347) in place of our 3D render, which looked artificial beside the others (client,
     Dec 2026). Cropped above the hand and brightened to the beige of the menu photos. */
  {
    key: 'menu/cone-ice-cream',
    src: `${STOCK}/pexels-photos/pexels-1739347.jpg`,
    crop: { left: 250, top: 560, width: 2020, height: 2020 },
    tone: { lift: 1.32, gain: [1.08, 1.02, 0.97] },
    widths: [360, 720, 1080],
    quality: 80
  },

  /* Outlets */
  photo('outlets/aeon-kiosk', `${AEON}/DSC06393.jpg`),
  photo('outlets/aeon-sign', `${AEON}/DSC06414.jpg`),
  photo('outlets/aeon-motion', `${AEON}/DSC06403.jpg`),
  photo('outlets/aeon-front', `${AEON}/DSC06392.jpg`), // Outlets hero: the kiosk sign, sharp and without passers-by
  // Replaces a launch photo of customers at the kiosk (DSC06510), at the client's request; cropped to keep the couple
  // and the whole COFFEUR sign
  {
    key: 'outlets/kiosk-couple',
    src: `${WHATSAPP}/WhatsApp Image 2026-12-14 at 8.28.07 PM.jpeg`,
    crop: { left: 530, top: 0, width: 1365, height: 1706 },
    widths: [480, 900, 1365],
    quality: 76
  },
  photo('outlets/aeon-seating', `${WHATSAPP}/WhatsApp Image 2026-12-14 at 8.26.01 PM.jpeg`, { widths: [540, 1080] }),
  photo('outlets/petrol-station', `${WHATSAPP}/WhatsApp Image 2026-12-14 at 8.25.56 PM.jpeg`, { widths: [480, 810] }),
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

  /* People */
  ...[1, 2, 3, 4, 5].map((n) => ({ key: `people/crew-${n}`, src: `${OLD}/crew-${n}.webp`, widths: [400], aspect: '3:4', quality: 80 })),
  photo('people/baristas-grinders', `${AEON}/DSC06417.jpg`),
  photo('people/barista-serve', `${AEON}/DSC06524.jpg`),
  // Careers hero: the wide version the user supplied (24 Dec 2026), so the page fills like the others
  { key: 'people/barista-counter', src: `${UI}/Barista presenting three drinks at the cafe.png`, widths: [836, 1254, 1672], quality: 80 },
  // Contact hero: a still from Coffeur's own AI clips (Higgsfield), portrait 1080 x 1920
  // The client asked for someone smiling at the camera on Contact (Dec 2026)
  { key: 'people/friends-coffeur', src: `${HIGGS_CLIPS}/Coffeur_Concept_20261129_37bfd6d1.mp4`, frame: 9.9, widths: [540, 1080], quality: 82 },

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

  /*
   * Home photo chapters (Dec 2026): full-screen pictures with big wording over them. Each is cut twice from the
   * original: wide (16:9) for laptops and tall (9:16) for phones, framed so the subject sits clear of the text.
   */
  ...chapter('homegrown', `${AEON}/DSC06414.jpg`, { left: 1000, top: 740, width: 3418, height: 1923 }, { left: 1236, top: 0, width: 1728, height: 3072 }),
  ...chapter('espresso-bar', `${AEON}/DSC06451.jpg`, { left: 0, top: 240, width: 4608, height: 2592 }, { left: 1400, top: 0, width: 1728, height: 3072 }),
  // The whole Healthy Mix scene (its box is large and central): on laptops it fills the right of the screen, beside the text
  ...chapter('healthy-mix', `${PREMIX}/Editing/From Siddik.png`, { left: 0, top: 0, width: 3236, height: 2532 }, { left: 938, top: 0, width: 1424, height: 2532 })
];

/** A chapter photo's wide and tall cuts (crops in source pixels), optionally from two files. */
function chapter(name, file, wide, tall, tallFile = file, wideWidths = [960, 1600, 2400]) {
  return [
    { key: `chapter/${name}`, src: file, crop: wide, widths: wideWidths, quality: 74 },
    { key: `chapter/${name}-tall`, src: tallFile, crop: tall, widths: [540, 900], quality: 74 }
  ];
}

export const videos = [
  /* Customer & influencer reels (brief 12). Vertical 9:16, played on request only. */
  ...[
    ['coffee-music', '01. Coffee Music.mp4'],
    ['simple-trick', '02. Simple Trick.mp4'],
    ['lunas', '03. LUNAS.mp4'],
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
 * Home hero video (client round 5, Dec 2026): the "Coffee Brew" stock clip the user chose
 * (Coffee-Brew-Stock-Video-Free-To-Use-HD-4K.mp4, kept in ../Stock/coffee-brew/; despite its name the file is 1280 x 676,
 * 17.9 s), an espresso shot pouring into a white cup. It replaces the round 4 brand film cut from Coffeur's AI clips (in git
 * history). Graded with the warm look the earlier Pexels hero had. The wide cut keeps the file's own size, for laptops; the
 * tall cut is 3:4 around the cup, for phones and tablets. Each film crossfades its tail into its head, so it loops without
 * a jump; its first frame is the still shown before it plays.
 *
 * films: { key, still: { key, widths }, size: [w, h], fps, fade (s, between beats and around the loop), crf, gutter (px),
 *   beats: [{ dur, full: { src, from, vf? } } | { dur, panels: [{ src, from, y? (crop anchor 0..1) }] }] }
 */
const HERO_SRC = `${STOCK}/coffee-brew/Coffee-Brew-Stock-Video-Free-To-Use-HD-4K.mp4`;
const HERO_LOOK = 'eq=contrast=1.12:saturation=1.16:brightness=0.02,colorbalance=rs=0.04:bs=-0.06:rm=0.03:bm=-0.05:rh=0.02:bh=-0.02';
export const films = [
  {
    key: 'film/hero-brew',
    still: { key: 'hero/brew', widths: [640, 1280] },
    size: [1280, 676],
    fps: 25,
    fade: 1,
    crf: 23,
    beats: [{ dur: 17.9, full: { src: HERO_SRC, from: 0, vf: HERO_LOOK } }]
  },
  {
    key: 'film/hero-brew-tall',
    still: { key: 'hero/brew-tall', widths: [508] },
    size: [508, 676],
    fps: 25,
    fade: 1,
    crf: 23,
    // The cup and its two streams drift between 49% and 67% of the frame's width as the camera moves; the cut is
    // centred on 60%, so phones (which show the middle of it) keep both streams in view
    beats: [{ dur: 17.9, full: { src: HERO_SRC, from: 0, vf: `${HERO_LOOK},crop=508:676:514:0` } }]
  }
];
images.push(
  /* Coming soon range: Pexels stock stand-ins until Coffeur has its own product shots (ids in the file names) */
  { key: 'soon/tumbler', src: `${STOCK}/pexels-photos/pexels-7734743.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 },
  { key: 'soon/keychain', src: `${STOCK}/pexels-photos/pexels-15947229.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 },
  { key: 'soon/beans', src: `${STOCK}/pexels-photos/pexels-33417741.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 }
);
