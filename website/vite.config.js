import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import coffeurRender from './build/render-plugin.js';
import { pages } from './src/content/pages.js';
import { buildSprite } from './build/icon-sprite.js';
import { ICON_NAMES } from './src/partials/icons.js';
import { sitemapXml, robotsTxt } from './src/partials/seo.js';

const root = path.dirname(fileURLToPath(import.meta.url));

/** public/icons.svg from the icon list; sitemap.xml and robots.txt into the build. */
function siteFiles() {
  const writeSprite = () => fs.writeFileSync(path.resolve(root, 'public/icons.svg'), buildSprite(ICON_NAMES));
  writeSprite(); // before Vite indexes public/
  return {
    name: 'coffeur-site-files',
    buildStart: writeSprite,
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml() });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() });
    }
  };
}

export default defineConfig({
  root,
  appType: 'mpa',
  plugins: [siteFiles(), coffeurRender({ root })],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    rolldownOptions: {
      input: Object.fromEntries(pages.map((p) => [p.id, path.resolve(root, p.file)]))
    }
  },
  server: { port: 5173, strictPort: false },
  preview: { port: 4173 }
});
