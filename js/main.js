import './shell.js';
import { AGES, BANDS, BUILDINGS, CATEGORIES, DATABASE, ENEMIES, FINAL_BUILDING, POINTS, RULES } from './config.js';
import * as E from './engine.js';
import { emptyPlot, grove } from './art.js';
import { building } from './buildings.js';
import { Clock, begin, chooseTime, clockRow, left, moreTime, seconds } from './clock.js';
import { Scene, time } from './scene.js';
import { LANGUAGES, T } from './i18n.js';
import { exists, wording } from './questions/index.js';
import { fromAddress, inAddress, someOnly, subjects, tapSubject } from './subjects.js';
import { ANY_SUBJECT, broken, homework } from './homework.js';
import { codeFromTown, townFromCode } from './backup.js';
import { createFootball } from './football/game.js';
import { TRAIL, loadTrail } from './postcards/save.js';
import { STREET, loadStreet } from './street/save.js';
import { ISLAND, loadIsland } from './island/save.js';
import { FOOTPRINT, loadFootprint } from './footprint/save.js';
import { EXPRESS, loadExpress } from './express/save.js';
import { WHALES, loadWhales } from './whales/save.js';
import { LIGHTHOUSE, SLOW, loadLighthouse, today } from './lighthouse/save.js';
import { CAREER, TOWN as SAVE, arrive, keep } from './arrive.js';
import { PLAYER, comeBack, leave, newcomer, player, ranking, rightAnswer, send } from './player.js';
import * as report from './report.js';
import { pageOf, send as share, shareButton } from './share.js';
import { $, answerList, closeButton, esc, icon, lookButton, num, opening, plus, toast } from './ui.js';

const arrival = arrive(); // before anything reads the saves
fromAddress(location.href);
const counter = import('./visit.js').catch(() => null); // some ad blockers stop it, and the games must work anyway
const sheet = $('#sheet');
const clock = new Clock();
const scene = new Scene($('#town'), id => game === 'town' && openBuilding(id));
const football = createFootball({ which: () => ({ met: met('football'), only: subjects() }), openMenu: () => showGameMenu(), invited: () => invited('football') });
let postcards = null, street = null, island = null, footprint = null, express = null, whales = null, lighthouse = null; // loaded when they are first opened, so that the home page stays light
const openPostcards = async () => {
  const { createPostcards } = await import('./postcards/game.js');
  return postcards ??= createPostcards({ openMenu: () => showGameMenu(), invited: () => invited('postcards') });
};
const openStreet = async () => {
  const { createStreet } = await import('./street/game.js');
  return street ??= createStreet({ openMenu: () => showGameMenu(), invited: () => invited('street') });
};
const openIsland = async () => {
  const { createIsland } = await import('./island/game.js');
  return island ??= createIsland({ which: () => ({ met: met('island'), only: subjects() }), openMenu: () => showGameMenu(), invited: () => invited('island') });
};
const openFootprint = async () => {
  const { createFootprint } = await import('./footprint/game.js');
  return footprint ??= createFootprint({ openMenu: () => showGameMenu(), invited: () => invited('footprint') });
};
const openExpress = async () => {
  const { createExpress } = await import('./express/game.js');
  return express ??= createExpress({ openMenu: () => showGameMenu(), invited: () => invited('express') });
};
const openWhales = async () => {
  const { createWhales } = await import('./whales/game.js');
  return whales ??= createWhales({ openMenu: () => showGameMenu(), invited: () => invited('whales') });
};
const openLighthouse = async () => {
  const { createLighthouse } = await import('./lighthouse/game.js');
  return lighthouse ??= createLighthouse({ openMenu: () => showGameMenu(), homework: !!homework });
};
// The questions already seen in the other games that use the same ones.
const met = game => Object.entries({ town: state, football: football.career, island: GAMES.island.saved() }).flatMap(([name, saved]) => name === game ? [] : saved?.seen ?? []);

// An invitation to play with friends, such as #join-island-482915, or only #join-482915 for the street. The number is handed to the game,
// and the address becomes the one of the game.
let invitation = null; // { name, code }
function invited(name) {
  if (invitation?.name !== name) return null;
  const { code } = invitation;
  invitation = null;
  return code;
}
function readInvitation() {
  const [, name = 'street', code] = location.hash.match(/^#join-(?:([a-z]+)-)?(\d{6})$/) ?? [];
  if (!code || !GAMES[name]?.W.friends) return;
  invitation = { name, code: +code };
  history.replaceState(history.state, '', `#play-${name}`);
}
// The games in their own folders. W: their texts. anySubject: whether the subjects chosen in the menu matter.
const GAMES = {
  football: { W: T.football, anySubject: true, saved: () => football.career, get: async () => { await football.ready(); return football; } },
  postcards: { W: T.postcards, anySubject: false, saved: () => postcards ? postcards.game : loadTrail(), get: openPostcards },
  street: { W: T.street, anySubject: false, saved: () => street ? street.game : loadStreet(), get: openStreet },
  island: { W: T.island, anySubject: true, saved: () => island ? island.game : loadIsland(), get: openIsland },
  footprint: { W: T.footprint, anySubject: false, saved: () => footprint ? footprint.game : loadFootprint(), get: openFootprint },
  express: { W: T.express, anySubject: false, saved: () => express ? express.game : loadExpress(), get: openExpress },
  whales: { W: T.whales, anySubject: false, saved: () => whales ? whales.game : loadWhales(), get: openWhales },
  lighthouse: { W: T.lighthouse, anySubject: false, slow: SLOW, saved: () => lighthouse ? lighthouse.game : loadLighthouse(), get: openLighthouse },
};

let state = null;         // the town
let game = null;          // the one being played, 'town' or one of GAMES. null on the home page and in the panels opened from it
let view = null;          // what the panel shows: { id, mode, action, question, choice, result }
let installPrompt = null;
let earned = {};          // produced since the last "+n" floated up, per building

/* Saving */

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE));
    if (saved?.v !== 1) return null;
    for (const key in saved.pending) if (!exists(saved.pending[key])) delete saved.pending[key];
    return E.upgrade(saved);
  } catch { return null; }
}
function save() {
  if (state) try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch { /* private mode: play on, unsaved */ }
}

/* Words */

