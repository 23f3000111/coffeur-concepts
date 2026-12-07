/** Structured data (brief 16). One <script type="application/ld+json"> per page. */
import { pages, pageById, SITE_URL } from '../content/pages.js';
import { site, socials } from '../content/site.js';
import { outlets } from '../content/outlets.js';
import { healthyMix } from '../content/products.js';

const ORG_ID = `${SITE_URL}/#organization`;

const organization = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: site.name,
  legalName: site.legalName,
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  slogan: site.tagline,
  email: site.email,
  telephone: site.phone,
  foundingDate: String(site.founded),
  foundingLocation: { '@type': 'Place', name: 'Pahang, Malaysia' },
  areaServed: 'MY',
  sameAs: socials.map((s) => s.url)
});

const breadcrumbs = (page) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: page.nav || page.title.split(' | ')[0], item: SITE_URL + page.path }
  ]
});

export function schemaFor(pageId) {
  const page = pageById(pageId);
  const graph = [];
  if (pageId === 'home') {
    graph.push(organization(), {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Coffeur',
      publisher: { '@id': ORG_ID },
      inLanguage: 'en-MY'
    });
  } else if (pageId !== '404') {
    graph.push(breadcrumbs(page));
  }
  if (pageId === 'products') {
    graph.push({
      '@type': 'Product',
      name: healthyMix.name,
      description: healthyMix.summary,
      sku: 'SPANLAT-003A',
      brand: { '@type': 'Brand', name: 'Coffeur' },
      manufacturer: { '@id': ORG_ID },
      image: `${SITE_URL}/img/premix/box-sachet-1200.webp`,
      weight: { '@type': 'QuantitativeValue', value: 300, unitCode: 'GRM' }
    });
  }
  if (pageId === 'outlets') {
    for (const o of outlets.filter((x) => x.status === 'operating')) {
      graph.push({
        '@type': 'CafeOrCoffeeShop',
        name: `Coffeur ${o.name}`,
        parentOrganization: { '@id': ORG_ID },
        servesCuisine: 'Coffee',
        address: { '@type': 'PostalAddress', addressLocality: o.name, addressRegion: o.state, addressCountry: 'MY' },
        geo: { '@type': 'GeoCoordinates', latitude: o.lat, longitude: o.lng }
      });
    }
  }
  if (pageId === 'about' || pageId === 'contact') graph.push(organization());
  return { '@context': 'https://schema.org', '@graph': graph };
}

export const jsonLd = (pageId) =>
  `<script type="application/ld+json">${JSON.stringify(schemaFor(pageId)).replace(/</g, '\\u003c')}</script>`;

export const sitemapXml = (today = new Date().toISOString().slice(0, 10)) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((p) => !p.noindex)
  .map(
    (p) =>
      `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod><priority>${
        p.id === 'home' ? '1.0' : p.id === 'business-opportunities' ? '0.9' : '0.7'
      }</priority></url>`
  )
  .join('\n')}
</urlset>
`;

export const robotsTxt = () => `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
