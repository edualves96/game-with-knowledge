import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { BANDS, CATEGORIES, DATABASE } from '../js/config.js';
import { HOMEWORK, TIMES, read as read_ } from '../js/homework.js';
import { PAGES, SITE, SITES, build, pathOf, picked, sitemap } from '../tools/pages.js';

const root = new URL('../', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const files = build();
const pages = PAGES.map(p => ({ ...p, url: SITE + p.path, html: files[p.file] }));
const one = (html, pattern) => { const all = [...html.matchAll(pattern)].map(m => m[1]); assert.equal(all.length, 1, `${pattern}: ${all.length}`); return all[0]; };
const text = html => html.replace(/&quot;/g, '"').replace(/&amp;/g, '&');

test('the pages, the pictures and the sitemap are up to date', () => {
  for (const [file, wanted] of Object.entries(files)) assert.ok(existsSync(new URL(file, root)) && read(file) === wanted, `${file} is old. Run: npm run release`);
  assert.equal(read('sitemap.xml'), sitemap(files));
});

test('every page has its own title and description, of a length Google shows whole', () => {
  const seen = new Set();
  for (const { file, html } of pages) {
    const title = text(one(html, /<title>([^<]*)<\/title>/g)), description = text(one(html, /<meta name="description" content="([^"]*)"/g));
    assert.ok(title.length >= 20 && title.length <= 60, `${file}: title has ${title.length}`);
    assert.ok(description.length >= 120 && description.length <= 160, `${file}: description has ${description.length}`);
    for (const t of [title, description]) { assert.ok(!seen.has(t), t); seen.add(t); }
  }
});

test('headings go down one step at a time, from a single h1', () => {
  for (const { file, html } of pages) {
    const levels = [...html.matchAll(/<h([1-6])/g)].map(m => +m[1]);
    assert.equal(levels.filter(l => l === 1).length, 1, file);
    levels.reduce((before, now) => { assert.ok(now <= before + 1, `${file}: h${before} then h${now}`); return now; }, 0);
  }
});

test('each page and its translation point at each other', () => {
  const others = html => Object.fromEntries([...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1], m[2]]));
  for (const { site, id, url, html } of pages) {
    assert.equal(one(html, /rel="canonical" href="([^"]+)"/g), url);
    assert.equal(one(html, /<html lang="([^"]+)"/g), site.html);
    const links = others(html);
    assert.equal(links[site.html], url);
    assert.equal(links['x-default'], SITE + pathOf(SITES[0], id));
    for (const s of SITES) assert.deepEqual(others(pages.find(p => p.site === s && p.id === id).html), links);
  }
});

test('every link, picture and file of a page exists', () => {
  const ids = Object.fromEntries(pages.map(p => [p.url, new Set([...p.html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]))]));
  const added = new Set(['play-town', 'play-football', 'play-postcards', 'play-street', 'play-island', 'play-footprint', 'play-express', 'play-whales', 'play-lighthouse']); // js/main.js opens the games at these
  for (const { url, file, html } of pages) for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = new URL(href, url);
    if (!target.href.startsWith(SITE)) continue;
    const [path, hash] = target.href.slice(SITE.length).split('#');
    assert.ok(existsSync(new URL(path || 'index.html', root)), `${file}: ${href}`);
    if (hash) assert.ok(added.has(hash) || ids[SITE + path]?.has(hash), `${file}: ${href}`);
  }
});

test('whoever gets a link sees a picture, and each game has its own', () => {
  const seen = pages.map(({ file, html }) => {
    const [, address] = html.match(/property="og:image" content="([^"]+)"/), png = readFileSync(new URL(address.slice(SITE.length), root));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], `${file}: ${address}`); // as the page says
    assert.ok(png.length < 300_000 && /property="og:image:alt" content="[^"]{20,}"/.test(html), file); // some apps leave heavier ones out
    return address;
  });
  assert.equal(new Set(seen).size, SITES.length * 10); // nine games, and one for all the other pages
});