const short = n => n < 10_000 ? num(n) : n < 1e6 ? `${(Math.floor(n / 100) / 10).toLocaleString(T.locale)}k` : `${(Math.floor(n / 1e5) / 10).toLocaleString(T.locale)}M`;
const span = ms => {
  const s = Math.round(Math.abs(ms) / 1000), m = Math.floor(s / 60), rest = s % 60;
  return [m && `${m} min`, rest && `${rest} s`].filter(Boolean).join(' ') || '0 s';
};
const wait = minutes => {
  if (!Number.isFinite(minutes)) return null;
  if (minutes < 1) return T.underMinute;
  if (minutes < 90) return T.aboutMinutes(Math.ceil(minutes));
  return T.aboutHours(Math.round(minutes / 60));
};
const makes = (id, lvl) => id === 'barracks'
  ? `<span>${icon('soldier')}${T.soldiers.room(E.room(state, lvl))}</span>`
  : Object.entries(E.production(id, lvl)).map(([r, n]) => `<span>${icon(r)}${T.aMinute(T.amount(r, n))}</span>`).join('');
const list = amounts => Object.entries(amounts).map(([r, n]) => T.amount(r, num(n)));
const haul = loot => `<div class="make">${Object.entries(loot).map(([r, n]) => `<span>${icon(r)}${T.amount(r, num(n))}</span>`).join('')}</div>`;

/* Always-visible parts */

// Everything that is not redrawn as you play.
function drawWords() {
  $('#menu').setAttribute('aria-label', T.menu);
  $('#town').setAttribute('aria-label', T.town);
  $('#stock').setAttribute('aria-label', T.stock);
  $('#stock').innerHTML = E.RES.map(r => `<li title="${T.resources[r]}">${icon(r)}<span class="unseen">${T.resources[r]} </span><b data-res="${r}"></b><small data-rate="${r}"></small></li>`).join('');
}

function setText(el, text) { if (el.textContent !== text) el.textContent = text; }

function drawHud() {
  const rate = E.rates(state);
  setText($('#age'), T.ages[state.age]);
  for (const r of E.RES) {
    setText($(`[data-res="${r}"]`), short(state.res[r]));
    setText($(`[data-rate="${r}"]`), rate[r] ? `+${num(rate[r])}/min` : T.noneYet);
  }
  const goal = E.nextGoal(state), { id } = goal, [type, enemy] = goal.type.split(':');
  setText($('#goal'), {
    build: () => T.goal.build(id),
    age: () => T.goal.age(state.age + 1),
    speed: () => state.b[id].work.kind === 'age' ? T.goal.speedAge(state.age + 1) : T.goal.speed(id),
    evolve: () => T.goal.evolve(id),
    save: () => T.goal.save(id === 'hall' ? T.ages[state.age + 1] : T.name(id), wait(E.minutesUntil(state, goal.cost))),
    train: () => T.goal.train,
    hunt: () => T.goal.hunt,
    raid: () => state.raid ? T.goal.battle : T.goal.raid(enemy),
    done: () => T.goal.done,
  }[type]());
  $('#goal').onclick = () => openBuilding(id);
}

const SKY = ['#27364f', '#86aed0', '#4fa8de', '#5d5aa3'];
function drawTown(town) {
  (game ? document.body : $('#card-town .picture')).dataset.age = town.age;
  if (game) $('meta[name="theme-color"]').content = SKY[town.age];
  scene.draw(town, Date.now());
}
function drawAll() {
  drawTown(state);
  drawHud();
}

function announce(finished) {
  if (!finished.length) return;
  save();
  const newAge = finished.some(f => f.kind === 'age');
  if (newAge && document.startViewTransition && !document.hidden) document.startViewTransition(drawAll);
  else drawAll();
  for (const f of finished) {
    toast(f.loot ? T.toastBack(list(f.loot)) : f.kind === 'age' ? T.toastAge(f.age) : T.toastDone(f.id));
    scene.celebrate(f.id);
  }
  if (finished.some(f => f.id === FINAL_BUILDING)) showComplete();
}

/* The panel */

function show(html) {
  clock.stop();
  sheet.innerHTML = `<div class="body">${html}</div>`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}

function openBuilding(id) {
  view = { id, mode: 'info' };
  drawPanel();
}

const portrait = art => `<svg class="portrait" viewBox="0 0 140 128" aria-hidden="true"><g transform="translate(70 108)">${art}</g></svg>`;

function heading(id, under) {
  const { lvl, work } = state.b[id], locked = BUILDINGS[id].age > state.age;
  const art = locked ? grove() : lvl || work ? building(id, Math.max(1, lvl), state.age) : emptyPlot();
  return `<div class="top">${portrait(art)}
    <div><h2 id="sheet-title">${T.name(id)}</h2>${under}</div>${closeButton()}</div>`;
}

const needs = cost => `<ul class="need">${Object.entries(cost).map(([r, n]) => `<li><span>${icon(r)}${T.amount(r, num(n))}</span>
  <span class="${state.res[r] >= n ? 'ok' : 'short'}" data-have="${r}" data-need="${n}">${state.res[r] >= n ? T.enough : T.have(num(state.res[r]))}</span></li>`).join('')}</ul>`;

function waitLine(cost) {
  if (E.canAfford(state, cost)) return '';
  const eta = wait(E.minutesUntil(state, cost));
  return `<p class="soft">${eta ? T.enoughIn(eta) : T.notProduced}</p>`;
}

function infoPanel(id) {
  const { lvl, work } = state.b[id], info = BUILDINGS[id];

  if (info.age > state.age) {
    return heading(id, `<p class="soft">${T.blurb(id)}</p>`) + `<p>${T.locked(info.age)}</p>`;
  }

  const working = work ? `<div class="group">
      ${work.kind === 'age' ? `<h3>${T.advancing(state.age + 1)}</h3>` : ''}
      ${work.loot ? `<h3>${T.soldiers.away[work.kind]}</h3><p>${T.soldiers.bringing}</p>${haul(work.loot)}` : ''}
      <div class="clockface" data-clock>${time(work.endsAt - Date.now())}</div><div class="meter"><i style="width:${E.progress(work, Date.now()) * 100}%"></i></div>
      <button class="btn" data-ask="speed">${T.answerToSpeed}</button>
      <p class="stakes">${stakes(id, 'speed')}</p></div>` : '';

  if (work?.kind === 'build') return heading(id, `<p class="soft">${T.underConstruction}</p>`) + working;

  if (lvl === 0) {
    return heading(id, `<p class="soft">${T.blurb(id)}</p>`)
      + `<div class="make">${makes(id, 1)}</div>${needs(info.cost)}
        <button class="btn" data-ask="build" ${E.allowed(state, id, 'build') ? '' : 'disabled'}>${T.build}</button>${waitLine(info.cost)}
        <p class="stakes">${T.buildNote}</p>`;
  }

  const top = heading(id, `<p class="soft">${T.level(lvl)}. ${T.blurb(id)}</p>`) + `<div class="make">${makes(id, lvl)}</div>`;
  const evolve = E.allowed(state, id, 'evolve')
    ? `<div class="group"><h3>${id === 'barracks' ? T.soldiers.nextLevel(lvl + 1) : T.levelMakes(lvl + 1)}</h3><div class="make">${makes(id, lvl + 1)}</div>
        <button class="btn ${id === 'hall' ? 'quiet' : ''}" data-ask="evolve">${T.evolve}</button>
        <p class="stakes">${stakes(id, 'evolve')}</p></div>`
    : `<p class="soft">${state.age < AGES.length - 1 ? T.levelLimit(lvl, state.age) : T.best}</p>`;

  let advance = '';
  if (id === 'hall' && !work && AGES[state.age].advance) {
    const missing = E.missingForAge(state), cost = AGES[state.age].advance;
    advance = `<div class="group"><h3>${T.advanceTo(state.age + 1)}</h3>${needs(cost)}
      ${missing.length ? `<p>${T.finishFirst(missing)}</p>` : waitLine(cost)}
      <button class="btn" data-ask="age" ${E.allowed(state, id, 'age') ? '' : 'disabled'}>${T.advance}</button></div>`;
  }
  return top + working + (id === 'barracks' ? orders() : '') + advance + evolve;
}

