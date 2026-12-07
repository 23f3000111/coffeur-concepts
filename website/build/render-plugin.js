/**
 * Build-time partials for a static multi-page site.
 *
 * In any page's HTML, a marker such as  <!--@ header -->  or  <!--@ section-title text="Menu" tone=cream -->
 * is replaced by the string returned from the partial of that name:  (ctx, attrs) => string.
 * Partials and the shared render context come from `src/partials/index.js`, which exports
 * `{ partials, context }`. Content lives in `src/content/*` and is read by the partials, so every
 * page ships as plain, crawlable HTML (no client-side templating).
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MARKER = /<!--@\s*([\w-]+)([\s\S]*?)-->/g;
const ATTR = /([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g;

/** Parse `a="x" b='y' flag c=3` into { a: 'x', b: 'y', flag: true, c: '3' }. */
export function parseAttrs(source = '') {
  const attrs = {};
  for (const m of source.matchAll(ATTR)) {
    const [, key, dq, sq, bare] = m;
    attrs[key] = dq ?? sq ?? bare ?? true;
  }
  return attrs;
}

/** Replace every partial marker in `html`. Throws on a marker with no matching partial. */
export function renderPage(html, ctx, partials) {
  return html.replace(MARKER, (_, name, rest) => {
    const partial = partials[name];
    if (typeof partial !== 'function') throw new Error(`Unknown partial "${name}"`);
    return partial(ctx, parseAttrs(rest.trim()));
  });
}

/** `index.html` → 'home', `about/index.html` → 'about', `404.html` → '404'. */
export function pageIdFromFile(root, filename) {
  const rel = path.relative(root, filename).split(path.sep).join('/');
  if (rel === 'index.html') return 'home';
  if (rel.endsWith('/index.html')) return rel.slice(0, -'/index.html'.length);
  return rel.replace(/\.html$/, '');
}

export default function coffeurRender({ root, entry = 'src/partials/index.js', watch = ['src/partials', 'src/content'] }) {
  let server;
  const load = () =>
    server ? server.ssrLoadModule('/' + entry) : import(pathToFileURL(path.resolve(root, entry)).href);

  return {
    name: 'coffeur-render',
    configureServer(devServer) {
      server = devServer;
      const dirs = watch.map((d) => path.resolve(root, d));
      devServer.watcher.on('change', (file) => {
        if (dirs.some((d) => path.resolve(file).startsWith(d))) devServer.ws.send({ type: 'full-reload' });
      });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { filename }) {
        const { partials, context } = await load();
        return renderPage(html, { ...context, page: pageIdFromFile(root, filename) }, partials);
      }
    }
  };
}
