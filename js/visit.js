// Counts visits: how many, from which countries and how people got here, and how much each game is played, without knowing who
// they are. Everything only adds to a few totals of the day (database/statistics-and-reports.sql). It leaves nothing on the device and sends nothing that tells people apart.

import { DATABASE } from './config.js';
import { call } from './database.js';

const OWNER = 'game-with-knowledge-statistics'; // where statistics/statistics.js keeps your code: your own visits do not count

function counts() {
  const { hostname } = location, { userAgent, webdriver, globalPrivacyControl, doNotTrack } = navigator;
  try { if (localStorage.getItem(OWNER)) return false; } catch { /* private mode */ }
  return DATABASE && !['localhost', '127.0.0.1'].includes(hostname) && !globalPrivacyControl && doNotTrack !== '1'
    && !webdriver && !/bot|crawl|spider|headless|lighthouse/i.test(userAgent);
}

const PLACES = {
  google: /(^|\.)google\./, bing: /(^|\.)bing\.com$/, search: /(^|\.)(duckduckgo|yahoo|ecosia|qwant|startpage|yandex)\.|^search\./,
  youtube: /(^|\.)youtube\.com$|^youtu\.be$/, facebook: /(^|\.)(facebook\.com|messenger\.com|fb\.me)$/, instagram: /(^|\.)instagram\.com$/,
  whatsapp: /(^|\.)(whatsapp\.com|wa\.me)$/, tiktok: /(^|\.)tiktok\.com$/, reddit: /(^|\.)reddit\.com$/, x: /(^|\.)(x\.com|twitter\.com|t\.co)$/, github: /(^|\.)github\.com$/,
};

// The plain address sends some people on to their language (tools/pages.js) and leaves here where they came from.
const before = window.name.startsWith('from ') ? window.name.slice(5) : null;
if (before !== null) window.name = '';

// Where a visit comes from, or nothing if it is not one: a reload, the back button, or a link inside the site.
function source() {
  if (window.moved || performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return null;
  const from = before ?? document.referrer;
  if (from.startsWith(new URL('../', import.meta.url).href)) return null;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return 'app';
  if (!from) return 'direct';
  const { hostname } = new URL(from);
  return Object.keys(PLACES).find(place => PLACES[place].test(hostname)) ?? 'other';
}

const device = () => !matchMedia('(pointer: coarse)').matches ? 'computer' : Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet';

// Many robots look like an ordinary browser, but they only open the page. A person taps, scrolls or types sooner or later.
const SIGNS = ['pointerdown', 'wheel', 'keydown', 'click']; // a screen reader may only click
const someone = () => new Promise(done => {
  if (navigator.userActivation?.hasBeenActive) return done(); // before this file arrived
  const sign = event => {
    if (!event.isTrusted) return; // made by a script
    for (const name of SIGNS) removeEventListener(name, sign, true);
    done();
  };
  for (const name of SIGNS) addEventListener(name, sign, { capture: true, passive: true });
});

async function visit() {
  const came = source();
  if (!came) return;
  const details = {
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'unknown', // tells the country
    device: device(), language: document.documentElement.lang.slice(0, 2), source: came,
    page: document.querySelector('[data-page][aria-current]').dataset.page,
  };
  await person;
  await call('count_visit', details, true);
}

const counting = counts(), person = counting && someone(), opened = new Set();
if (counting) visit().catch(() => { /* no internet: it is not worth trying again */ });

export function gameOpened(game) {
  if (!counting || opened.has(game)) return;
  opened.add(game);
  person.then(() => call('count_game', { game }, true)).catch(() => { /* as above */ });
}

/* What happens in each game: questions asked and answered right, seconds played, and games with friends that began (js/signal.js).
   It is added up here, and sent when the page goes out of sight. */

const PAUSE = 120; // seconds without a tap that still count as playing: the longest time there is to answer
const playing = () => document.body.dataset.game;
let sums = {}, last = null; // last: when, and in which game, someone last tapped

const add = (what, n = 1) => {
  const game = playing();
  if (game) (sums[game] ??= { asked: 0, correct: 0, seconds: 0, friends: 0 })[what] += n;
};
function tapped({ isTrusted }) {
  if (!isTrusted) return;
  const now = Date.now(), game = playing();
  if (game && last?.game === game) add('seconds', Math.min(PAUSE, Math.max(0, (now - last.at) / 1000)));
  last = { game, at: now };
}
function tellPlayed() {
  const news = Object.entries(sums);
  sums = {};
  for (const [game, { seconds, ...rest }] of news) {
    const play = { game, ...rest, seconds: Math.round(seconds) };
    if (play.asked || play.correct || play.seconds || play.friends) person.then(() => call('count_play', play, true)).catch(() => { /* as above */ });
  }
}
if (counting) {
  for (const what of ['asked', 'correct', 'friends']) addEventListener(what, () => add(what));
  for (const name of ['pointerdown', 'keydown']) addEventListener(name, tapped, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { tellPlayed(); last = null; } });
  addEventListener('pagehide', tellPlayed);
}