// What the soldiers can do. Nothing while they are away, and first things first during a battle.
function orders() {
  const W = T.soldiers, count = state.soldiers, can = action => E.allowed(state, 'barracks', action) ? '' : 'disabled';
  if (state.b.barracks.work) return '';
  if (state.raid) {
    const { enemy, round } = state.raid;
    return `<div class="group"><h3>${W.enemies[enemy]}</h3><p>${W.round(round + 1, RULES.raidRounds)}</p>
      <button class="btn" data-ask="raid:${enemy}">${W.fightOn}</button><p class="stakes">${stakes('barracks', 'raid')}</p></div>`;
  }
  const full = count >= E.room(state);
  const enemies = Object.keys(ENEMIES).filter(e => ENEMIES[e].age <= state.age).reverse();
  return `<div class="group"><h3>${W.count(count, E.room(state))}</h3>
      ${full ? `<p class="soft">${W.full}</p>` : `${needs(RULES.recruitCost)}<button class="btn" data-ask="train" ${can('train')}>${W.train(RULES.recruits)}</button>${waitLine(RULES.recruitCost)}`}</div>
    <div class="group"><h3>${W.hunt}</h3>${count ? haul(E.huntLoot(state)) : `<p class="soft">${W.needSome}</p>`}
      <button class="btn" data-ask="hunt" ${can('hunt')}>${W.goHunt}</button></div>
    ${enemies.length ? '' : `<p class="soft">${W.enemiesLater(ENEMIES.bandits.age)}</p>`}
    ${enemies.map(e => `<div class="group"><h3>${W.enemies[e]}</h3>${count >= ENEMIES[e].soldiers ? haul(E.raidLoot(state, e)) : `<p class="soft">${W.needMore(ENEMIES[e].soldiers)}</p>`}
      <button class="btn" data-ask="raid:${e}" ${can(`raid:${e}`)}>${W.attack}</button></div>`).join('')}`;
}

function stakes(id, action) {
  if (action === 'speed') return T.stakes.speed(span(RULES.speedUpRight * E.FULL_TIME), span(RULES.slowDownWrong * E.FULL_TIME));
  if (action.startsWith('raid')) return T.stakes.raid(RULES.raidRounds);
  if (action === 'train') return T.stakes.train(RULES.recruits);
  if (action === 'evolve' && id === 'barracks') return T.stakes.evolveBarracks;
  if (action === 'evolve') return T.stakes.evolve(RULES.evolveWrongLoss * 100, Object.keys(BUILDINGS[id].makes));
  return T.stakes[action];
}

function verdict({ id, action, result }) {
  const { work, lvl } = state.b[id], V = T.verdict;
  if (result.stale) return ['even', V.stale];
  if (action === 'speed') {
    if (!result.right) return ['bad', V.slower(span(result.shift))];
    return ['good', work ? V.faster(span(result.shift), time(work.endsAt - Date.now())) : result.finished.some(f => f.id === id && f.loot) ? V.back : V.finished];
  }
  if (action.startsWith('raid')) {
    const round = V.round(result.right, result.round, RULES.raidRounds);
    if (!result.over) return [result.right ? 'good' : 'bad', round];
    return [result.won ? 'good' : 'bad', `${round} ${result.won ? V.raidWon(result.won, RULES.raidRounds, span(E.FULL_TIME), list(work.loot)) : V.raidLost}`];
  }
  if (action === 'train' && result.right) return ['good', V.trained(state.soldiers)];
  if (action === 'hunt') return result.right ? ['good', V.hunting(span(E.FULL_TIME), list(work.loot))] : ['bad', V.noHunt];
  if (action === 'evolve') {
    if (result.right) return ['good', V.evolved(id, lvl)];
    return ['bad', id === 'barracks' ? V.free : V.lost(list(result.lost))];
  }
  if (!result.right) return ['bad', V.free];
  return ['good', action === 'age' ? V.ageStarted(state.age + 1, span(E.FULL_TIME)) : V.started(span(E.FULL_TIME))];
}

// What to offer after an answer: the natural next question for this building.
function followUp({ id, action, result }) {
  if (state.b[id].work) return ['speed', action === 'speed' ? T.another : T.speedUp];
  if (action === 'speed' || result.over) return null;
  if (!E.allowed(state, id, action)) return null;
  if (action.startsWith('raid')) return [action, T.soldiers.nextRound];
  return [action, !result.right ? T.tryAnother : action === 'train' ? T.soldiers.trainMore : T.evolveAgain];
}

const better = ({ action, result }) => action === 'evolve' && !!result?.right;

function questionPanel() {
  const { id, question, choice, result } = view;
  const fight = view.action.startsWith('raid') && T.soldiers.round(result?.round ?? (state.raid?.round ?? 0) + 1, RULES.raidRounds);
  let foot = `<p class="stakes">${stakes(id, view.action)}</p>`;
  if (result) {
    const [tone, text] = verdict(view), next = followUp(view);
    const said = `<p class="verdict ${tone}" role="status">${opening(choice, result)}${text}${plus(result)}</p>`;
    // A higher level: the building as it is now, with what is new in it.
    foot = `${better(view) ? `<div class="grown">${portrait(building(id, state.b[id].lvl, state.age))}${said}</div>` : said}<div class="row"><button class="btn quiet" data-do="close">${T.back}</button>${next ? `<button class="btn" data-ask="${next[0]}">${next[1]}</button>` : ''}</div>`;
  }
  return `<div class="top plain"><span class="subject" data-cat="${question.cat}">${T.categories[question.cat]} <span class="soft">${fight || T.name(id)}</span></span>${closeButton()}</div>
    ${result ? '' : clockRow()}<h2 id="sheet-title">${esc(wording(question, T).q)}</h2>${answerList(question, choice, result)}${foot}`;
}

