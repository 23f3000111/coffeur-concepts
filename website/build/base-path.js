/**
 * Serve the site from a sub-path (e.g. GitHub Pages: /coffeur-concepts/) without changing the source.
 * The site is written with root-relative URLs (/about/, /img/…); this prefixes them in the final HTML:
 * plain URL attributes (href, src, poster, data-*), every srcset candidate, and values in embedded JSON.
 * URLs that are external, protocol-relative, already based, anchors or mailto/tel are left alone.
 */
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function withBase(html, base) {
  if (!base || base === '/') return html;
  const b = base.endsWith('/') ? base : `${base}/`;
  const rest = reEsc(b.slice(1)); // "coffeur-concepts/"
  const notBased = `(?!\\/|${rest})`;

  // href="/x", src="/x", poster="/x", data-foo="/x"
  html = html.replace(new RegExp(`(\\s(?:href|src|poster|data-[\\w-]+)=")\\/${notBased}`, 'g'), `$1${b}`);
  // srcset="/a 640w, /b 1024w"
  html = html.replace(/(\ssrcset=")([^"]*)"/g, (m, attr, list) =>
    `${attr}${list.replace(new RegExp(`(^|,\\s*)\\/${notBased}`, 'g'), `$1${b}`)}"`
  );
  // "key":"/x" inside embedded JSON
  html = html.replace(new RegExp(`(":")\\/${notBased}`, 'g'), `$1${b}`);
  return html;
}

/** Vite plugin: runs after Vite's own HTML processing, so asset URLs Vite already based are skipped. */
export default function basePath(base) {
  return {
    name: 'coffeur-base-path',
    apply: 'build',
    transformIndexHtml: { order: 'post', handler: (html) => withBase(html, base) }
  };
}