test('every picture has a description and a size, and every id is used once', () => {
  for (const { file, html } of pages) {
    for (const [img] of html.matchAll(/<img [^>]*>/g)) assert.ok(/ alt="/.test(img) && / width="\d+"/.test(img) && / height="\d+"/.test(img), `${file}: ${img}`);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, file);
  }
});

test('what search engines read about the games is valid', () => {
  for (const { file, url, html } of pages) {
    const data = JSON.parse(one(html, /<script type="application\/ld\+json">([^]*?)<\/script>/g));
    assert.equal(data['@context'], 'https://schema.org');
    assert.ok(data['@graph'].some(x => x.url === url || x.itemListElement?.at(-1).item === url), file);
    for (const x of data['@graph']) if (x.offers) assert.equal(x.offers.price, 0);
  }
});

test('the pages only trust their own scripts', () => {
  for (const { file, html } of pages) {
    const policy = one(html, /http-equiv="Content-Security-Policy" content="([^"]+)"/g);
    const others = policy.split(/[\s;]+/).filter(word => /^\w+:/.test(word)), line = DATABASE?.url.replace(/^http/, 'ws');
    assert.ok(others.every(word => word === DATABASE?.url || word === line), file); // nothing from, or to, any other site but our own database
    for (const [, script] of html.matchAll(/<script>([^]*?)<\/script>/g)) {
      assert.ok(policy.includes(createHash('sha256').update(script).digest('base64')), `${file} would block one of its scripts`);
    }
  }
});

test('the sitemap lists every page once and nothing else', () => {
  const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(listed.toSorted(), pages.map(p => p.url).toSorted());
});

test('the statistics page stays out of search engines and of every other page', () => {
  const html = files['statistics/index.html'];
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.ok(!read('sitemap.xml').includes('statistics'));
  for (const p of pages) assert.ok(!/href="[^"]*statistics/.test(p.html), p.file);
  const script = read('statistics/statistics.js'), owner = /const OWNER = '([\w-]+)'/;
  assert.ok(!/\bimport\b/.test(script)); // it would mix with the games of an older release
  assert.equal(script.match(owner)[1], read('js/visit.js').match(owner)[1]);
});