function drawPanel() {
  show(view.mode === 'question' ? questionPanel() : infoPanel(view.id));
}

function askFor(action) {
  announce(E.settle(state, Date.now()));
  if (view.mode === 'complete') return; // the city was completed just now
  const question = E.ask(state, view.id, action, Math.random, { met: met('town'), only: subjects() });
  if (question) {
    view = { id: view.id, mode: 'question', action, question };
    begin(question, Date.now());
    save();
  } else {
    view = { id: view.id, mode: 'info' };
  }
  drawPanel();
  if (!question) return;
  sheet.querySelector('.answer').focus({ focusVisible: false });
  clock.run(sheet, question, state.band, () => choose(null));
}

// choice: null when the time ran out.
function choose(choice) {
  if (left(view.question, state.band, Date.now()) <= 0) choice = null;
  view.choice = choice;
  view.result = E.answer(state, view.id, view.action, choice, Date.now());
  save();
  if (view.result.right) rightAnswer();
  drawAll();
  drawPanel();
  sheet.querySelector('.row .btn:last-child').focus({ focusVisible: false });
  announce(view.result.finished);
}

/* The home page, start, menu, finale */

// The same game in another language: its page, which opens straight into the game being played.
const site = new URL('../', import.meta.url);
const languageLinks = () => Object.values(LANGUAGES).map(l =>
  `<a class="btn" lang="${l.html}" hreflang="${l.html}" href="${new URL(l.path, site)}${homework ? location.search : ''}${location.hash}" aria-current="${l === T}">${l.label}</a>`).join('');

// The page is written by tools/pages.js. Here it learns what you have been playing.
const page = { title: document.title, sky: $('meta[name="theme-color"]').content, at: 0, left: false };
const picture = document.createElement('div');
picture.className = 'yours';
picture.inert = true;

function drawHome() {
  const card = (name, saved, line) => {
    const text = $(`#card-${name} .state`);
    text.dataset.facts ??= text.innerHTML;
    text.innerHTML = saved ? line() : text.dataset.facts;
    $(`#card-${name} .do`).textContent = saved ? T.home.resume : T.home.play;
  };
  picture.remove();
  let town;
  if (state) {
    town = structuredClone(state); // what finished is announced when you go back in
    E.settle(town, Date.now());
    picture.append($('#town'));
    $('#card-town .picture').prepend(picture);
    drawTown(town);
  }
  card('town', state, () => T.home.town(town.age));
  card('football', football.career, () => T.football.waiting(football.clubName()));
  const trail = GAMES.postcards.saved();
  card('postcards', trail, () => T.postcards.waiting(trail.cards.length));
  const shops = GAMES.street.saved();
  card('street', shops, () => T.street.waiting(shops.before + shops.owners.filter(o => o === 0).length));
  const isle = GAMES.island.saved();
  card('island', isle, () => T.island.waiting(isle.before + isle.lands.filter(l => l.house).length));
  const tracks = GAMES.footprint.saved();
  card('footprint', tracks, () => T.footprint.waiting(tracks.found.length));
  const line = GAMES.express.saved();
  card('express', line, () => T.express.waiting(line.found.length));
  const sums = GAMES.whales.saved();
  card('whales', sums, () => T.whales.waiting(sums.known.length));
  const lamps = GAMES.lighthouse.saved();
  card('lighthouse', lamps, () => T.lighthouse.waiting(lamps.found[T.code]?.length ?? 0, lamps.done[T.code] !== today()));
  drawYou();
}
function drawYou() {
  if (player() && $('#you')) $('#you').innerHTML = you();
}
const you = () => T.player.you(esc(player().name), num(player().points));

// Back on the page, the keyboard goes on from the game just left.
const focusCard = name => $(`#card-${name} .btn`).focus({ preventScroll: true });

function goHome() {
  const from = game;
  clock.stop();
  if (sheet.open) sheet.close();
  game = view = null;
  football.leave();
  postcards?.leave();
  street?.leave();
  island?.leave();
  footprint?.leave();
  express?.leave();
  whales?.leave();
  lighthouse?.leave();
  delete document.body.dataset.game;
  document.title = page.title;
  $('meta[name="theme-color"]').content = page.sky;
  drawHome();
  scrollTo(0, page.at);
  if (from) focusCard(from);
  useNewRelease();
}

// Swaps the page for a game.
function enter(name, title, begin) {
  if (!game) page.at = scrollY;
  game = name;
  counter.then(visit => visit?.gameOpened(name));
  sheet.close();
  const swap = () => {
    document.body.dataset.game = name;
    document.title = `${title} | ${T.app}`;
    scrollTo(0, 0);
    begin();
    const given = newcomer();
    if (given) toast(T.player.hello(given));
    if (!homework && someOnly() && (GAMES[name]?.anySubject ?? true) && !(name === 'football' && football.career.match)) toast(T.subjects.only(subjects().map(cat => T.categories[cat].toLowerCase())));
  };
  if (!document.startViewTransition || document.hidden) return swap();
  const quick = document.documentElement.classList;
  quick.add('quick'); // changing Age is slower
  document.startViewTransition(swap).finished.finally(() => quick.remove('quick'));
}

// Each game has an address, so the back button of a phone leaves the game and not the site.
const PLAY = { '#play-town': 'town', '#play-football': 'football', '#play-postcards': 'postcards', '#play-street': 'street', '#play-island': 'island', '#play-footprint': 'footprint', '#play-express': 'express', '#play-whales': 'whales', '#play-lighthouse': 'lighthouse' };
function route(left) {
  const wanted = PLAY[location.hash];
  if (homework && wanted !== homework.game) return leaveHomework(location.hash);
  if (!wanted) {
    if (game) return goHome();
    if (sheet.open) sheet.close();
    if (left) focusCard(left);
    return;
  }
  if (wanted === game) { if (invitation) withFriends().open(); return; }
  if (game) goHome();
  if (wanted === 'town') { if (state) play(); else showStart(); } else if (GAMES[wanted].saved()) playGame(wanted); else showGameStart(wanted);
}
function toHome() {
  if (homework) return leaveHomework();
  if (!PLAY[location.hash]) return game && goHome();
  if (page.left) { page.left = false; return history.back(); } // route() does the rest
  const left = PLAY[location.hash];
  history.replaceState(null, '', location.pathname + location.search);
  if (game) goHome(); else focusCard(left);
}
addEventListener('hashchange', e => {
  readInvitation();
  const left = PLAY[new URL(e.oldURL).hash];
  page.left = !left && !!PLAY[location.hash];
  route(left);
});

