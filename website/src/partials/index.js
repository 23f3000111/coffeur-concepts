/**
 * Registry of build-time partials. Each partial is (ctx, attrs) => HTML string.
 * `context` is merged into ctx for every page; the render plugin adds ctx.page (page id).
 */
import { pages } from '../content/pages.js';
import { head, header, footer, chat } from './layout.js';
import { home } from './page-home.js';
import { about, business, products } from './page-company.js';
import { menu, outletsPage, media, careers, contact, privacy, notFound } from './page-more.js';

const BODIES = {
  home,
  about,
  'business-opportunities': business,
  products,
  menu,
  outlets: outletsPage,
  media,
  careers,
  contact,
  privacy,
  404: notFound
};

export const context = { pages };

export const partials = {
  head,
  header,
  footer,
  chat,
  page: (ctx) => {
    const body = BODIES[ctx.page];
    if (!body) throw new Error(`No page body for "${ctx.page}"`);
    return body(ctx);
  }
};
