// The screens of a game of Sum Street with friends: coming in, the waiting room, the turns and the end. Loaded when someone wants
// to play with friends (js/street/game.js). The rules are in together.js, and the talking between devices in js/together/room.js.

import { COLOURS } from './art.js';
import { TABLE } from './save.js';
import { pieces } from './sheet.js';
import { exists, makeSum, steps } from './sums.js';
import { BONUS, DO, MOST, ROUNDS, RULES, VISIT, begin as deal, feeOf, follow, mayHelp, playing, quickSum, ranking, shopsOf } from './together.js';
import { Clock, begin, clockRow, holdTaps, left } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { Room, SILENT } from '../together/room.js';
import { $, esc, opening, plus } from '../ui.js';

const SKY = { street: '#95ca6b', shop: '#c6e8f4', evening: '#ffd9ae', waiting: '#c6e8f4' };
const IDLE = 60_000;               // milliseconds without touching anything in your turn until the game may play for you
const READ = 1900;                 // to read what someone else did
const LONG = 4;                    // more news than this is not shown one by one
const ROOM = 5000, OTHERS_TURN = 6000; // milliseconds between looks, in case someone's device cannot tell the others that something happened
const WAITED = 600_000;            // a waiting room left open for this long looks less often
const TOLD = 2500;                 // how a small sum went stays at least this long
const TAKE = 1200, OTHERS = 2500;  // before playing for someone who left, and how long the next player waits in case the first one does not
const site = new URL('../../', import.meta.url);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(done => setTimeout(done, ms));