function showStart() {
  if (homework) return showHomework();
  view = { mode: 'start' };
  show(`<div class="top plain"><h2 id="sheet-title">${T.howOld}</h2>${closeButton()}</div>
    <div class="choices">${BANDS.map(b => `<button class="btn" data-band="${b.id}">${T.bands[b.id]}</button>`).join('')}</div>
    <p class="stakes">${T.howOldNote}</p>
    <div class="group"><button class="btn quiet" data-do="enter">${T.backup.have}</button></div>`);
}

function start(town) {
  state = town;
  save();
  play();
}

function play() {
  earned = {};
  const away = E.settle(state, Date.now());
  enter('town', T.title, () => {
    $('#goal').before($('#town'));
    drawAll();
    $('#age').focus({ focusVisible: false });
    announce(away);
  });
}

/* Homework (js/homework.js): what the teacher chose is shown, and cannot be changed */

const assigned = () => {
  const H = T.homework, { game: name, band, only, time } = homework;
  return `<dl class="assigned"><div><dt>${H.age}</dt><dd>${H.years(T.bands[band])}</dd></div>
    <div><dt>${H.subjects}</dt><dd>${ANY_SUBJECT.includes(name) ? someOnly() ? only.map(cat => T.categories[cat]).join(', ') : T.subjects.all : H.always[name]}</dd></div>
    <div><dt>${T.time.heading}</dt><dd>${T.time.long(time * (GAMES[name]?.slow ?? 1))}</dd></div></dl>`;
};
const homeworkInMenu = () => `<div class="group"><h3>${T.homework.title}</h3>${assigned()}<p class="stakes">${T.homework.locked}</p></div>`;
function showHomework() {
  const { game: name } = homework, H = T.homework;
  GAMES[name]?.get().catch(() => null); // on its way while you read
  view = { mode: 'start', game: name };
  show(`<div class="top plain"><h2 id="sheet-title">${H.title}</h2>${closeButton()}</div>
    <p><b>${(GAMES[name]?.W ?? T).title}</b>. ${H.about}</p>${assigned()}
    <button class="btn" ${name === 'town' ? 'data-band' : 'data-career'}="${homework.band}">${H.start}</button>
    <p class="stakes">${H.kept}</p>`);
}
// Without the homework in the address, everything is yours again.
const leaveHomework = (hash = '') => location.replace(location.pathname + hash);
const wayOut = () => `<div class="group"><button class="btn quiet" data-do="home">${homework ? T.homework.leave : T.home.back}</button>${homework ? `<p class="stakes">${T.homework.back}</p>` : ''}</div>`;

// Both ways of losing a town ask first. confirming: 'wipe', or the id of the age range to change to.
function showMenu(confirming = null) {
  view = { mode: 'menu' };
  const total = state.right + state.wrong;
  const sure = (text, button) => `<p>${text}</p><div class="row"><button class="btn quiet" data-do="menu">${T.keepTown}</button><button class="btn danger" ${button}>${T.startOver}</button></div>`;
  show(`<div class="top plain"><h2 id="sheet-title">${T.title}</h2>${closeButton()}</div>
    <p>${T.how(RULES.buildMinutes)}</p>
    ${total ? `<p>${T.answered(state.right, total)}</p>` : ''}
    ${yourPoints()}
    ${homework ? homeworkInMenu() : `<div class="group"><h3>${T.difficulty}</h3><div class="choices">${BANDS.map(b => `<button class="btn" data-reband="${b.id}" aria-pressed="${b.id === state.band}">${T.bands[b.id]}</button>`).join('')}</div>
      ${T.bands[confirming] ? sure(T.changeAgeAsk(T.bands[confirming]), `data-band="${confirming}"`) : ''}</div>
    ${subjectChoice()}
    ${answerTime(state.band)}`}
    <div class="group"><h3>${T.language}</h3><div class="choices">${languageLinks()}</div></div>
    ${homework ? '' : `<div class="group"><h3>${T.backup.heading}</h3><div class="row"><button class="btn quiet" data-do="code">${T.backup.get}</button><button class="btn quiet" data-do="enter">${T.backup.have}</button></div></div>`}
    ${installPrompt ? `<div class="group"><button class="btn quiet" data-do="install">${T.install}</button></div>` : ''}
    ${toShare()}
    ${mistakes()}
    ${wayOut()}
    <div class="group">${confirming === 'wipe'
      ? sure(T.startOverAsk, 'data-do="wipe"')
      : `<button class="btn quiet" data-do="confirm">${T.startOver}</button>`}</div>`);
  if (confirming) sheet.querySelector('[data-do="menu"]').focus({ focusVisible: false }); // also scrolls to the question
}

const isOn = cat => cat === 'all' ? !someOnly() : someOnly() && subjects().includes(cat);
const subjectChoice = () => `<div class="group"><h3>${T.subjects.heading}</h3><div class="choices">${['all', ...CATEGORIES].map(cat =>
  `<button class="btn" data-subject="${cat}" aria-pressed="${isOn(cat)}">${cat === 'all' ? T.subjects.all : T.categories[cat]}</button>`).join('')}</div><p class="stakes">${T.subjects.note}</p></div>`;
const answerTime = band => `<div class="group"><h3>${T.time.heading}</h3><div class="choices">${[false, true].map(more =>
  `<button class="btn" data-time="${more ? 'more' : 'normal'}" aria-pressed="${more === moreTime()}">${T.time.long(seconds(band, more) * (GAMES[game]?.slow ?? 1))}</button>`).join('')}</div><p class="stakes">${T.time.note}</p></div>`;

/* Coming from the old address (js/arrive.js) */

function showArrival() {
  const A = T.arrival, [choice] = arrival.both;
  view = { mode: 'arrival' };
  if (choice) {
    return show(`<div class="top plain"><h2 id="sheet-title">${A.title}</h2></div>
      <p>${A.both[choice.part === CAREER ? 'career' : 'town']}</p>
      <div class="group"><button class="btn" data-keep="theirs">${A.theirs(choice.theirs.right)}</button><button class="btn" data-keep="ours">${A.ours(choice.ours.right)}</button></div>`);
  }
  show(`<div class="top plain"><h2 id="sheet-title">${A.title}</h2>${closeButton()}</div>
    <p>${A.about(esc(location.host))} ${arrival.came.length ? A.came : ''}</p>
    ${arrival.failed ? `<p class="verdict bad">${A.failed}</p>` : ''}
    <p class="stakes">${A.install}</p>
    <button class="btn" data-do="close">${A.go}</button>`);
}
function keepOne(which) {
  const choice = arrival.both.shift();
  keep(choice, which);
  if (which === 'theirs') arrival.came.push(choice.part);
  state = load();
  football.reload();
  drawHome();
  showArrival();
}

