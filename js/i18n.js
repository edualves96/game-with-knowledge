// The language of the page, which is the language of the games: T.build, T.goal.age(1) and so on.
// To add a language: a file in js/lang, one in site, four in js/questions, and a line here, in js/questions/index.js and in tools/pages.js.

import { homework } from './homework.js';
import en from './lang/en.js';
import pt from './lang/pt.js';

export const LANGUAGES = { pt, en };

const page = globalThis.document?.documentElement.lang.slice(0, 2);
export const T = LANGUAGES[page] ?? en;

// The plain address opens in the last language used (see tools/pages.js). The one of a homework was chosen by a teacher.
if (page && !homework) try { localStorage.setItem('age-of-quests-language', page); } catch { /* it just will not be remembered */ }
