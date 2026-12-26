// Writes what stays at the old address, edualves96.github.io/age-of-quests/: pages that send people to the new one,
// with what they had there. They are in a repository of their own. Only needed again if the new address changes:
// node tools/old-address.js <empty folder>

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LINKS } from '../js/config.js';
import { PAGES, SITE, SITES } from './pages.js';

export const OLD = '/age-of-quests/';
const WORDS = {
  en: ['The games have a new address', 'Go to the games', 'Everything you had here goes with you.'],
  pt: ['Os jogos têm um novo endereço', 'Ir para os jogos', 'Tudo o que tinhas aqui vai contigo.'],
};
const attr = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// known: false for an address that never existed.
function stub(site, path, { title, description }, { known = true, hidden = !known } = {}) {
  const [moved, go, along] = WORDS[site.code];
  return `<!DOCTYPE html>
<html lang="${site.html}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<script src="${OLD}moved.js" data-site="${SITE}" data-page="${path}"></script>
<noscript><meta http-equiv="refresh" content="0; url=${SITE}${path}"></noscript>
${hidden ? '<meta name="robots" content="noindex">' : `<meta name="description" content="${attr(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(description)}"><meta property="og:image" content="${SITE}art/share-${site.code}.png">`}
<style>body { margin: 0; min-height: 100vh; display: grid; place-content: center; text-align: center; padding: 24px; box-sizing: border-box; background: #7cc4ea; color: #1d2b3f; font: 18px/1.5 system-ui, sans-serif } h1 { margin: 0; font-size: 28px; line-height: 1.2 } a { color: inherit; font-weight: 700 }</style>
</head>
<body>
<main><h1>${moved}</h1><p>${along}</p><p><a href="${SITE}${path}">${go}</a></p></main>
</body>
</html>
`;
}

export function oldAddress() {
  const [en] = SITES, plain = { title: en.name, description: '' };
  return {
    ...Object.fromEntries(PAGES.map(({ site, id, path, file }) => [file, stub(site, path, site.pages[id])])),
    'statistics/index.html': stub(en, 'statistics/', plain, { hidden: true }),
    '404.html': stub(en, '', plain, { known: false }),
    '.nojekyll': '',
    'README.md': `# The games have a new address\n\nPlay them at **${SITE}**. The code is at ${LINKS.code}.\n\nWhat is here only sends people from the old address to the new one, together with the progress saved in their browser. It is written by \`tools/old-address.js\` of that repository.\n`,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const folder = process.argv[2];
  if (!folder) throw new Error('Say which folder to write to');
  mkdirSync(folder, { recursive: true });
  if (readdirSync(folder).some(f => f !== '.git')) throw new Error(`${folder} is not empty`);
  for (const [file, text] of Object.entries(oldAddress())) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    writeFileSync(join(folder, file), text);
  }
  for (const f of ['moved.js', 'sw.js']) copyFileSync(fileURLToPath(new URL(`old-address/${f}`, import.meta.url)), join(folder, f));
  console.log(`Written to ${folder}`);
}
