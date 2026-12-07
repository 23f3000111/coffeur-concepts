/**
 * Company-wide facts and links. Source: Coffeur's website development brief (Dec 2026)
 * and company profile. Anything marked `placeholder` must be confirmed by Coffeur.
 */
export const site = {
  name: 'Coffeur',
  legalName: 'Coffeur Sdn Bhd',
  tagline: 'Till The Last Sip',
  headline: 'More Than Coffee. A Growing Coffee Experience.',
  url: 'https://www.coffeur.com',
  email: 'info@coffeur.com',
  phone: '+60108372409',
  phoneDisplay: '+60 10-837 2409',
  whatsapp: 'https://wa.me/60108372409',
  founded: 2022,
  foundedPlace: 'Kuala Lipis, Pahang',
  /* Endpoint of the Google Apps Script web app (see backend/README.md). Empty = forms run in demo mode. */
  formEndpoint: '',
  /* Google Analytics 4 measurement ID, e.g. 'G-XXXXXXX'. Empty = no analytics script. */
  ga4: '',
  /* Google Search Console HTML-tag verification token. */
  searchConsole: ''
};

export const socials = [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=100083275360442', icon: 'si-facebook' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/coffeurofficial', icon: 'si-instagram' },
  { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@coffeurofficial', icon: 'si-tiktok' },
  { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@coffeur', icon: 'si-youtube' }
];

/* Marketplace links for Healthy Mix (brief 07). URLs not supplied yet. */
export const shops = [
  {
    id: 'shopee',
    label: 'Shopee',
    url: 'https://shopee.com.my/search?keyword=coffeur%20healthy%20mix',
    icon: 'si-shopee',
    placeholder: 'Shopee store link to be supplied by Coffeur (currently a Shopee search)'
  },
  {
    id: 'tiktok-shop',
    label: 'TikTok Shop',
    url: 'https://www.tiktok.com/@coffeurofficial',
    icon: 'si-tiktok',
    placeholder: 'TikTok Shop link to be supplied by Coffeur (currently the TikTok profile)'
  }
];

/* Delivery partners (brief 15). */
export const deliveryPartners = [
  {
    id: 'foodpanda',
    label: 'foodpanda',
    url: 'https://www.foodpanda.my/restaurant/zhwa/coffeur-makmur',
    icon: 'si-foodpanda'
  },
  {
    id: 'halo',
    label: 'Halo Delivery',
    url: '',
    icon: 'bike',
    placeholder: 'Halo Delivery logo and ordering link to be supplied by Coffeur'
  }
];

/* Mobile app (brief 16): coming soon, release date not public. */
export const app = {
  status: 'Coming soon',
  stores: [
    { id: 'app-store', label: 'App Store', icon: 'si-apple', small: 'Coming soon to the' },
    { id: 'google-play', label: 'Google Play', icon: 'si-googleplay', small: 'Coming soon on' }
  ]
};