test('the page of questions has 100 different ones that make sense without the four answers', () => {
  for (const site of SITES) {
    const all = picked(site).flat();
    assert.equal(all.length, 100);
    assert.equal(new Set(all.map(x => x.q)).size, 100);
    for (const { q, opts } of all) assert.ok(opts.length === 4 && !/of these|dest[ea]s|dess[ea]s/i.test(q), q);
    const html = files[`${pathOf(site, 'questions')}index.html`];
    const quiz = JSON.parse(html.match(/ld\+json">([^<]+)</)[1])['@graph'].find(x => x['@type'] === 'Quiz');
    assert.deepEqual(quiz.hasPart.map(x => [x.text, x.acceptedAnswer.text]), all.map(x => [x.q, x.opts[0]]), 'what Google reads is what people see');
    const fits = type => quiz.educationalAlignment.filter(x => x['@type'] === 'AlignmentObject' && x.alignmentType === type).map(x => x.targetName);
    assert.deepEqual([fits('educationalSubject').length, fits('educationalLevel').length, quiz.educationalAlignment.length], [6, 4, 10]);
    assert.ok(quiz.educationalAlignment.every(x => typeof x.targetName === 'string' && x.targetName), 'each one has a name');
    for (const { q, opts } of all) assert.ok(html.includes(`. ${q}</span>`) && html.includes(`<p>${opts[0]}</p>`), q);
  }
});

test('the page for teachers offers every game, subject, age and time, and starts with a link that works', () => {
  for (const { html, path } of pages.filter(p => p.id === 'teachers')) {
    const values = name => [...html.matchAll(new RegExp(`name="${name}" value="([^"]+)"`, 'g'))].map(m => m[1]);
    assert.deepEqual([...values('game')].sort(), [...HOMEWORK].sort());
    assert.deepEqual(values('game').sort(), Object.keys(SITES[0].games).filter(id => id !== 'next' && SITES[0].games[id].name).sort(), 'a new game needs a place in js/homework.js');
    assert.deepEqual(values('only'), CATEGORIES);
    assert.deepEqual(values('time').map(Number), TIMES);
    for (const { id, seconds } of BANDS) assert.ok(TIMES.includes(seconds) && html.includes(`value="${id}"`) && html.includes(`data-usual="${seconds}"`), id);
    assert.equal(html.split(' checked').length, 4, 'one game, one age and one time');
    const link = one(html, /<a class="address" href="([^"]+)"/g);
    assert.ok(read_(link), link);
    assert.ok(html.includes(`src="${path.startsWith('pt/') ? '../../' : '../'}js/assign.js"`), path);
  }
});

test('no page shows the marks of an unfinished link', () => {
  for (const { file, html } of pages) assert.ok(!/\|\w+(#\w+)?\]/.test(html), file);
});

test('the database and the statistics page know every page and every game', () => {
  const sql = read('database/statistics-and-reports.sql'), list = sql.match(/page not in \(([^)]+)\)/)[1], games = Object.keys(SITES[0].games).filter(id => SITES[0].games[id].picture);
  for (const id of games) assert.ok(sql.match(/game in \(([^)]+)\)/)[1].includes(`'${id}'`), `${id} would not count: add it to database/statistics-and-reports.sql and run that file again`);
  const labels = [...read('statistics/statistics.js').matchAll(/^ {6}(page|game): \{(.*)\}/gm)];
  assert.equal(labels.length, 4);
  for (const [, what, line] of labels) for (const id of what === 'game' ? games : pages.map(p => p.id)) assert.ok(line.includes(` ${id}: '`), `${what} ${id}`);
  for (const { id } of pages) assert.ok(list.includes(`'${id}'`), `${id} would count as "other": add it to database/statistics-and-reports.sql and run that file again`);
});

test('the installed app has the same short name everywhere', () => {
  for (const site of SITES) {
    const app = JSON.parse(read(site.manifest));
    assert.equal(app.short_name, site.installed);
    assert.ok(app.short_name.length <= 12 && app.name.startsWith(app.short_name), app.name); // phones cut longer ones under the icon
    assert.ok(!/[\\/:*?"<>|]/.test(app.name), `Windows does not take this name for a shortcut: ${app.name}`);
  }
  for (const page of pages) assert.equal(one(page.html, /<meta name="apple-mobile-web-app-title" content="([^"]*)">/g), 'GOK', page.file);
});

test('the texts of both languages have the same shape', () => {
  const shape = x => x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x;
  const [a, b] = SITES;
  assert.deepEqual(shape(a), shape(b));
  assert.equal(a.calm.facts('1').length, b.calm.facts('1').length);
});

test('no game changes the look of another: their style sheets are all on at the same time', () => {
  const shared = ['answer', 'btn', 'foot', 'item', 'need', 'play-panel', 'side', 'still']; // meant for more than one, or with nothing to clash
  const sheets = {};
  for (const file of new Set([...files['index.html'].matchAll(/href="(css\/[\w-]+\.css)"/g)].map(m => m[1]))) {
    const css = read(file).replace(/\/\*[^]*?\*\//g, '');
    for (const [, name] of css.matchAll(/(?:^|[{},])\s*\.([a-zA-Z][\w-]*)(?=[^{}]*\{)/g)) (sheets[name] ??= new Set()).add(file);
    for (const [, name] of css.matchAll(/@keyframes\s+([\w-]+)/g)) (sheets[`(moving) ${name}`] ??= []).push(file);
  }
  assert.ok(Object.keys(sheets).length > 100);
  assert.deepEqual(Object.entries(sheets).filter(([name, where]) => (where.size ?? where.length) > 1 && !shared.includes(name)).map(([name, where]) => `.${name}: ${[...where].join(', ')}`), []);
});

test('every page says which one it is to whoever counts the visits, and the footer stays short', () => {
  const [, list] = read('database/statistics-and-reports.sql').match(/if page not in \(([^)]+)\)/), known = [...list.matchAll(/'(\w+)'/g)].map(m => m[1]);
  assert.ok(read('js/visit.js').includes('page: document.body.dataset.page,'));
  for (const { file, html } of pages) {
    const id = html.match(/<body data-page="(\w+)">/)?.[1], footer = html.slice(html.indexOf('<footer')), links = [...footer.matchAll(/<a href="([^"]*)"/g)].map(m => m[1]);
    assert.ok(known.includes(id), `${file}: ${id}`);
    assert.ok(links.length <= 8 && links[0].endsWith('#games'), `${file}: ${links.length} links`);
  }
  assert.equal(new Set(pages.map(({ html }) => html.match(/<body data-page="(\w+)">/)[1])).size, known.length);
});

test('the page of educational games says what each game teaches, in words of its own', () => {
  const words = html => html.slice(html.indexOf('<main'), html.indexOf('<footer')).replace(/<(script|svg|style)[\s\S]*?<\/\1>|<[^>]+>/g, ' ').toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean);
  const runs = w => new Set(w.slice(0, -5).map((_, i) => w.slice(i, i + 6).join(' ')));
  for (const site of SITES) {
    const html = id => files[`${pathOf(site, id)}index.html`], mine = runs(words(html('learn'))), home = runs(words(html('home')));
    const same = [...mine].filter(x => home.has(x)).length / mine.size;
    assert.ok(same < .1, `${site.code}: ${Math.round(same * 100)}% is also on the home page`);
    for (const id of Object.keys(site.games).filter(id => site.games[id].facts)) assert.equal(site.pages.learn.games[id].filter(x => html('learn').includes(`>${x}</p>`)).length, 2, `${site.code} ${id}`);
  }
});
