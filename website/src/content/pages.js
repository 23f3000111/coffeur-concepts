/**
 * Every page of the site: build inputs, navigation, sitemap and <head> meta come from here.
 * `nav` is the label in the main navigation (null = not in the main nav).
 */
export const SITE_URL = 'https://www.coffeur.com';

export const pages = [
  {
    id: 'home',
    path: '/',
    file: 'index.html',
    nav: null,
    title: 'Coffeur | More Than Coffee. A Growing Coffee Experience',
    description:
      'Coffeur is a homegrown Malaysian café brand founded in Pahang in 2022. Explore our cafés, Healthy Mix premix coffee, licensing and business opportunities.'
  },
  {
    id: 'about',
    path: '/about/',
    file: 'about/index.html',
    nav: 'About',
    title: 'About Coffeur | A Growing Malaysian Café Brand',
    description:
      "From a home-based coffee journey in Pahang to a growing café network: Coffeur's story, vision, mission, milestones and expansion plans."
  },
  {
    id: 'menu',
    path: '/menu/',
    file: 'menu/index.html',
    nav: 'Menu',
    title: 'Café Menu: Coffee, Frappe, Croffle & More | Coffeur',
    description:
      'Signature lattes, refreshing non-coffee drinks, frappes, croffles and cone ice cream, made the same way at every Coffeur café.'
  },
  {
    id: 'outlets',
    path: '/outlets/',
    file: 'outlets/index.html',
    nav: 'Outlets',
    title: 'Coffeur Outlets in Malaysia | Find a Coffeur Café',
    description:
      "Visit Coffeur in Kuala Lipis, Lunas, AEON Mall Shah Alam and Lotus's Mutiara Damansara, with more outlets opening across Malaysia."
  },
  {
    id: 'products',
    path: '/products/',
    file: 'products/index.html',
    nav: 'Premix & FMCG',
    title: 'Healthy Mix Premix Coffee & FMCG | Coffeur',
    description:
      'Coffeur Healthy Mix: premix coffee with MCT oil and stevia in 25 g sachets. Buy on Shopee or TikTok Shop, or enquire about wholesale and export.'
  },
  {
    id: 'business-opportunities',
    path: '/business-opportunities/',
    file: 'business-opportunities/index.html',
    nav: 'Business opportunities',
    title: 'Licensing & Business Opportunities | Coffeur',
    description:
      'Grow with Coffeur: café licensing, investment, wholesale, distribution and import/export opportunities, backed by proven systems. Enquire now.'
  },
  {
    id: 'media',
    path: '/media/',
    file: 'media/index.html',
    nav: 'Media',
    title: 'Customer, Influencer & Media Gallery | Coffeur',
    description:
      'Moments from Coffeur cafés: customer visits, influencer reviews, launches and short videos from our community.'
  },
  {
    id: 'careers',
    path: '/careers/',
    file: 'careers/index.html',
    nav: 'Careers',
    title: 'Careers at Coffeur | Join Our Café Team',
    description:
      'Build your career with a growing Malaysian café brand. See open roles at Coffeur and apply online with your CV.'
  },
  {
    id: 'contact',
    path: '/contact/',
    file: 'contact/index.html',
    nav: 'Contact',
    title: 'Contact Coffeur | Coffeur Sdn Bhd',
    description:
      'Get in touch with Coffeur Sdn Bhd at info@coffeur.com or +60 10-837 2409 for business, licensing, media and general enquiries.'
  },
  {
    id: 'privacy',
    path: '/privacy/',
    file: 'privacy/index.html',
    nav: null,
    title: 'Privacy Notice | Coffeur',
    description:
      "How Coffeur Sdn Bhd collects, uses and protects personal data submitted through this website, in line with Malaysia's PDPA 2010."
  },
  {
    id: '404',
    path: '/404.html',
    file: '404.html',
    nav: null,
    noindex: true,
    title: 'Page not found | Coffeur',
    description: 'This page has moved or no longer exists. Head back to the Coffeur homepage.'
  }
];

export const pageById = (id) => {
  const page = pages.find((p) => p.id === id);
  if (!page) throw new Error(`No page with id "${id}"`);
  return page;
};
