// Writes the web pages, and then the list of files, with a fingerprint of each, into sw.js. Run it before publishing: npm run release
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PAGES, writePages } from './pages.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const worker = join(root, 'sw.js');
const MARKED = /(\/\* Written by "npm run release".*\*\/\n)[\s\S]*?(\/\* End of the written part\. \*\/)/;

const hash = data => createHash('sha256').update(data).digest('hex').slice(0, 16);

export function gameFiles() {
  const inside = ['css', 'js', 'icons', 'art'].flatMap(dir => readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
    .filter(f => f.isFile() && !f.name.startsWith('share-')).map(f => relative(root, join(f.parentPath, f.name)).replaceAll('\\', '/')));
  return [...PAGES.map(page => page.file), 'manifest.webmanifest', 'manifest.pt.webmanifest', ...inside.sort()];
}

// What sw.js should say for the files as they are now.
export function stamped() {
  // Pages are asked for by their folder: pt/ is pt/index.html, and ./ is index.html.
  const files = gameFiles().map(f => [f.replace(/^index\.html$/, './').replace(/index\.html$/, ''), hash(readFileSync(join(root, f)))]);
  const list = files.map(([f, h]) => `  '${f}': '${h}',\n`).join('');
  const text = readFileSync(worker, 'utf8'), code = text.replace(MARKED, ''); // a change to sw.js alone is a new release too
  return text.replace(MARKED, (_, top, end) => `${top}const RELEASE = '${hash(list + code)}';\nconst FILES = {\n${list}};\n${end}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  console.log(`Pages: ${writePages() || 'nothing'} changed`);
  const text = stamped(), changed = text !== readFileSync(worker, 'utf8');
  if (changed) writeFileSync(worker, text);
  console.log(`Release ${text.match(/RELEASE = '(\w+)'/)[1]}${changed ? '' : ' (nothing changed)'}`);
}
