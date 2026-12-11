/**
 * Which originals become which web assets. Paths are relative to the project folder (one level above website/).
 * Images: { key, src, widths, aspect?, crop?, position?, quality?, frame? (video still at seconds) }
 *   aspect  'w:h'  → centre-crop (or `position`) to that ratio before resizing
 *   crop    { left, top, width, height } in source pixels, applied first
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
  photo('outlets/aeon-front', `${AEON}/DSC06392.jpg`), // Outlets hero: the kiosk sign, sharp and without passers-by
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
 * Home hero: the Coffeur brand film (client round 4, Dec 2026, "option A", after the client praised the brand video on
 * zuscoffee.com). Edited from Coffeur's own Higgsfield clips (HIGGS_CLIPS, all vertical) and the pour the client chose
 * earlier: Pexels "Footage Of A Person Pouring Coffee In The Mug" (video 3772013, Pexels License: free for commercial use,
 * editing allowed, no attribution). Download its 1920 x 1080 file from
 * https://www.pexels.com/video/footage-of-a-person-pouring-coffee-in-the-mug-3772013/ to ../Stock/pexels-3772013/.
 *
 * Wide cut (laptops): the pour full frame, then three beats of three vertical clips side by side, so the vertical footage
 * is shown at its own sharpness instead of being stretched to landscape. The left column is coffee-making close-ups (the
 * headline sits over it), the middle and right columns are the brand moments. Tall cut (phones): one clip at a time.
 * Each film crossfades its tail into its head, so it loops without a jump; its first frame is the still shown before it
 * plays. The client asked to review the AI clips in context before launch (CONTENT-TODO).
 *
 * films: { key, still: { key, widths }, size: [w, h], fps, fade (s, between beats and around the loop), crf, gutter (px),
 *   beats: [{ dur, full: { src, from, vf? } } | { dur, panels: [{ src, from, y? (crop anchor 0..1) }] }] }
 */
const HERO_SRC = `${STOCK}/pexels-3772013/pexels-3772013-1920.mp4`;
const HERO_LOOK = 'eq=contrast=1.12:saturation=1.16:brightness=0.02,colorbalance=rs=0.04:bs=-0.06:rm=0.03:bm=-0.05:rh=0.02:bh=-0.02';
const clip = (id) => `${HIGGS_CLIPS}/Coffeur_${id}.mp4`;
const LATTE_DARK = clip('Coffee_Education_20261201_06160ef3'); // latte art poured into a dark cup on green marble
const LATTE_GREEN = clip('Coffee_Education_20261201_5e646076'); // latte art in a green cup
const ICED_POUR = clip('Coffee_Education_20261201_fc82f4e4'); // espresso over ice
const CUP_POUR = clip('Creative_20261129_521bc509'); // coffee poured into a Coffeur cup
const BIRD_CUP = clip('Brand_Motion_20261130_bcb687a2'); // the bird lands on a cup and becomes the Coffeur cup
const LOGO = clip('Brand_Motion_20261130_b600b864'); // the bird becomes the Coffeur logo
const FRIENDS = clip('Concept_20261129_37bfd6d1'); // friends with Coffeur drinks outside a Coffeur café
const BARISTA = clip('Creative_20261201_dce849aa'); // a barista in the green apron pours latte art
const HEALTHY_MIX = clip('Premix_20261201_635608da'); // Coffeur Healthy Mix at home
export const films = [
  {
    key: 'film/brand-wide',
    still: { key: 'hero/brand-wide', widths: [960, 1440, 1920] },
    size: [1920, 1080],
    fps: 25,
    fade: 0.7,
    crf: 26,
    gutter: 9,
    beats: [
      { dur: 5, full: { src: HERO_SRC, from: 3, vf: HERO_LOOK } },
      { dur: 5, panels: [{ src: LATTE_DARK, from: 1 }, { src: CUP_POUR, from: 0.1 }, { src: BIRD_CUP, from: 3 }] },
      { dur: 5, panels: [{ src: ICED_POUR, from: 1 }, { src: FRIENDS, from: 3 }, { src: BARISTA, from: 6 }] },
      { dur: 5, panels: [{ src: LATTE_GREEN, from: 2 }, { src: HEALTHY_MIX, from: 0 }, { src: LOGO, from: 3.08 }] }
    ]
  },
  {
    key: 'film/brand-tall',
    still: { key: 'hero/brand-tall', widths: [480, 720] },
    size: [720, 1280],
    fps: 25,
    fade: 0.7,
    crf: 27,
    beats: [
      { dur: 3.6, full: { src: CUP_POUR, from: 0.3 } },
      { dur: 3.6, full: { src: FRIENDS, from: 3 } },
      { dur: 3.6, full: { src: BARISTA, from: 6.5 } },
      { dur: 3.6, full: { src: ICED_POUR, from: 1.5 } },
      { dur: 3.6, full: { src: HEALTHY_MIX, from: 0.6 } },
      { dur: 3.6, full: { src: LOGO, from: 4.4 } }
    ]
  }
];
images.push(
  /* Coming soon range: Pexels stock stand-ins until Coffeur has its own product shots (ids in the file names) */
  { key: 'soon/tumbler', src: `${STOCK}/pexels-photos/pexels-7734743.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 },
  { key: 'soon/keychain', src: `${STOCK}/pexels-photos/pexels-15947229.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 },
  { key: 'soon/beans', src: `${STOCK}/pexels-photos/pexels-33417741.jpg`, widths: [480, 800], aspect: '1:1', position: 'centre', quality: 78 }
);
