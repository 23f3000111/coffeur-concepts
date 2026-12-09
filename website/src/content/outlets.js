/**
 * Outlets (brief 06). Operating list from the 2026 company profile; Dayabumi is in the expansion pipeline,
 * so it is shown as "Coming soon" and never as operating. No opening hours (brief 06, 17).
 * lat/lng place the pins on the Malaysia map (approximate town/mall location, not a street address).
 * mapQuery is what the outlet's map and directions search for (mall or street; Coffeur to confirm exact pins).
 */
export const mapsPlaceholder = 'Map searches for the mall or street: Coffeur to confirm each outlet’s exact Google Maps pin';
export const outlets = [
  {
    id: 'kuala-lipis',
    name: 'Kuala Lipis',
    state: 'Pahang',
    status: 'operating',
    format: 'Shop lot café',
    text: 'Our first home, in the Pahang town where the Coffeur story began.',
    img: 'outlets/kuala-lipis',
    imgPlaceholder: 'Older photo from 2022; a current Kuala Lipis outlet photo is needed',
    placeholder: 'Outlet description to be approved by Coffeur',
    mapQuery: 'Coffeur, Lipis Centrepoint, Jalan Pekeliling, 27200 Kuala Lipis, Pahang',
    lat: 4.184,
    lng: 102.046
  },
  {
    id: 'lunas',
    name: 'Lunas',
    state: 'Perak',
    status: 'operating',
    format: 'Café counter',
    text: 'A bright, busy counter serving our full drinks menu to the Lunas community.',
    img: 'outlets/lunas-counter',
    placeholder: 'Outlet description and state (Lunas town is in Kedah) to be confirmed by Coffeur',
    mapQuery: 'Coffeur Lunas, 09600 Lunas',
    lat: 5.42,
    lng: 100.55
  },
  {
    id: 'aeon-shah-alam',
    name: 'AEON Mall Shah Alam',
    area: 'Seksyen 13',
    state: 'Selangor',
    status: 'operating',
    format: 'Mall kiosk',
    text: 'Our emerald and oak kiosk in the heart of AEON Mall Shah Alam, made for quick coffee on a busy mall day.',
    img: 'outlets/aeon-kiosk',
    placeholder: 'Outlet description to be approved by Coffeur',
    mapQuery: 'AEON Mall Shah Alam, Seksyen 13, 40100 Shah Alam, Selangor',
    lat: 3.077,
    lng: 101.539
  },
  {
    id: 'mutiara-damansara',
    name: "Lotus's Mutiara Damansara",
    state: 'Selangor',
    status: 'operating',
    format: 'Café with seating',
    text: 'A café corner with seating inside Lotus\'s Mutiara Damansara, for a proper sit-down between errands.',
    img: 'outlets/mutiara-damansara',
    placeholder: 'Outlet description to be approved by Coffeur',
    mapQuery: "Lotus's Mutiara Damansara, Petaling Jaya, Selangor",
    lat: 3.158,
    lng: 101.613
  },
  {
    id: 'dayabumi',
    name: 'Dayabumi Building',
    area: 'Pasar Seni',
    state: 'Kuala Lumpur',
    status: 'coming-soon',
    format: 'Coming soon',
    text: 'A new Coffeur in the heart of Kuala Lumpur. Opening details will be announced soon.',
    img: null,
    placeholder: 'Confirm status and announcement wording before publishing',
    mapQuery: 'Menara Dayabumi, Jalan Sultan Hishamuddin, Kuala Lumpur',
    lat: 3.143,
    lng: 101.694
  }
];

/* Expansion pipeline from the company profile (page 5). Publishing named sites needs Coffeur's approval. */
export const pipeline = {
  placeholder: 'Confirm Coffeur is happy to publish named pipeline locations',
  sites: [
    { name: 'Kota Bharu', state: 'Kelantan', lat: 6.125, lng: 102.238 },
    { name: 'Petronas Sungai Ranggam', state: 'Selangor', lat: 3.9, lng: 101.2 },
    { name: 'Seremban 2', state: 'Negeri Sembilan', lat: 2.69, lng: 101.91 },
    { name: 'Kulai', state: 'Johor', lat: 1.66, lng: 103.6 },
    { name: 'MyTown / Pavilion Bukit Jalil', state: 'Kuala Lumpur', lat: 3.06, lng: 101.68 },
    { name: 'The Mines', state: 'Selangor', lat: 3.03, lng: 101.72 },
    { name: 'Ipoh (mall)', state: 'Perak', lat: 4.6, lng: 101.08 },
    { name: 'Pasar Seni (Dayabumi)', state: 'Kuala Lumpur', lat: 3.143, lng: 101.694 }
  ]
};

export const operatingOutlets = outlets.filter((o) => o.status === 'operating');