/* The ranking of all the games */

const yourPoints = () => `<div class="group"><p>${you()}</p>${DATABASE ? `<button class="btn quiet" data-do="ranking">${T.player.open}</button>` : ''}</div>`;

function rankingPanel(body) {
  const back = game && `<button class="btn quiet" data-do="${game === 'town' ? 'menu' : 'game-menu'}">${T.backup.back}</button>`;
  show(`<div class="top plain"><h2 id="sheet-title">${T.player.title}</h2>${closeButton()}</div>${body}${back || ''}`);
}

async function showRanking() {
  const mine = view = { mode: 'ranking' }, P = T.player;
  rankingPanel(`<p role="status">${P.loading}</p>`);
  const found = await ranking().catch(() => null);
  if (view !== mine || !sheet.open) return; // closed, or on to something else
  if (!found) return rankingPanel(`<p role="status">${P.failed}</p>`);
  const { me, top, players } = found, row = ({ place, name, points }) =>
    `<li${name === me?.name ? ' class="mine" aria-current="true"' : ''}><b>${num(place)}</b><span>${esc(name).replace(/(?!^)\p{Lu}/u, '<wbr>$&')}</span><span>${P.points(num(points))}</span></li>`;
  const about = me ? P.place(num(me.place), num(players)) : player()?.out ? P.out : P.notYet;
  rankingPanel(`<p role="status">${player() ? `${you()} ` : ''}${about}</p>
    ${top.length ? `<ol class="ranking">${top.map(row).join('')}${me && !top.some(t => t.name === me.name) ? row(me) : ''}</ol>` : ''}
    <p class="stakes">${P.rule(POINTS)}</p>
    ${me ? `<button class="btn quiet" data-do="leave">${P.leave}</button>` : player()?.out ? `<button class="btn" data-do="come-back">${P.comeBack}</button>` : ''}`);
}

function askLeave(failed) {
  view = { mode: 'leave' };
  rankingPanel(`<p>${T.player.leaveAsk}</p>${failed ? `<p class="verdict bad" role="alert">${T.player.failed}</p>` : ''}
    <div class="row"><button class="btn quiet" data-do="ranking">${T.player.stay}</button><button class="btn danger" data-do="leave-now">${T.player.leave}</button></div>`);
  sheet.querySelector('[data-do="ranking"]').focus({ focusVisible: false });
}

// A message about the game that is open (js/share.js)
const toShare = () => homework ? '' : `<div class="group">${shareButton('data-do="share"', T.share.open)}</div>`;

/* Telling us about a problem, from the menu of any game (js/report.js) */

const mistakes = () => DATABASE ? `<div class="group"><h3>${T.report.heading}</h3><button class="btn quiet" data-do="report">${T.report.open}</button></div>` : '';
const backToMenu = () => `<button class="btn quiet" data-do="${game === 'town' ? 'menu' : 'game-menu'}">${T.backup.back}</button>`;

function showReport(problem) {
  view = { mode: 'report' };
  show(`<div class="top plain"><h2 id="sheet-title" tabindex="-1">${T.report.title}</h2>${closeButton()}</div>${report.reportForm(game, problem)}
    <div class="row">${backToMenu()}<button class="btn" data-do="report-send">${T.report.send}</button></div>`);
  sheet.querySelector(problem ? report.FOCUS[problem] : '#sheet-title').focus({ focusVisible: false });
}
async function sendReport(button) {
  const mine = view, missing = report.missing();
  if (missing) return showReport(missing);
  button.disabled = true;
  button.textContent = T.report.sending;
  const failed = await report.sendReport(game).then(() => false, () => true);
  if (view !== mine || !sheet.open) return; // closed meanwhile
  if (failed) return showReport('failed');
  show(`<div class="top plain"><h2 id="sheet-title" tabindex="-1">${T.report.thanks}</h2>${closeButton()}</div>
    <p role="status">${T.report.received}</p><button class="btn" data-do="close">${T.report.done}</button>`);
  $('#sheet-title').focus({ focusVisible: false });
}

/* How your person looks (js/dressing.js), in the games that have one. The others only have people while friends wait for each other */

const PEOPLE = ['postcards', 'street', 'island', 'whales'];
const yourLook = () => `<div class="group"><h3>${T.look.heading}</h3>${lookButton()}</div>`;
let dresser = null;
async function showLook() {
  dresser ??= await import('./dressing.js');
  view = { mode: 'look' };
  show(`<div class="top plain"><h2 id="sheet-title" tabindex="-1">${T.look.heading}</h2>${closeButton()}</div>${dresser.dressing()}<button class="btn" data-do="close">${T.look.done}</button>`);
  $('#sheet-title').focus({ focusVisible: false });
}
document.addEventListener('click', e => { if (e.target.closest('[data-look]')) showLook(); });

/* The games in their own folders: their first question and their menu. The rest is in the game.js of each folder */

// band: the age range of a new game. Without it, the game goes on from where it was.
async function playGame(name, band = null) {
  const { W, get } = GAMES[name];
  let it;
  try { it = await get(); } catch {
    view = { mode: 'failed' };
    return show(`<div class="top plain"><h2 id="sheet-title">${W.title}</h2>${closeButton()}</div>
      <p role="alert">${T.home.failed}</p><button class="btn" data-do="again">${T.home.again}</button>`);
  }
  if (PLAY[location.hash] !== name || (game === name && !band)) return; // left while it was on its way, or tapped twice
  enter(name, W.title, () => band ? it.start(band) : it.open());
}

function showGameStart(name) {
  if (homework) return showHomework();
  GAMES[name].get().catch(() => null); // on its way while you choose
  view = { mode: 'start', game: name };
  show(`<div class="top plain"><h2 id="sheet-title">${T.howOld}</h2>${closeButton()}</div>
    <div class="choices">${BANDS.map(b => `<button class="btn" data-career="${b.id}">${T.bands[b.id]}</button>`).join('')}</div>
    <p class="stakes">${GAMES[name].W.howOldNote}</p>`);
}

