// The few words people send us: about a mistake, from the menu of a game (js/report.js), or an idea, from the page about us (js/ideas.js).
// They go to the database (database/statistics-and-reports.sql), and only whoever has the code of the statistics page reads them.

import { call } from './database.js';

export const LONGEST = 400, SHORTEST = 3; // letters, as in the database

// Whatever looks like an email or a phone number stays on the device. Years, such as 1939-1945, are not phone numbers.
export const clean = text => text.replace(/\s+/g, ' ').trim()
  .replace(/\S+@\S+/g, '…')
  .replace(/\+?\d[\d ().-]{7,}\d/g, found => found.replace(/\D/g, '').length < 9 ? found : '…');

const first = (list, agent) => list.find(([, sign]) => sign.test(agent))?.[0];
const BROWSERS = [['Edge', /Edg/], ['Samsung Internet', /SamsungBrowser/], ['Opera', /OPR\//], ['Firefox', /Firefox|FxiOS/], ['Chrome', /Chrome|CriOS/], ['Safari', /Safari/]];
const SYSTEMS = [['Android', /Android/], ['iOS', /iPhone|iPad/], ['Windows', /Windows/], ['ChromeOS', /CrOS/], ['macOS', /Mac OS/], ['Linux', /Linux/]];
export const device = (agent, width, height) => [`${width} x ${height}`, first(BROWSERS, agent), first(SYSTEMS, agent)].filter(Boolean).join(', ');

export const tell = (game, kind, words, language, question = null) =>
  call('report_problem', { game, kind, words: clean(words), language, device: device(navigator.userAgent, innerWidth, innerHeight), question });