// band: gives the age range, which only this device knows. back: returns to the first screen of the game, with a reason or not.
export function createFriends({ W, stage, band, back }) {
  const F = W.friends, { format, bar: heading, wording, answers } = pieces(W);
  const panel = $('#st-panel'), bar = $('#st-bar'), clock = new Clock(), short = new Clock();
  let on = false, room = null;
  let g = null, luck = null, done = 0;        // the game with all the moves so far, what it was drawn with, and how many moves that is
  let now = null, news = [];                  // the game as it is on the screen, and what is still to be shown
  let names = {}, me = null;
  let screen = null;                          // coming, code, failed, waiting, ready, rolling, offer, question, verdict, sending, away, watch or end
  let last = null;                            // your answer: { question, choice, result, fee, spot, shops }
  let extra = null;                           // the small sum while you wait: { question } and then { choice, turn, at }
  let sending = false, trouble = false, busy = false, touched = 0, minder = 0, seated = [], host = null, returned = false;

  /* Who is who */

  const name = seat => seat === g?.ana ? null : esc(names[seat] ?? '');
  // On one line there is only room for a word: Penguin for SpeedyPenguin, but not if someone else is a Penguin too.
  const brief = seat => {
    if (seat === g.ana) return 'Ana';
    const word = full => (full.match(/\p{Lu}[^\p{Lu}]*/gu) ?? [full]).at(T.code === 'pt' ? 0 : -1), mine = word(names[seat] ?? '');
    return esc(g.order.some(other => other !== seat && other !== g.ana && word(names[other] ?? '') === mine) ? names[seat] : mine);
  };
  const chip = seat => `<i style="--who:${COLOURS[seat]}" aria-hidden="true"></i>`;
  const owners = () => `<ul class="owners">${[...now.order].sort((a, b) => (b === me) - (a === me) || a - b).map(seat =>
    `<li style="--who:${COLOURS[seat]}"><i aria-hidden="true"></i>${seat === me ? F.you : brief(seat)} ${shopsOf(now, seat)}${now.away.includes(seat) ? ` <span class="soft">(${F.left})</span>` : ''}</li>`).join('')}</ul>`;

  /* Panels */

  const title = text => `<h2 id="st-title" tabindex="-1">${text}</h2>`, aloud = (text, role = 'status') => `<div role="${role}">${title(text)}</div>`;
  const shopAt = plot => g.shops[plot];
  const code = () => String(room.code).replace(/(...)(...)/, '$1 $2');

  const panels = {
    coming: () => aloud(F.coming),

    code: problem => `<form class="body-form">${title(F.enter)}<p id="st-digits">${F.digits}</p>
      <input class="code digits" id="st-code" inputmode="numeric" autocomplete="off" maxlength="9" aria-labelledby="st-title" aria-describedby="st-digits">
      ${problem ? `<p class="notice" role="alert">${F.problems[problem]}</p>` : ''}
      <button class="btn">${F.go}</button><button type="button" class="btn quiet" data-st="back">${F.back}</button></form>`,

    failed: problem => `${aloud(F.problems[problem], 'alert')}<button class="btn" data-st="retry">${F.again}</button><button class="btn quiet" data-st="back">${F.back}</button>`,

    waiting() {
      const { seats, seat: mine, first } = room.view, free = MOST - seats.length;
      return `${title(F.invite(free))}
        ${free ? `<div class="invite"><p class="number"><span class="unseen">${F.code}: </span>${code()}</p><button class="btn quiet" data-st="send">${F.send}</button></div>` : ''}
        <ul class="seats">${Array.from({ length: MOST }, (_, i) => {
    const there = seats.find(s => s.seat === i);
    return there ? `<li>${chip(i)}<b>${esc(there.name)}</b><span class="soft">${i === mine ? F.you : F.in}</span></li>` : `<li class="empty"><i aria-hidden="true"></i><span>${F.free}</span></li>`;
  }).join('')}</ul><p class="unseen" role="status"></p>
        <p class="soft small">${F.how(ROUNDS)} ${F.safe}</p>
        ${seats.length < 2 ? `<p>${F.needed}</p>` : mine === first ? '' : `<p>${F.host(esc(names[first]))}</p>`}
        <div class="foot two">${seats.length > 1 && mine === first ? `<button class="btn" data-st="start">${F.start(seats.length)}</button>` : ''}<button class="btn quiet" data-st="leave">${F.leave}</button></div>`;
    },

    ready: () => `${title(F.yours)}<p>${now.owners[now.places[me]] === null ? '' : `${W.standing(shopAt(now.places[me]))} `}<span class="unseen">${ahead()}</span></p>${owners()}<button class="btn" data-st="roll">${W.roll}</button>`,
    rolling: () => `${aloud(W.rolling)}${owners()}`,
    sending: () => `${aloud(F.sending)}${owners()}`,

    offer() {
      const { die, plot, what, pay } = now.spot, id = shopAt(plot), owner = now.owners[plot];
      const [heads, about] = {
        buy: () => [W.forSaleNow(die, id), F.offer(pay, VISIT)], build: () => [W.forSaleNow(die, id), W.tooDear(now.prices[plot], now.coins[me], pay)],
        serve: () => [W.arrived(die, id, 0), W.serve(pay)], help: () => [F.arrived(die, id, name(owner)), F.help(pay, VISIT, feeOf(now), name(owner))],
      }[what]();
      return `${title(heads)}<p>${about}</p>
        <button class="btn" data-st="ask">${{ buy: W.buy, serve: W.serveNow }[what] ?? W.helpNow}</button>${what === 'buy' ? `<button class="btn quiet" data-st="pass">${W.pass}</button>` : ''}`;
    },

    question() {
      const { question } = room.notes, { plot, what, pay } = now.spot;
      return `${clockRow()}<h2 id="st-title">${wording(question, shopAt(plot))}</h2>${answers(question)}
        <p class="stakes">${what === 'buy' ? W.stakesBuy(shopAt(plot)) : W.stakes(pay, feeOf(now), F.payee(name(now.owners[plot])))}</p>`;
    },

    verdict() {
      const { question, choice, result, fee, shops, spot: { plot, what, pay } } = last, id = shopAt(plot);
      const said = result.right ? (what === 'buy' ? W.bought(id) : W.earned(pay)) : what === 'buy' ? W.stillForSale(id) : fee ? W.feePaid(fee, F.payee(name(shops[plot]))) : '';
      return `<p class="asked" id="st-title">${wording(question, id)}</p>${answers(question, choice, result)}
        <p class="verdict ${result.right ? 'good' : 'bad'}" role="status">${opening(choice, result)}${said}${plus(result)}</p>
        ${result.right ? '' : `<div class="working"><p>${W.steps}</p>${steps(question, format).map(line => `<b>${line}</b>`).join('')}</div>`}
        <div class="foot"><button class="btn" data-st="next">${W.onward}</button></div>`;
    },

    away: () => `${title(F.away)}<p>${F.awayAbout}</p>${owners()}<button class="btn" data-st="return">${F.comeBack}</button>`,
    watch: () => '<div class="now"></div><div class="while"></div>',

    end() {
      const list = ranking(now), best = list.filter(p => p.first), missed = room.notes.missed ?? [];
      const tied = ({ seat, shops }) => list.some(p => p.seat !== seat && p.shops === shops); // then the coins decide
      return `<h2 class="title" id="st-title" tabindex="-1">${best.length > 1 ? F.draw : best[0].seat === me ? F.youWon : F.won(name(best[0].seat))}</h2>
        <ol class="seats">${list.map(p => { const { seat, shops, coins } = p; return `<li>${chip(seat)}<b>${seat === g.ana ? 'Ana' : name(seat)}</b><span class="soft">${seat === me ? `${F.you} · ` : ''}${tied(p) ? F.shopsAnd(shops, coins) : F.shops(shops)}</span></li>`; }).join('')}</ol>
        <p>${F.both(now.right, now.sums)}</p>
        ${missed.length ? `<h3>${F.practise}</h3><ul class="practise">${missed.map(sum => `<li>${steps(sum, format).map(line => `<span>${line}</span>`).join('')}</li>`).join('')}</ul>` : ''}
        <div class="foot two"><p class="wants" role="status"></p><button class="btn" data-st="more">${F.more}</button><button class="btn quiet" data-st="leave">${F.leave}</button></div>`;
    },
  };
  // For screen readers: what the die can reach. 1 is Ana, as when you play alone.
  const ahead = () => W.ahead([1, 2, 3, 4, 5, 6].map(steps => {
    const plot = (now.places[me] + steps) % now.shops.length, owner = now.owners[plot], other = owner !== null && owner !== me;
    return { steps, shop: now.shops[plot], price: now.prices[plot], owner: other ? 1 : owner && 0, who: other && owner !== g.ana ? name(owner) : null };
  }));

  /* What the stage shows on each screen */

  const street = (game, more = {}) => ({ scene: 'street', state: { ...game, me, street: luck, at: game.places[playing(game) ?? me] }, die: game.spot?.die, ...more });
  const views = {
    waiting: () => ({ scene: 'waiting', people: room.view.seats.map(s => s.seat), seats: MOST }),
    question: () => ({ scene: 'shop', state: now, who: me, ...now.spot }),
    verdict() {
      const { result, fee, spot, shops } = last, won = result.right && spot.what === 'buy';
      return { scene: 'shop', state: { ...now, owners: won ? shops.map((o, i) => i === spot.plot ? me : o) : shops }, who: me, plot: spot.plot, what: spot.what, won, got: result.right && !won ? spot.pay : 0, paid: fee };
    },
    end: () => { const [{ seat }] = ranking(now); return { scene: 'evening', state: now, who: seat, party: true, friends: now.order.filter(other => other !== seat) }; },
  };

  /* Putting a screen up */

  function drawBar() {
    const about = !g || screen === 'waiting' ? (screen === 'waiting' ? F.waiting : '') : screen === 'end' ? F.over : F.round(now.round, ROUNDS);
    bar.innerHTML = heading(W.street(1), about, g && screen !== 'waiting' && screen !== 'end' ? now.coins[me] : null);
  }

  function draw(focus = '#st-title', details) {
    clock.stop();
    if (screen !== 'watch') short.stop();
    drawBar();
    const inside = panels[screen](details);
    panel.innerHTML = `<div class="body">${inside}</div>`;
    panel.scrollTop = 0;
    warn();
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
    if (['coming', 'code', 'failed'].includes(screen)) return; // the street stays as it was
    look((views[screen] ?? (() => street(now)))());
  }
  function look(view) {
    document.querySelector('meta[name="theme-color"]').content = view.party ? SKY.shop : SKY[view.scene];
    stage.show(view);
  }
  // No connection: said once at the top of the panel, until it is back.
  function warn() {
    const there = panel.querySelector('.trouble');
    if (trouble && !there) panel.firstElementChild?.insertAdjacentHTML('afterbegin', `<p class="notice trouble" role="status">${F.trouble}</p>`);
    if (!trouble) there?.remove();
  }

  /* Coming in */

  async function enter(ask, onProblem) {
    screen = 'coming';
    draw();
    const attempt = room, problem = await ask();
    if (!on || attempt !== room) return;
    if (problem) onProblem(problem);
  }
  const typing = problem => { screen = 'code'; draw('#st-code', problem); };
  function sit() {
    room?.end();
    [g, luck, now, news, last, extra, names, seated] = [null, null, null, [], null, null, {}, []];
    sending = trouble = busy = false;
    room = new Room({ game: 'street', rules: RULES, places: MOST, place: TABLE, pace, on: { news: heard, gone, trouble: yes => { if (trouble !== yes) { trouble = yes; warn(); } } } });
  }
  function byInvitation(number) {
    sit();
    returned = true;
    enter(() => room.join(number), problem => problem === 'offline' ? failed(() => byInvitation(number)) : typing(problem));
  }
  let again = null;
  function failed(retry) {
    again = retry;
    screen = 'failed';
    draw('#st-title', 'offline');
  }
  const leaveTo = why => { on = false; clock.stop(); short.stop(); clearTimeout(minder); room?.end(); room = null; back(why); };
  // The room is no longer there, or the others began another game without you.
  function gone() {
    if (screen !== 'end') return leaveTo('over');
    panel.querySelector('[data-st="more"]')?.remove();
    panel.querySelector('.wants').textContent = F.problems.started;
  }

  /* News from the room */

  // How often to look for news, and whether anybody is here in their turn.
  function pace() {
    if (!g || g.over || !room.view.in) return { every: g || Date.now() - touched > WAITED ? undefined : ROOM, here: true };
    if (playing(g) === me) return { every: 15_000, here: screen === 'question' || Date.now() - touched < IDLE };
    const { quiet } = room.view.seats.find(s => s.seat === playing(g)) ?? { quiet: 0 };
    return { every: quiet > SILENT ? OTHERS_TURN : Math.min(OTHERS_TURN, (SILENT + 1 - quiet) * 1000), here: true };
  }

  function heard(view) {
    if (!on) return;
    me = view.seat;
    if (view.in && view.luck === null) {
      g = null;
      for (const { seat, name } of view.seats) names[seat] = name;
      return wait_(view);
    }
    if (view.in && luck !== view.luck) { // a new game
      names = Object.fromEntries(view.seats.map(s => [s.seat, s.name]));
      g = deal(view.seats.map(s => s.seat), luck = view.luck);
      [now, news, done, last, extra, sending, busy, seated] = [structuredClone(g), [], 0, null, null, false, false, []];
      if (room.notes.luck !== luck) room.keep({ luck });
      const late = room.moves.length > 0;
      catchUp();
      if (late) { now = structuredClone(g); news = []; } // back after a while: straight to how it is now
      screen = null;
    } else if (g) catchUp();
    else return room.again(); // back when the others are already waiting for another game
    if (!view.in) return wants(view.seats);
    if (returned && g.away.includes(me) && !g.over) room.move(DO.back);
    returned = false;
    mind();
    run();
  }
  function catchUp() { while (done < room.moves.length) news.push(...follow(g, room.moves[done++])); }

  // The waiting room. Only what changed is said aloud.
  function wait_(view) {
    const here = view.seats.map(s => s.seat), before = seated, same = screen === 'waiting' && String([here, view.first]) === String([before, host]);
    [seated, host] = [here, view.first];
    if (same) return;
    touched = Date.now();
    const focused = screen === 'waiting' ? document.activeElement?.dataset?.st : null, first = screen !== 'waiting';
    const came = here.filter(s => !before.includes(s) && s !== me), went = before.filter(s => !here.includes(s));
    screen = 'waiting';
    draw(first ? '#st-title' : focused ? `[data-st="${focused}"]` : null);
    if (!first) panel.querySelector('[role="status"]:not(.trouble)').textContent = [...came.map(s => F.came(names[s])), ...went.map(s => F.went(names[s]))].join(' ');
  }
  function wants(seats) {
    const line = panel.querySelector('.wants'), text = seats.length ? F.wants(seats.map(s => s.name)) : '';
    if (line && line.textContent !== text) line.textContent = text;
  }

  // Plays for whoever is not there. If the first player at the table does not do it, the next one does.
  function mind() {
    clearTimeout(minder);
    const turn = playing(g);
    if (turn === null || turn === me || g.away.includes(me)) return;
    const { quiet } = room.view.seats.find(s => s.seat === turn) ?? { quiet: 9999 }, at = g.turn;
    if (quiet <= SILENT) return;
    const place = g.order.filter(s => s !== g.ana && s !== turn && !g.away.includes(s)).sort().indexOf(me);
    minder = setTimeout(() => room?.move(DO.playFor + turn, { still: () => g.turn === at }), TAKE + place * OTHERS);
  }

  /* Showing what happened, one thing after the other */

  // Your own answer stays on the screen for as long as you want to look at it.
  const held = () => !on || !g || screen === 'verdict' || screen === 'away' && !g.over || screen === 'question' && !news.some(e => e.how === 'auto' && e.who === me);

  async function run() {
    if (busy || held()) return;
    busy = true;
    const mine = room;
    try {
      while (news.length && on && room === mine && !held()) {
        if (news.length > LONG) { now = news.shift().game; continue; }
        await tell(news.shift());
      }
    } finally { if (room === mine) busy = false; }
    if (on && room === mine && !held()) settle();
  }

  // What to do now that there is nothing more to show.
  function settle() {
    now = structuredClone(g);
    const turn = playing(g);
    if (g.over) {
      if (screen === 'end') return;
      room.keep({ ...room.notes, question: null, over: true });
      screen = 'end';
      draw();
      if (!room.view.in) wants(room.view.seats);
      return;
    }
    if (sending) return screen === 'rolling' ? null : show('sending');
    if (g.away.includes(me)) return show('away');
    if (turn !== me) return watch(F.turn(name(turn)), g.away.includes(turn) ? F.gone(name(turn)) : g.spot ? null : '');
    if (screen === 'watch') holdTaps(); // a tap meant for the small sum
    if (!g.spot) return show('ready', '[data-st="roll"]');
    const { question, sent } = room.notes;
    if (sent?.turn === g.turn) { // the page was closed before the answer got through
      send(sent.what);
      return show('sending');
    }
    if (question?.turn !== g.turn || !exists(question)) return show('offer');
    screen = 'question';
    begin(question, Date.now());
    room.keep();
    draw('.answer');
    clock.run(panel, question, band(), () => answer(null));
  }
  function show(what, focus) {
    if (screen === what) return drawBar();
    touched = Date.now();
    screen = what;
    draw(focus);
  }

  // The screen of whoever waits: what is happening above, and a small sum below. text: null keeps what is there about the throw.
  function watch(heads, text = '', view = street(now)) {
    if (screen !== 'watch') {
      screen = 'watch';
      draw(null);
      extra = null; // the clock of the last one went on meanwhile
      panel.querySelector('.now').innerHTML = `<div class="news" role="status">${title(heads)}<p></p></div>`;
      $('#st-title').focus({ focusVisible: false, preventScroll: true });
    } else drawBar();
    if (text === null) [heads, text] = doing();
    const box = panel.querySelector('.now');
    if ($('#st-title').innerHTML !== heads) $('#st-title').innerHTML = heads;
    box.querySelector('p').innerHTML = text;
    box.querySelector('.owners')?.remove();
    box.insertAdjacentHTML('beforeend', owners());
    if (view) look(view);
    small();
  }
  const payee = owner => owner === me ? null : F.payee(name(owner));
  function doing() {
    const { plot, what, pay } = now.spot, who = playing(now);
    return [who === now.ana ? F.turn(null) : F.sum(name(who)), what === 'buy' ? F.ifBuys(shopAt(plot)) : F.ifEarns(pay, who === now.ana ? 0 : feeOf(now), payee(now.owners[plot]))];
  }

  async function tell(event) {
    const { kind, who, game } = event, before = now, mine = who === me;
    now = game;
    if (kind === 'bonus' || kind === 'away' || kind === 'back') return;
    if (kind === 'roll') {
      const { die, from } = game.spot;
      if (mine && screen !== 'rolling') watch(F.away, '', null);
      else if (!mine) watch(F.turn(name(who)), before.away.includes(who) || game.away.includes(who) ? F.gone(name(who)) : '', null);
      const state = street(game).state, onLand = () => { if (screen === 'rolling' || screen === 'watch') $('#st-title').innerHTML = F.rolled(die); };
      document.querySelector('meta[name="theme-color"]').content = SKY.street;
      const there = await stage.roll({ ...state, at: game.places[who] }, { who, from, die }, onLand);
      if (there && !mine && screen === 'watch' && who !== game.ana && !game.away.includes(who)) watch(...doing(), null);
      return;
    }
    const { plot, what, how, done: right, got, visit, fee, owner } = event, id = shopAt(plot);
    if (mine && how !== 'auto') return; // you have already seen it
    const heads = right ? (what === 'buy' ? F.bought(name(who), id) : F.earned(name(who), got)) : how === 'pass' || how === 'ana' || how === 'auto' ? F.passed(name(who)) : F.missed(name(who));
    watch(heads, fee ? F.paid(fee, payee(owner)) : visit && owner === me ? F.visit(id, visit) : '', street({ ...game, spot: before.spot }, { fresh: right && what === 'buy' ? plot : null }));
    await wait(calm() ? READ * 1.3 : READ);
  }

  /* The small sums while you wait */

  function small() {
    const box = panel.querySelector('.while');
    if (extra?.choice !== undefined && extra.turn !== g.turn) {
      const more = extra.at + TOLD - Date.now();
      if (more > 0) { setTimeout(() => { if (on && screen === 'watch') small(); }, more); return; }
      extra = null;
    }
    if (!extra && !g.over && mayHelp(g, me) && playing(g) !== me) extra = { question: quickSum(band()) };
    if (!extra) { box.innerHTML = ''; short.stop(); return; }
    if (box.firstElementChild && box.dataset.sum === String(extra.question.args) && box.dataset.told === String(extra.choice !== undefined)) return;
    const { question, choice } = extra, told = choice !== undefined, right = choice === question.right, [sum] = steps(question, format);
    box.dataset.sum = String(question.args);
    box.dataset.told = String(told);
    box.innerHTML = told
      ? `<p class="verdict ${right ? 'good' : 'bad'}" role="status">${right ? `${F.gained(BONUS)}${plus({ right })}` : `${opening(choice, { right })}<b>${sum}</b>`}</p>`
      : `<h3>${F.while} <b>${sum.split(' = ')[0]}</b></h3><span class="soft">${F.worth(BONUS)}</span>${clockRow()}${answers(question)}`;
    if (told) return short.stop();
    begin(question, Date.now());
    short.run(box, question, band(), () => solve(null));
  }
  function solve(choice) {
    if (!extra || extra.choice !== undefined) return;
    if (left(extra.question, band(), Date.now()) <= 0) choice = null;
    Object.assign(extra, { choice, turn: g.turn, at: Date.now() });
    if (choice === extra.question.right) {
      rightAnswer();
      room.move(DO.bonus, { quietly: true, still: () => mayHelp(g, me) });
    }
    const inside = panel.querySelector('.while').contains(document.activeElement);
    small();
    if (inside) $('#st-title').focus({ focusVisible: false, preventScroll: true });
  }

  /* What you do */

  // Until the database has the move, nothing else can be done with it.
  async function send(what) {
    const mine = room, at = g.turn;
    sending = true;
    await room.move(what, { still: () => playing(g) === me && g.turn === at });
    if (room !== mine) return;
    sending = false;
    run();
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { question } = room.notes, { spot } = now;
    if (left(question, band(), Date.now()) <= 0) choice = null;
    const result = { right: choice === question.right, correct: question.right };
    last = { question, choice, result, fee: result.right ? 0 : feeOf(now), spot, shops: [...now.owners] };
    const missed = room.notes.missed ?? [], { kind, args } = question, sent = { turn: g.turn, what: result.right ? DO.right : DO.wrong };
    room.keep({ ...room.notes, sent, question: null, missed: result.right || missed.some(m => m.kind === kind && String(m.args) === String(args)) ? missed : [...missed, { kind, args }] });
    if (result.right) rightAnswer();
    screen = 'verdict';
    draw('.foot .btn');
    send(sent.what);
  }

  async function invite(button) {
    const text = F.message(code()), url = new URL(`${T.path}#join-${room.code}`, site).href;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); } catch {
      const box = document.createElement('textarea');
      box.value = `${text} ${url}`;
      document.body.append(box);
      box.select();
      document.execCommand('copy');
      box.remove();
      button.focus();
    }
    button.textContent = panel.querySelector('.unseen[role="status"]').textContent = F.copied;
  }

  const actions = {
    enter() {
      const digits = $('#st-code').value.replace(/\D/g, '');
      if (digits.length !== 6) return typing('none');
      byInvitation(+digits);
    },
    back: () => leaveTo(null),
    retry: () => again(),
    send: button => invite(button),
    start: button => { button.disabled = true; room.start(); },
    roll() {
      if (playing(g) !== me || g.spot || sending) return;
      screen = 'rolling';
      draw();
      send(DO.roll);
    },
    ask() {
      if (screen !== 'offer') return;
      // Harder in the second half. Never the same kind twice in a row.
      const question = makeSum(band(), now.round > ROUNDS / 2 ? 2 : 1, now.spot.what === 'build' ? 'site' : 'till', room.notes.kind ?? null);
      room.keep({ ...room.notes, question: { ...question, turn: g.turn }, kind: question.kind });
      settle();
    },
    pass() { if (screen === 'offer' && !sending) { screen = 'sending'; draw(); send(DO.pass); } },
    next() { screen = null; run(); },
    return() { screen = null; now = structuredClone(g); news = []; touched = Date.now(); room.move(DO.back); },
    more: button => { button.disabled = true; room.again(); },
    leave: () => api.leave(),
  };

  $('#street').addEventListener('submit', e => { e.preventDefault(); if (on) actions.enter(); });
  for (const sign of ['pointerdown', 'keydown']) $('#street').addEventListener(sign, () => { touched = Date.now(); }, { passive: true });

  const api = {
    get on() { return on; },
    // how: 'open' a room, 'code' to type one, 'resume' the one that was going on, or the number of an invitation.
    open(how) {
      on = true;
      if (Number.isInteger(how)) return byInvitation(how);
      sit();
      if (how === 'code') return typing();
      const start = () => { returned = true; enter(() => how === 'open' ? room.open() : room.resume(), problem => problem === 'offline' ? failed(start) : (how === 'resume' && room.forget(), leaveTo(how === 'resume' && ['none', 'started'].includes(problem) ? 'over' : problem))); };
      start();
    },
    tap(button) {
      if (button.dataset.choice) return screen === 'question' ? answer(+button.dataset.choice) : solve(+button.dataset.choice);
      actions[button.dataset.st]?.(button);
    },
    // Back to the home page: the seat is kept, and the game plays for you until you return.
    pause() {
      if (!on) return;
      on = false;
      clock.stop();
      short.stop();
      clearTimeout(minder);
      room?.pause();
      room?.end();
      room = null;
    },
    // Out of the game. The same invitation takes you back while it lasts.
    leave() {
      if (g?.over || !g) { const mine = room; mine?.leave(); mine?.forget(); return leaveTo(null); }
      room.leave();
      leaveTo('left');
    },
  };
  return api;
}