// Both ways of losing what you have ask first, like in the town's menu.
function showGameMenu(confirming = null) {
  if (withFriends()?.together) return showFriendsMenu();
  view = { mode: 'game-menu', game };
  const { W, saved, anySubject } = GAMES[game], { right, wrong, band } = saved();
  const sure = (text, button) => `<p>${text}</p><div class="row"><button class="btn quiet" data-do="game-menu">${W.keep}</button><button class="btn danger" ${button}>${T.startOver}</button></div>`;
  show(`<div class="top plain"><h2 id="sheet-title">${W.title}</h2>${closeButton()}</div>
    <p>${W.menuHow}</p>
    ${right + wrong ? `<p>${W.answered(right, right + wrong)}</p>` : ''}
    ${yourPoints()}
    ${W.friends && !homework ? `<div class="group"><button class="btn quiet" data-do="friends">${W.friends}</button></div>` : ''}
    ${PEOPLE.includes(game) ? yourLook() : ''}
    ${homework ? homeworkInMenu() : `<div class="group"><h3>${T.difficulty}</h3><div class="choices">${BANDS.map(b => `<button class="btn" data-recareer="${b.id}" aria-pressed="${b.id === band}">${T.bands[b.id]}</button>`).join('')}</div>
      ${T.bands[confirming] ? sure(W.changeAgeAsk(T.bands[confirming]), `data-career="${confirming}"`) : ''}</div>
    ${anySubject ? subjectChoice() : ''}
    ${answerTime(band)}`}
    <div class="group"><h3>${T.language}</h3><div class="choices">${languageLinks()}</div></div>
    ${installPrompt ? `<div class="group"><button class="btn quiet" data-do="install">${T.install}</button></div>` : ''}
    ${toShare()}
    ${mistakes()}
    ${wayOut()}
    <div class="group">${confirming === 'wipe'
      ? sure(W.startOverAsk, 'data-do="game-wipe"')
      : `<button class="btn quiet" data-do="game-confirm">${T.startOver}</button>`}</div>`);
  if (confirming) sheet.querySelector('[data-do="game-menu"]').focus({ focusVisible: false });
}

// The game being played, if it can be played with friends.
const withFriends = () => ({ football, postcards, street, island, footprint, express, whales })[game];
// In a game with friends: nothing here touches what you have on your own.
function showFriendsMenu() {
  view = { mode: 'game-menu', game };
  const { W, saved } = GAMES[game], { home } = withFriends();
  show(`<div class="top plain"><h2 id="sheet-title">${W.title}</h2>${closeButton()}</div>
    <p>${W.friendsHow}</p>
    ${yourPoints()}
    ${game === 'football' ? '' : yourLook()}
    ${answerTime(saved().band)}
    <div class="group"><h3>${T.language}</h3><div class="choices">${languageLinks()}</div></div>
    ${mistakes()}
    <div class="group"><button class="btn quiet" data-do="friends-leave">${home ? T.robot.leave : W.friendsLeave}</button></div>
    <div class="group"><button class="btn quiet" data-do="home">${T.home.back}</button><p class="stakes">${home ? T.robot.home : W.friendsHome}</p></div>`);
}

async function wipeGame() {
  const name = game;
  (await GAMES[name].get()).wipe();
  goHome();
  showGameStart(name);
}

/* Moving a town to another device */

const codeBox = (text, attributes) => `<textarea class="code" id="code" rows="${Math.max(4, Math.ceil(text.length / 24))}" ${attributes} autocomplete="off" autocapitalize="off" spellcheck="false">${text}</textarea>`;

function showCode() {
  view = { mode: 'code' };
  announce(E.settle(state, Date.now()));
  if (view.mode !== 'code') return; // the city was completed just now
  show(`<div class="top plain"><h2 id="sheet-title">${T.backup.title}</h2>${closeButton()}</div>
    <p>${T.backup.about}</p>
    ${codeBox(codeFromTown(state), 'readonly aria-labelledby="sheet-title"')}
    <p class="stakes">${T.backup.how}</p>
    <div class="row"><button class="btn quiet" data-do="menu">${T.backup.back}</button><button class="btn" data-do="copy">${T.backup.copy}</button></div>`);
}

async function copyCode(button) {
  const box = $('#code');
  let copied = true;
  try { await navigator.clipboard.writeText(box.value); } catch {
    box.focus();
    box.select();
    copied = document.execCommand('copy');
  }
  if (copied) button.textContent = T.backup.copied;
}

function showEnter() {
  view = { mode: 'enter' };
  show(`<div class="top plain"><h2 id="sheet-title">${T.backup.enterTitle}</h2>${closeButton()}</div>
    <p id="code-help">${T.backup.enter}</p>
    ${codeBox('', 'aria-labelledby="code-help"')}
    <p class="verdict bad" role="alert" hidden></p>
    <div class="row"><button class="btn quiet" data-do="${state ? 'menu' : 'title'}">${T.backup.back}</button><button class="btn" data-do="check">${T.backup.next}</button></div>`);
  $('#code').focus();
}

function checkCode() {
  const town = townFromCode($('#code').value);
  if (!town) {
    const message = sheet.querySelector('.verdict');
    message.hidden = false;
    message.textContent = T.backup.invalid;
    return;
  }
  view = { mode: 'found', town };
  const buildings = E.IDS.filter(id => town.b[id].lvl).length;
  show(`<div class="top plain"><h2 id="sheet-title">${T.backup.enterTitle}</h2>${closeButton()}</div>
    <p>${T.backup.found(town.age, buildings, town.right)}</p>
    ${state ? `<p>${T.backup.replaces}</p>` : ''}
    <div class="row"><button class="btn quiet" data-do="${state ? 'menu' : 'title'}">${T.backup.back}</button><button class="btn" data-do="open">${T.backup.open}</button></div>`);
  sheet.querySelector('[data-do="open"]').focus({ focusVisible: false });
}

function showComplete() {
  view = { mode: 'complete' };
  const total = state.right + state.wrong;
  show(`<h2 class="title" id="sheet-title">${T.completeTitle}</h2>
    <p>${T.completeBody(state.right, total)}</p>
    <p>${T.completeNext}</p>
    <button class="btn" data-do="close">${T.back}</button>`);
}

