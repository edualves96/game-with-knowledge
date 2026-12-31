// Writes every web page, the pictures and the sitemap from site/en.js, site/pt.js and tools/art.js.
// Runs as part of: npm run release

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BANDS, CATEGORIES, DATABASE, LINKS } from '../js/config.js';
import { MOST as ON_TRAIN } from '../js/express/together.js';
import { MOST as ON_TRAIL } from '../js/footprint/together.js';
import { MOST as ON_ISLAND } from '../js/island/together.js';
import { MOST as ON_PITCH } from '../js/football/together.js';
import { MOST as ON_MAP } from '../js/postcards/together.js';
import { MOST as ON_STREET } from '../js/street/together.js';
import { MOST as AT_SEA } from '../js/whales/together.js';
import { BANK, linesOf } from '../js/questions/index.js';
import { moving, pictures } from './art.js';
import en from '../site/en.js';
import pt from '../site/pt.js';
import { PICKS } from '../site/questions.js';
import { LANGUAGES } from '../js/i18n.js';
import { HOMEWORK, TIMES, write } from '../js/homework.js';
import { SLOW } from '../js/lighthouse/save.js';

export const SITE = 'https://gameofknowledge.pt/'; // the old address knows it too: tools/old-address.js
export const SITES = [en, pt];
const GAMES = ['town', 'football', 'postcards', 'street', 'island', 'footprint', 'express', 'whales', 'lighthouse']; // each has a page, a card on the home page and a picture in tools/art.js
const FRIENDS = { football: ON_PITCH, postcards: ON_MAP, street: ON_STREET, island: ON_ISLAND, footprint: ON_TRAIL, express: ON_TRAIN, whales: AT_SEA }; // how many people can play together
const root = fileURLToPath(new URL('../', import.meta.url));

