/**
 * FMCG and international business (brief 07, 08). Healthy Mix facts come from Coffeur's
 * "Healthy Mix Export Product Catalogue 2026" (Drive: 02 - Product Photos & Information).
 */
export const healthyMix = {
  name: 'Coffeur Healthy Mix',
  variant: 'Premix coffee with MCT oil & stevia',
  packLine: 'Fuel your focus, elevate your day',
  summary:
    'Coffeur Healthy Mix combines instant coffee, skimmed milk powder, MCT oil powder and stevia in individually portioned sachets. A convenient single-serve coffee you can make anywhere: at home, at the office or on the road.',
  ingredients: ['Instant coffee', 'Skimmed milk powder', 'MCT oil powder', 'Stevia'],
  highlights: [
    { icon: 'droplets', title: 'MCT oil powder', text: 'Included in the approved ingredient formulation.' },
    { icon: 'leaf', title: 'Sweetened with stevia', text: 'Stevia is used as part of the product formulation.' },
    { icon: 'package', title: 'Single-serve sachets', text: 'Each sachet contains 25 g; twelve sachets in every box.' }
  ],
  packs: [
    { id: 'box', title: 'Retail box', text: '300 g: 12 sachets × 25 g', img: 'premix/box-scene' },
    { id: 'sachet', title: 'Single sachet', text: '25 g, individually sealed', img: 'premix/sachet-scene' }
  ],
  spec: [
    ['Official product', 'Coffeur Healthy Mix'],
    ['SKU', 'SPANLAT-003A'],
    ['Net weight', '300 g'],
    ['Sachets per box', '12 × 25 g'],
    ['Boxes per carton', '30'],
    ['Carton dimensions', '495 × 432 × 305 mm'],
    ['Carton net / gross weight', '9 kg / 14 kg'],
    ['Shelf life', '24 months'],
    ['Storage', 'Cool, dry place, away from direct sunlight'],
    ['Minimum order (export)', '1,000 boxes'],
    ['Production lead time', '30 days*']
  ],
  specNote:
    '*Lead time depends on raw material and packaging availability and the production schedule. Export pricing is available on request.',
  certs: [
    { name: 'Halal', text: 'Product certificate available' },
    { name: 'HACCP', text: 'Certification available' },
    { name: 'GMP', text: 'Certification available' },
    { name: 'MeSTI', text: 'Certification available' }
  ],
  documents: [
    'Product specification sheet',
    'Applicable certification copies',
    'Certificate of Analysis (charges may apply)',
    'Packaging and label information for regulatory review'
  ],
  exportNote:
    'Final labelling, registration, import permits and destination-market requirements are confirmed with the appointed importer or distributor. Supporting documents can be provided where applicable.'
};

/* Brief 07: mark tumblers, keychains and coffee beans as Coming Soon. */
/* Photos are Pexels stock stand-ins (not Coffeur products) until Coffeur shoots its own; flagged in review mode. */
const SAMPLE = 'Sample stock photo, not the Coffeur product: replace with Coffeur product photography before launch';
export const comingSoon = [
  { icon: 'cup-soda', title: 'Coffeur tumbler', text: 'Take your Coffeur everywhere.', img: 'soon/tumbler', alt: 'A cream travel tumbler', placeholder: SAMPLE },
  { icon: 'key-round', title: 'Coffeur keychain', text: 'A small piece of the brand.', img: 'soon/keychain', alt: 'A gold keychain', placeholder: SAMPLE },
  { icon: 'bean', title: 'Coffeur coffee beans', text: 'Our roast, for your grinder at home.', img: 'soon/beans', alt: 'Roasted coffee beans spilling from a bag', placeholder: SAMPLE }
];

/* Brief 04 + 07: OEM, distribution, wholesale, import/export. */
export const tradeRoutes = [
  {
    id: 'wholesale',
    icon: 'boxes',
    title: 'Wholesale',
    text: 'Stock Healthy Mix for your retail shelves, office pantry, gifting range or café counter, with carton-based ordering.'
  },
  {
    id: 'distribution',
    icon: 'truck',
    title: 'Distribution',
    text: 'Become a regional distributor and take a ready-to-shelf Malaysian premix brand into your market.'
  },
  {
    id: 'export',
    icon: 'globe',
    title: 'Import / export',
    text: 'Halal, HACCP, GMP and MeSTI documentation available for onboarding and regulatory review in destination markets.'
  },
  {
    id: 'oem',
    icon: 'factory',
    title: 'Instant coffee production / OEM',
    text: 'Talk to us about producing instant coffee and premix products for your brand.',
    placeholder: 'OEM capability and terms to be confirmed by Coffeur'
  }
];

export const businessContact = {
  name: 'Ahmad Rifaie Bin Idris',
  role: 'Business Development Manager'
};