sheet.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  const { ask, choice, band, reband, career, recareer, subject, time: pace, keep: which, kind, wear } = button.dataset;
  if (ask) return askFor(ask);
  if (choice) return choose(+choice);
  if (which) return keepOne(which);
  if (kind) return report.choose(kind, sheet);
  if (wear) return dresser.wear(wear, sheet);
  if (subject) {
    tapSubject(subject);
    for (const one of sheet.querySelectorAll('[data-subject]')) one.setAttribute('aria-pressed', isOn(one.dataset.subject));
    history.replaceState(history.state, '', inAddress(location.href, subjects())); // ready to share, and a reload does not bring back the old ones
    return football.newSubjects();
  }
  if (pace) {
    chooseTime(pace === 'more');
    for (const one of sheet.querySelectorAll('[data-time]')) one.setAttribute('aria-pressed', one === button);
    return;
  }
  if (band) return start(E.newGame(band, Date.now()));
  if (reband) return showMenu(reband === state.band ? null : reband);
  if (career) return playGame(view.game, career);
  if (recareer) return showGameMenu(recareer === GAMES[game].saved().band ? null : recareer);
  ({
    close: () => sheet.close(),
    home: () => toHome(),
    menu: () => showMenu(),
    confirm: () => showMenu('wipe'),
    wipe: () => { localStorage.removeItem(SAVE); state = null; goHome(); showStart(); },
    title: () => showStart(),
    code: () => showCode(),
    copy: () => copyCode(button),
    enter: () => showEnter(),
    check: () => checkCode(),
    open: () => start(view.town),
    install: async () => { await install(); if (game === 'town') showMenu(); else showGameMenu(); },
    ranking: () => showRanking(),
    leave: () => askLeave(),
    'leave-now': async () => { button.disabled = true; try { await leave(); showRanking(); } catch { askLeave(true); } },
    'come-back': () => { comeBack(); showRanking(); },
    'game-menu': () => showGameMenu(),
    report: () => showReport(),
    'report-send': () => sendReport(button),
    friends: () => { sheet.close(); withFriends().ask(); },
    'friends-leave': () => { sheet.close(); withFriends().leaveFriends(); },
    'game-confirm': () => showGameMenu('wipe'),
    'game-wipe': () => wipeGame(),
    share: () => share(button, T.share.message((GAMES[game]?.W ?? T).title), pageOf(game), T.share.copied),
    again: () => location.reload(), // a browser may remember that a file did not arrive
  })[button.dataset.do]?.();
});
sheet.addEventListener('input', () => report.keep(sheet));
sheet.addEventListener('close', () => {
  if (sheet.open) return; // already reopened for something else
  clock.stop(); // on the screen: the time of the question goes on
  if (!game) { toHome(); return useNewRelease(); }
  const id = view?.id, up = view && better(view);
  view = null;
  if (id) scene.focus(id);
  if (up) scene.celebrate(id);
});
$('#menu').addEventListener('click', () => showMenu());
$('#ranking')?.addEventListener('click', showRanking);

/* Time passing */

function collectPops(before) {
  const minutes = Math.min(state.t - before, 5000) / 60_000;
  if (minutes <= 0) return;
  E.IDS.forEach((id, i) => {
    if (!state.b[id].lvl) return;
    const bag = earned[id] ??= { n: {}, next: Date.now() + 1500 + i * 700 };
    for (const [r, n] of Object.entries(E.production(id, state.b[id].lvl))) bag.n[r] = (bag.n[r] || 0) + n * minutes;
    if (Date.now() < bag.next) return;
    const whole = Object.entries(bag.n).filter(([, n]) => n >= 1).map(([r, n]) => [r, Math.floor(n)]);
    if (!whole.length) return;
    scene.pop(id, whole.slice(0, 2));
    earned[id] = { n: {}, next: Date.now() + 9000 };
  });
}

function beat() {
  if (document.hidden) return; // coming back to the tab catches everything up
  if (!game) { if (state) scene.tick(Date.now()); return; }
  if (game !== 'town') return;
  if (document.body.dataset.game !== game) return; // the town is still opening
  const before = state.t;
  const finished = E.settle(state, Date.now());
  announce(finished);
  collectPops(before);
  scene.tick(Date.now());
  drawHud();
  if (view?.mode === 'info') {
    const { work } = state.b[view.id], clock = sheet.querySelector('[data-clock]');
    if (finished.length) drawPanel();
    else if (work && clock) {
      setText(clock, time(work.endsAt - Date.now()));
      sheet.querySelector('.meter i').style.width = `${E.progress(work, Date.now()) * 100}%`;
    }
    // Redraw only when something you were waiting for becomes affordable.
    const before = [...sheet.querySelectorAll('[data-have].short')];
    if (before.some(el => state.res[el.dataset.have] >= +el.dataset.need)) drawPanel();
    else for (const el of before) setText(el, T.have(num(state.res[el.dataset.have])));
  }
}
setInterval(beat, 500);

// No timed saving: every answer saves at once, and settle() works out the rest from the clock.
document.addEventListener('visibilitychange', beat);
// Open in two tabs? Follow whichever one was played last.
addEventListener('storage', e => {
  if (e.key === PLAYER) { if (!game) drawYou(); return; }
  const name = { [football.key]: 'football', [TRAIL]: 'postcards', [STREET]: 'street', [ISLAND]: 'island', [FOOTPRINT]: 'footprint', [EXPRESS]: 'express', [WHALES]: 'whales', [LIGHTHOUSE]: 'lighthouse' }[e.key];
  if (name) {
    if (sheet.open && game === name) sheet.close();
    const there = ({ football, postcards, street, island, footprint, express, whales, lighthouse })[name]?.reload();
    if (game === name && !there) toHome();
    else if (!game) drawHome();
    return;
  }
  if (e.key !== SAVE || (!e.newValue && game === 'town')) return; // a town being played is not taken away
  state = load();
  if (!game) return drawHome();
  if (game !== 'town') return;
  if (sheet.open) sheet.close();
  drawAll();
});

/* Install and offline */

addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; $('#install').hidden = false; });
async function install() {
  const prompt = installPrompt;
  installPrompt = null;
  $('#install').hidden = true;
  await prompt.prompt();
}
$('#install').addEventListener('click', install);
// sw.js keeps one complete release on the device. A newer one takes over on the home page, never in the middle of a game.
const worker = location.hostname === 'localhost' ? null : navigator.serviceWorker;
let release = null, arrived = false;
function useNewRelease() {
  if (game || sheet.open) return;
  if (arrived) location.reload(); else release?.waiting?.postMessage('use this release');
}
if (worker) {
  let updating = !!worker.controller; // on a first visit there is nothing older to replace
  worker.addEventListener('controllerchange', () => {
    arrived = updating;
    updating = true;
    useNewRelease(); // or on the way back home, if a game was opened just now
  });
  worker.register(new URL('sw.js', site)).then(registration => {
    release = registration;
    useNewRelease();
    registration.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', useNewRelease);
    });
    return registration.update(); // look now: left alone, the browser takes its time
  }).catch(() => { /* offline, or an update still on its way: the game runs from what is already here */ });
}

drawWords();
state = load();
drawHome();
readInvitation();
if (homework && PLAY[location.hash] !== homework.game) history.replaceState(history.state, '', `#play-${homework.game}`);
route();
if (broken) toast(T.homework.broken);
send(); // points from the last time without internet
if (arrival) showArrival();
// These were once panels of the home screen, with addresses such as .../age-of-quests/#privacy
if (['#about', '#privacy'].includes(location.hash)) location.replace($(`[data-page="${location.hash.slice(1)}"]`).href);
window.started = true; // see tools/pages.js
