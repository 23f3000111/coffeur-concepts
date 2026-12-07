/**
 * Build one external SVG sprite (public/icons.svg) from Lucide (ISC) and Simple Icons (CC0).
 * Names prefixed `si-` are brand marks from simple-icons; everything else is a Lucide icon.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LUCIDE = path.join(ROOT, 'node_modules/lucide-static/icons');
const SIMPLE = path.join(ROOT, 'node_modules/simple-icons/icons');

function inner(svg) {
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    .replace(/\s*\n\s*/g, '')
    .replace(/\s+\/>/g, '/>')
    .trim();
}

function symbol(name) {
  const brand = name.startsWith('si-');
  const file = brand ? path.join(SIMPLE, `${name.slice(3)}.svg`) : path.join(LUCIDE, `${name}.svg`);
  if (!fs.existsSync(file)) throw new Error(`Icon "${name}" not found`);
  const body = inner(fs.readFileSync(file, 'utf8'));
  const attrs = brand
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  return `<symbol id="${name}" viewBox="0 0 24 24" ${attrs}>${body}</symbol>`;
}

export function buildSprite(names) {
  const unique = [...new Set(names)].sort();
  return `<svg xmlns="http://www.w3.org/2000/svg">${unique.map(symbol).join('')}</svg>\n`;
}