const words = site => LANGUAGES[site.code]; // those of the games
const plain = html => html.replace(/<[^>]+>/g, '');
const attr = text => plain(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const sha = text => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
const lines = (...parts) => parts.flat().filter(Boolean).join('\n');

export const pathOf = (site, id) => site.path + site.pages[id].slug;
// From one address of the site to another: to('pt/sobre-nos/', 'pt/') is '../'.
const to = (from, target) => {
  const way = posix.relative(`/${from}`, `/${target}`);
  return way && !/(^|\/)$/.test(target) ? way : `${way || '.'}/`;
};

// [these words|learn] in a text: a link to that page. A part of it can follow, as in [these words|home#games].
const linked = (site, path, html) => html.replace(/\[([^\]|]+)\|(\w+)(#\w+)?\]/g, (_, text, id, part = '') => `<a href="${to(path, pathOf(site, id))}${part}">${text}</a>`);
const total = site => (Math.floor(BANK.length / 100) * 100).toLocaleString(site.html); // how many questions there are, more or less

/* Scripts small enough to live in the page */

// The plain address opens in the player's language. Links from the other pages of the site, from the old address and to a homework are always obeyed.
// After a page reloads itself, as it does for a new release, it counts as its own referrer: that is not a link.
const CHOOSE_LANGUAGE = `(function () {
  var saved = '', page = location.origin + location.pathname, from = document.referrer.split(/[?#]/)[0];
  try { saved = localStorage.getItem('age-of-quests-language') || ''; } catch (e) {}
  if ((from === page || from.indexOf(page) !== 0) && location.hash.indexOf('#moved=') !== 0 && !/[?&]homework=/.test(location.search) && /^pt/i.test(saved || navigator.language)) {
    window.moved = true; // for js/visit.js: this is not the visit, the next page is
    window.name = 'from ' + document.referrer;
    location.replace('pt/' + location.search + location.hash);
  }
})();`;

// On a first visit just after an update, old and new files can arrive mixed. If the games cannot start,
// get them all again until they match. After that, sw.js keeps a complete set on the device.
const recovery = ([updating, failed]) => `(function () {
  var tries = 0, waiting = false;
  try { tries = +sessionStorage.getItem('age-of-quests-tries'); } catch (e) {}
  function remember(n) { try { if (n) sessionStorage.setItem('age-of-quests-tries', n); else sessionStorage.removeItem('age-of-quests-tries'); } catch (e) {} }
  addEventListener('error', function () {
    if (window.started || waiting) return;
    waiting = true;
    setTimeout(function () {
      if (window.started) return;
      document.getElementById('trouble').textContent = tries < 12 ? ${JSON.stringify(updating)} : ${JSON.stringify(failed)};
      if (tries >= 12) return remember(0);
      remember(tries + 1);
      var files = performance.getEntriesByType('resource').map(function (r) { return r.name; }).filter(function (url) { return url.indexOf(location.origin) === 0; });
      setTimeout(function () {
        Promise.allSettled(files.map(function (url) { return fetch(url, { cache: 'reload' }); })).then(function () { location.reload(); });
      }, 4000);
    }, 1000);
  }, true);
  addEventListener('load', function () { if (window.started) remember(0); });
})();`;

/* What Google and other sites read */

function facts(site, id) {
  const page = site.pages[id], home = SITE + site.path, url = SITE + pathOf(site, id);
  const maker = { '@type': 'Organization', name: site.name, url: home, logo: `${SITE}icons/icon-512.png`, sameAs: [LINKS.code] };
  const game = key => ({
    '@type': ['VideoGame', 'WebApplication'], '@id': `${SITE}${pathOf(site, key)}#game`,
    name: site.games[key].name, url: SITE + pathOf(site, key), description: site.pages[key].description, image: `${SITE}art/${key}.svg`,
    inLanguage: site.html, applicationCategory: 'GameApplication', operatingSystem: 'Any', gamePlatform: 'Web browser',
    playMode: FRIENDS[key] ? ['https://schema.org/SinglePlayer', 'https://schema.org/MultiPlayer'] : 'https://schema.org/SinglePlayer',
    ...(FRIENDS[key] && { numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 1, maxValue: FRIENDS[key] } }),
    typicalAgeRange: '6-', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' }, publisher: maker,
  });
  if (id === 'home') return [{ '@type': 'WebSite', name: site.name, url, description: page.description, inLanguage: site.html, publisher: maker }, ...GAMES.map(game)];
  const trail = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: site.name, item: home }, { '@type': 'ListItem', position: 2, name: page.label, item: url }] };
  // Google can show the questions as cards: developers.google.com/search/docs/appearance/structured-data/education-qa
  const { bands, categories } = words(site), fits = (alignmentType, targetName) => ({ '@type': 'AlignmentObject', alignmentType, targetName });
  if (id === 'questions') return [{ '@type': 'Quiz', name: page.heading, url, description: page.description, inLanguage: site.html, publisher: maker, isAccessibleForFree: true, typicalAgeRange: '6-', about: { '@type': 'Thing', name: page.subject },
    educationalAlignment: [...Object.keys(PICKS[0]).map(c => fits('educationalSubject', categories[c])), ...BANDS.map(b => fits('educationalLevel', site.pages.teachers.ages.name(bands[b.id])))],
    hasPart: picked(site).flat().map(({ q, opts }) => ({ '@type': 'Question', eduQuestionType: 'Flashcard', text: q, acceptedAnswer: { '@type': 'Answer', text: opts[0] } })) }, trail];
  return [...(site.games[id] ? [game(id)] : [{ '@type': id === 'about' ? 'AboutPage' : 'WebPage', name: page.heading, url, description: page.description, inLanguage: site.html, publisher: maker,
    ...(id === 'teachers' && { audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' } }) }]), trail];
}

function head(site, id) {
  const page = site.pages[id], path = pathOf(site, id), url = SITE + path, home = id === 'home', own = GAMES.includes(id); // each game has a picture of its own for shared links
  const scripts = home ? [...(site.path ? [] : [CHOOSE_LANGUAGE]), recovery(site.trouble)] : [];
  // These pages may talk to no other site but our own database: the browser itself keeps the promise made on the privacy page.
  const policy = `default-src 'none'; script-src ${["'self'", ...scripts.map(sha)].join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'${DATABASE ? ` ${DATABASE.url}${home ? ` ${DATABASE.url.replace(/^http/, 'ws')}` : ''}` : ''}; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'`;
  const other = [...SITES.map(s => [s.html, SITE + pathOf(s, id)]), ['pt', SITE + pathOf(pt, id)], ['x-default', SITE + pathOf(en, id)]];
  return lines(
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${page.title}</title>`,
    `<meta name="description" content="${attr(page.description)}">`,
    scripts.map(s => `<script>${s}</script>`),
    `<link rel="canonical" href="${url}">`,
    other.map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`),
    '<meta name="robots" content="max-image-preview:large">',
    '<meta name="theme-color" content="#7cc4ea">',
    `<meta name="apple-mobile-web-app-title" content="${site.installed}">`,
    `<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}">`,
    `<meta property="og:title" content="${attr(page.title)}"><meta property="og:description" content="${attr(page.description)}">`,
    `<meta property="og:url" content="${url}"><meta property="og:locale" content="${site.locale}">${SITES.filter(s => s !== site).map(s => `<meta property="og:locale:alternate" content="${s.locale}">`).join('')}`,
    `<meta property="og:image" content="${SITE}art/share-${own ? `${id}-` : ''}${site.code}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${attr(own ? site.games[id].picture : site.pages.home.picture)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<link rel="manifest" href="${to(path, site.manifest)}">`,
    `<link rel="icon" href="${to(path, 'icons/icon-192.png')}" type="image/png">`,
    `<link rel="apple-touch-icon" href="${to(path, 'icons/apple-touch-icon.png')}">`,
    `<link rel="stylesheet" href="${to(path, 'css/site.css')}">`,
    // The look of the games is not needed to read the page. js/shell.js turns it on.
    home && ['game', ...GAMES.slice(1)].map(f => `<link rel="stylesheet" href="${to(path, `css/${f}.css`)}" media="print" data-games>`),
    `<script type="module" src="${to(path, home ? 'js/main.js' : 'js/visit.js')}" fetchpriority="low"></script>`,
    id === 'teachers' && `<script type="module" src="${to(path, 'js/assign.js')}"></script>`,
    id === 'about' && DATABASE && `<script type="module" src="${to(path, 'js/ideas.js')}"></script>`,
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': facts(site, id) })}</script>`,
  );
}

/* Pieces of page */

const arrow = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M7 3l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function top(site, id, path) {
  const other = SITES.find(s => s !== site);
  return `<header class="topbar"><a class="brand" href="${to(path, site.path)}"${id === 'home' ? ' aria-current="page"' : ''}><img src="${to(path, 'icons/icon-192.png')}" alt="" width="40" height="40">${site.name}</a>
  <a class="language" href="${to(path, pathOf(other, id))}" lang="${other.html}" hreflang="${other.html}">${other.label}</a></header>`;
}

function footer(site, id, path) {
  // The games are all on the home page, so here they are one link.
  const links = Object.keys(site.pages).filter(key => key !== 'home' && !GAMES.includes(key)).map(key =>
    `<li><a href="${to(path, pathOf(site, key))}"${key === id ? ' aria-current="page"' : ''} data-page="${key}">${site.pages[key].label}</a></li>`);
  return `<footer class="sea"><nav aria-label="${site.footer.label}"><ul><li><a href="${id === 'home' ? '' : to(path, site.path)}#games">${site.footer.games}</a></li>${links.join('')}<li><a href="${LINKS.code}">${site.footer.code}</a></li></ul></nav>
  <p>${site.footer.note}</p></footer>`;
}

const answer = (question, text) => `<details><summary>${question}${arrow}</summary><p>${text}</p></details>`;
// The box for ideas shows up when js/ideas.js is there to send them.
const ideas = ({ what, care, send, ...says }) => `
      <form class="ideas" hidden novalidate${Object.entries(says).map(([name, text]) => ` data-${name}="${attr(text)}"`).join('')}>
        <label for="idea">${what}</label><textarea id="idea" name="words" rows="4" aria-describedby="idea-care"></textarea><p id="idea-care">${care}</p>
        <button class="btn" name="send">${send}</button><p class="told" role="status"></p>
      </form>`;
const part = ([name, text, box]) => `<section${box ? ' id="ideas"' : ''}><h2>${name}</h2><p>${text}</p>${box && DATABASE ? ideas(box) : ''}</section>`;

// The name of the game is in every link for whoever hears the page instead of seeing it.
const unseen = name => `<span class="unseen"> ${name}</span>`;

const card = (site, id, path, [about, facts] = [site.games[id].about, site.games[id].facts]) => {
  const game = site.games[id];
  return `<article class="card" id="card-${id}"><div class="picture"><img src="${to(path, `art/${id}.svg`)}" alt="${attr(game.picture)}" width="860" height="480"${id === 'town' ? ' fetchpriority="high"' : ''}></div>
      <div class="words"><h3>${game.name}</h3><p>${about}</p><p class="state">${facts}</p>
      <div class="go"><a class="btn" href="${path === site.path ? '' : to(path, site.path)}#play-${id}"><span class="do">${site.games.play}</span>${unseen(game.name)}</a><a class="how" href="${to(path, pathOf(site, id))}">${site.games.how}${unseen(game.name)}</a></div></div></article>`;
};

function home(site, path) {
  const page = site.pages.home, questions = total(site);
  return `<main id="content">
  <div class="sky"><h1>${page.heading}</h1><p>${page.intro}</p>
    <div class="land"><div><img src="${to(path, 'art/home.svg')}" alt="${attr(page.picture)}" width="1400" height="300" fetchpriority="high"><div aria-hidden="true">${moving()}</div></div></div></div>

  <section class="meadow" id="games" aria-labelledby="games-title"><div class="wide">
    <h2 id="games-title">${site.games.title}</h2>
    <p id="trouble" role="status"></p><noscript><p class="notice">${site.noscript}</p></noscript>
    <div class="cards">
      ${GAMES.map(id => card(site, id, path)).join('\n      ')}
    </div>
${DATABASE ? `    <div class="you"><div><h3>${site.ranking.title}</h3><p id="you">${site.ranking.about}</p></div><button class="btn" id="ranking">${words(site).player.open}</button></div>\n` : ''}    <p class="secret"><span aria-hidden="true">?</span><b>${site.games.next.name}</b> ${site.games.next.about}</p>
  </div></section>

  <div class="beach"><div class="wide columns">
    <section aria-labelledby="calm-title"><h2 id="calm-title">${site.calm.title}</h2>
      <dl>${site.calm.facts(questions).map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>
      <button class="btn" id="install" hidden>${site.calm.install}</button></section>
    <section id="faq" aria-labelledby="faq-title"><h2 id="faq-title">${page.faq}</h2>
      ${page.questions.map(([q, a]) => answer(`<h3>${q}</h3>`, a)).join('\n      ')}</section>
  </div></div>
</main>`;
}

function reading(site, id, path) {
  const page = site.pages[id], game = site.games[id];
  return `<main id="content">
  <div class="sky short${game ? ` game ${id}` : ''}"><h1>${page.heading}</h1><p>${page.intro}</p>
${game ? `
    <a class="btn" href="${to(path, site.path)}#play-${id}">${site.games.play}</a>
    <img src="${to(path, `art/${id}.svg`)}" alt="${attr(game.picture)}" width="860" height="480" fetchpriority="high">` : ''}</div>
  <div class="beach"><div class="wide text">
    ${page.sections.map(part).join('\n    ')}
  </div></div>
</main>`;
}

function learn(site, path) {
  const page = site.pages.learn;
  return `<main id="content">
  <div class="sky short"><h1>${page.heading}</h1><p>${page.intro}</p></div>
  <section class="meadow" aria-labelledby="games-title"><div class="wide">
    <h2 id="games-title">${page.games.title}</h2>
    <div class="cards">
      ${GAMES.map(id => card(site, id, path, page.games[id])).join('\n      ')}
    </div>
  </div></section>
  <div class="beach"><div class="wide text">
    ${page.sections.map(part).join('\n    ')}
  </div></div>
</main>`;
}

// The questions of each level (site/questions.js), one subject after another so that they do not come in blocks.
export const picked = site => PICKS.map((subjects, i) => {
  const lists = Object.entries(subjects).map(([cat, places]) => places.map(n => linesOf(site.code, i + 1, cat)[n]));
  return Array.from({ length: Math.max(...lists.map(l => l.length)) }, (_, n) => lists.map(l => l[n])).flat().filter(Boolean);
});

function questions(site, path) {
  const page = site.pages.questions;
  let n = 0;
  return `<main id="content">
  <div class="sky short"><h1>${page.heading}</h1><p>${page.intro}</p>
    <nav class="jump" aria-label="${page.jump}">${page.groups.map((name, i) => `<a href="#level-${i + 1}">${name}</a>`).join('')}</nav></div>
  <div class="beach"><div class="wide">
    ${picked(site).map((list, i) => `<section class="level" id="level-${i + 1}"><h2>${page.groups[i]}</h2>
      <div class="quiz">${list.map(({ q, opts }) => answer(`<span>${++n}. ${q}</span>`, opts[0])).join('\n      ')}</div></section>`).join('\n    ')}
    ${part(page.more(total(site)))}
    <a class="btn" href="${to(path, site.path)}#games">${page.play}</a>
  </div></div>
</main>`;
}

// One question of each subject for each age: the second one picked for the page of questions, and a sum.
const SUMS = [['add', [7, 5]], ['area', [8, 6]], ['triangle', [50, 60]], ['travel', [96, 25]]];
const example = (site, i, cat) => cat === 'num' ? words(site).numbers[SUMS[i][0]](...SUMS[i][1]) : linesOf(site.code, i + 1, cat)[PICKS[i][cat][1]].q;

// Where a teacher chooses everything and gets a link to send. js/assign.js does the rest: here it is as it starts.
function homework(site, path) {
  const page = site.pages.teachers.homework, W = words(site), { always } = W.homework, years = site.pages.teachers.ages.name, usual = BANDS[1];
  const pick = (type, name, value, text, more = '', data = {}) => `<label><input type="${type}" name="${name}" value="${value}"${Object.entries(data).filter(([, v]) => v !== undefined).map(([key, v]) => v === true ? ` ${key}` : ` data-${key}="${attr(String(v))}"`).join('')}><span><b>${text}</b>${more && ` <small>${more}</small>`}</span></label>`;
  const task = game => { const [, what, after = page.notebook] = page.games[game]; return `${what} ${after}`; };
  const link = `${SITE}${site.path}?homework=${write({ game: HOMEWORK[0], band: usual.id, time: usual.seconds })}`;
  const seconds = n => page.words.seconds.replace('{n}', n);
  return `<section class="block" id="homework"><h2>${page.title}</h2><p>${page.about}</p>
      <form class="assign" data-home="${to(path, site.path)}"${Object.entries(page.words).map(([key, text]) => ` data-${key}="${attr(text)}"`).join('')}>
        <div class="choosing">
        <fieldset><legend>${page.game}</legend><div class="picks wide-picks">${HOMEWORK.map((game, i) => pick('radio', 'game', game, site.games[game].name, page.games[game][0], { checked: i ? undefined : true, task: task(game), always: always[game], slow: game === 'lighthouse' ? SLOW : undefined })).join('')}</div></fieldset>
        <fieldset class="subjects"><legend>${page.subjects}</legend><div class="picks">${CATEGORIES.map(cat => pick('checkbox', 'only', cat, W.categories[cat])).join('')}</div><p>${page.none}</p></fieldset>
        <p class="fixed" hidden></p>
        <fieldset><legend>${page.age}</legend><div class="picks">${BANDS.map(b => pick('radio', 'band', b.id, W.bands[b.id], '', { checked: b === usual ? true : undefined, usual: b.seconds, name: years(W.bands[b.id]) })).join('')}</div></fieldset>
        <fieldset><legend>${page.time}</legend><div class="picks">${TIMES.map(n => pick('radio', 'time', n, seconds(n), '', { checked: n === usual.seconds ? true : undefined })).join('')}</div><p class="usual">${page.words.usual.replace('{n}', usual.seconds)}</p></fieldset>
        </div>
        <div class="sending"><h3>${page.ready}</h3>
          <div class="ready"><p class="message">${page.words.title}: ${site.games[HOMEWORK[0]].name}
${page.words.all} · ${years(W.bands[usual.id])} · ${page.words.each.replace('{n}', usual.seconds)}
${task(HOMEWORK[0])}</p><a class="address" href="${link}">${link}</a></div>
          <button type="button" class="btn" data-act="share" hidden>${page.share}</button>
          <button type="button" class="btn" data-act="copy">${page.copy}</button>
          <p class="said" role="status"></p>
          <div class="scan"></div>
          <div class="also"><a class="btn attempt" href="${link}">${page.attempt}</a><button type="button" class="btn" data-act="link">${page.link}</button><button type="button" class="btn" data-act="print">${page.print}</button></div>
        </div>
      </form></section>`;
}

function teachers(site, path) {
  const page = site.pages.teachers, { plans, ages } = page, names = words(site).categories;
  const least = [1, 2].map(level => Math.min(...CATEGORIES.filter(c => c !== 'num').map(c => linesOf('en', level, c).length)));
  return `<main id="content">
  <div class="sky short"><h1>${page.heading}</h1><p>${page.intro}</p></div>
  <div class="meadow"><div class="wide">
    ${homework(site, path)}
    ${plans.map(([title, steps]) => `<section><h2>${title}</h2>
      <ol class="plan">${steps.map(([name, what]) => `<li><b>${name}</b> <span>${what}</span></li>`).join('')}</ol></section>`).join('\n    ')}
  </div></div>
  <div class="beach"><div class="wide">
    <section class="block"><h2>${ages.title}</h2><div class="ages">
      ${BANDS.map(({ id, seconds }, i) => `<section><h3>${ages.name(words(site).bands[id])}</h3><p>${ages.time(seconds)}</p>
        <dl>${CATEGORIES.map(cat => `<div><dt>${names[cat]}</dt><dd>${example(site, i, cat)}</dd></div>`).join('')}</dl></section>`).join('\n      ')}</div></section>
  </div><div class="wide text">
    ${page.sections(least.map(n => Math.floor((n - 1) / 10) * 10)).map(part).join('\n    ')}
  </div></div>
</main>`;
}

const BODIES = { home, learn, teachers, questions };

function page(site, id) {
  const path = pathOf(site, id);
  return `<!DOCTYPE html>
<!-- Written by "npm run release" from site/${site.code}.js. Do not edit by hand. -->
<html lang="${site.html}">
<head>
${head(site, id)}
</head>
<body data-page="${id}">
<div id="site">
<a class="skip" href="#content">${site.skip}</a>
${top(site, id, path)}
${linked(site, path, BODIES[id]?.(site, path) ?? reading(site, id, path))}
${footer(site, id, path)}
</div>
</body>
</html>
`;
}

// Any address that does not exist. It can be asked for from anywhere, so its links start at the top of the site.
function missing() {
  const base = new URL(SITE).pathname;
  return `<!DOCTYPE html>
<!-- Written by "npm run release" from tools/pages.js. Do not edit by hand. -->
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página não encontrada / Page not found</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${base}icons/icon-192.png" type="image/png">
<link rel="stylesheet" href="${base}css/site.css">
</head>
<body>
<main class="sky short lost"><h1>Esta página não existe</h1><p><a href="${base}pt/">Ir para os jogos</a></p>
<div lang="en"><h2>This page does not exist</h2><p><a href="${base}">Go to the games</a></p></div></main>
</body>
</html>
`;
}

// How many visits there are, only for whoever has the secret code (database/statistics.sql). Not linked from anywhere.
// It is not part of a release (sw.js), so it uses no script of the games: those could be from an older one.
function statistics() {
  return `<!DOCTYPE html>
<!-- Written by "npm run release" from tools/pages.js. Do not edit by hand. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'${DATABASE ? ` ${DATABASE.url}` : ''}; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Game With Knowledge</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#7cc4ea">
<link rel="icon" href="../icons/icon-192.png" type="image/png">
<link rel="stylesheet" href="../css/site.css">
<link rel="stylesheet" href="statistics.css">
<script type="module" src="statistics.js"></script>
</head>
<body${DATABASE ? ` data-url="${DATABASE.url}" data-key="${DATABASE.key}"` : ''}>
<div id="site"><noscript>JavaScript</noscript></div>
</body>
</html>
`;
}

/* All of it */

const IDS = Object.keys(en.pages);
export const PAGES = SITES.flatMap(site => IDS.map(id => ({ site, id, path: pathOf(site, id), file: `${pathOf(site, id)}index.html` })));

export function build() {
  return { ...Object.fromEntries(PAGES.map(({ site, id, file }) => [file, page(site, id)])), '404.html': missing(), 'CNAME': new URL(SITE).hostname, 'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`, 'statistics/index.html': statistics(), ...pictures() };
}

const read = file => existsSync(join(root, file)) ? readFileSync(join(root, file), 'utf8') : '';

// A page keeps its date until its words change.
export function sitemap(files, today = new Date().toISOString().slice(0, 10)) {
  const dates = Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(m => [m[1], m[2]]));
  const words = html => plain(html.slice(html.indexOf('<body'))).replace(/\s+/g, ' ');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.map(({ id, path, file }) => `<url><loc>${SITE}${path}</loc><lastmod>${words(files[file]) === words(read(file)) && dates[SITE + path] || today}</lastmod>${
    [...SITES.map(s => [s.html, s]), ['x-default', en]].map(([lang, s]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE}${pathOf(s, id)}"/>`).join('')}</url>`).join('\n')}
</urlset>
`;
}

export function writePages() {
  const files = build();
  files['sitemap.xml'] = sitemap(files);
  let changed = 0;
  for (const [file, text] of Object.entries(files)) {
    if (read(file) === text) continue;
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
    changed++;
  }
  return changed;
}
