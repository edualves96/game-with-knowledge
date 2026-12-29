// The screens of a match of Tactical Knowledge with a friend: the side, the question, what happened and the end. Loaded when someone wants
// to play with a friend (js/football/game.js). The rules are in together.js. The waiting room, and all that is the same in other games, is
// in js/together/table.js. You both choose a side and answer at the same time, and the ball moves when you both have.

import { KITS, crest } from './art.js';
import { think } from './robot.js';
import { TABLE } from './save.js';
import { DO, HALF, MOST, RULES, STEPS, begin as deal, follow, isShot, ranking, rival, say } from './together.js';
import { Clock, begin, clockRow, holdTaps, left } from '../clock.js';
import { T } from '../i18n.js';
import { rightAnswer } from '../player.js';
import { exists, wording } from '../questions/index.js';
import { SILENT } from '../together/room.js';
import { createTable } from '../together/table.js';
import { $, answerList, esc, gameBar, menuButton, opening, plus, toast } from '../ui.js';

const EVERY = 6000;   // milliseconds between looks, in case the other device cannot tell this one that something happened
const IDLE = 45_000;  // milliseconds without touching anything until you no longer count as being here. The other one is waiting
const steps = { ours: STEPS, theirs: STEPS };

// solo: gives your own career, for the age range and for how you look, which nobody else is told. pitch: see pitch.js.
// offer: two questions of different subjects for this player. chosen: one of them was chosen, and counts as seen.
// back: returns to the first screen of the game, with a reason or not.
export function createFriends({ F, pitch, solo, offer, chosen, back }) {
  const W = T.football, panel = $('#fb-panel'), bar = $('#fb-bar'), clock = new Clock(), band = () => solo().band;
  let g = null, done = 0;     // the match with all the moves so far, and how many moves that is
  let screen = null;          // one of js/together/table.js, or choose, question, verdict or end
  let last = null;            // your last answer: { n, side, question, choice, right }. Sides as you see them
  let told = null;            // the last time the ball moved: { about, how, …, before, after }, as in together.js and where it was
  let room = null, me = null; // see js/together/room.js, and your seat

  const other = () => rival(g, me), name = () => table.name(other()), brief = () => table.brief(other(), g.seats);
  const waiting = () => screen === 'verdict' && !g.over && g.moment === last.n; // for the other to answer
  const here = () => screen === 'question' || waiting() || table.idle < IDLE;
  const mine = () => g.ball === me, move = () => isShot(g) ? 'shot' : 'pass';
  // The sides of the database are those of whoever attacks. Whoever defends sees them the other way round.
  const seen = (side, attacking) => attacking || side === null ? side : 1 - side;
  const position = () => ({ ball: mine() ? 'us' : 'them', step: g.step, facing: true, penalties: g.penalties, rival: other() });

  /* Panels */

  const count = n => told?.about === n && told.penalties || (n === g.moment && g.penalties) ? F.penalties : F.half(n < HALF ? 1 : 2, n % HALF + 1);
  const mate = () => g.answers[other()] ? F.answered(name()) : '';
  const stakes = () => F[mine() ? 'attack' : 'defend'][move()](name());

  function happened() {
    const { who, how, shot, closed, there, next } = told, attacking = who === me;
    const text = F[attacking ? 'mine' : 'theirs'][how](name(), ['stopped', 'missed'].includes(how) ? shot : closed, there);
    const after = g.over ? F.next.over : next === 'half' ? F.next.half(mine() ? null : name()) : next ? F.next.penalties : '';
    return `${text}${after ? ` ${after}` : ''}`;
  }

  const panels = {
    choose() {
      const { options } = room.notes.pick;
      return `<div class="line"><span class="soft">${count(g.moment)}</span></div>
        <h2 id="fb-title" tabindex="-1">${mine() ? isShot(g) ? W.whereShoot : W.whoPass : F.close[move()]}</h2>
        <div class="row sides">${options.map(({ cat }, side) =>
          `<button class="side" data-fb="side:${side}" data-cat="${cat}"><small>${W.sides[side]}</small><span class="subject">${T.categories[cat]}</span></button>`).join('')}</div>
        <p class="stakes">${stakes()}</p><p class="soft mate" role="status">${mate()}</p>`;
    },

    question() {
      const { question } = room.notes.ask;
      return `<div class="line"><span class="subject" data-cat="${question.cat}">${T.categories[question.cat]} <span class="soft">${(mine() ? W : F).moves[move()]}</span></span><span class="soft">${count(g.moment)}</span></div>
        ${clockRow()}<h2 id="fb-title">${esc(wording(question, T).q)}</h2>${answerList(question)}<p class="stakes">${stakes()}</p><p class="soft mate" role="status">${mate()}</p>`;
    },

    verdict() {
      const { question, choice, right } = last, result = { right, correct: question.right };
      return `<div class="line"><span class="subject" data-cat="${question.cat}">${T.categories[question.cat]}</span><span class="soft">${count(last.n)}</span></div>
        <p class="asked" id="fb-title" tabindex="-1">${esc(wording(question, T).q)}</p>${answerList(question, choice, result, true)}
        <p class="verdict ${right ? 'good' : 'bad'}" role="status">${right ? F.right : opening(choice, result)}${plus(result)}</p>
        <p class="mate" role="status">${waiting() ? F.thinking(name()) : happened()}</p>${onward()}`;
    },

    end() {
      const list = ranking(g), best = list.filter(p => p.first), right = list.reduce((sum, p) => sum + p.right, 0), missed = (room.notes.missed ?? []).filter(exists);
      return `<h2 class="title" id="fb-title" tabindex="-1">${best.length > 1 ? F.draw : best[0].seat === me ? F.youWon : F.whoWon(table.split(best[0].seat))}</h2>
        ${g.penalties ? `<p>${F.shootout(list[0].scored, list[1].scored)}</p>` : ''}
        <ol class="seats">${list.map(p => `<li>${table.chip(p.seat)}<b>${table.name(p.seat)}</b><span class="soft">${p.seat === me ? `${F.you} · ` : ''}${F.did(p.goals, p.right)}</span></li>`).join('')}</ol>
        <p>${F.both(right, 2 * g.moment)}</p>
        ${missed.length ? `<h3>${F.learn}</h3><ul class="practise">${missed.map(q => { const { q: text, opts } = wording(q, T); return `<li><p>${esc(text)}</p><p>${esc(opts[q.right])}</p></li>`; }).join('')}</ul>` : ''}
        ${table.foot()}`;
    },
  };
  const onward = () => waiting() ? `<button class="btn" data-fb="next" disabled>${F.wait}</button>` : `<button class="btn" data-fb="next">${g.over ? F.end : F.onward}</button>`;

  /* Putting a screen up */

  function drawBar() {
    if (!g) { bar.innerHTML = gameBar('fb', W.title, screen === 'waiting' ? F.waiting : ''); return; }
    const [us, them] = [me, other()], spoken = W.score(F.you, g.goals[us], name(), g.goals[them]), kicks = g.penalties ? [g.scored[us], g.scored[them]] : null;
    bar.innerHTML = `<div class="score"><span class="team">${crest(KITS[us])}<b>${F.you}</b></span>
      <strong role="img" aria-label="${spoken}${kicks ? `, ${F.shootout(...kicks)}` : ''}">${g.goals[us]} – ${g.goals[them]}${kicks ? ` <small>(${kicks.join('–')})</small>` : ''}</strong>
      <span class="team away"><b>${brief()}</b>${crest(KITS[them])}</span></div>${menuButton('fb')}`;
  }
  function draw(focus = '#fb-title', inside = panels[screen]()) {
    clock.stop();
    drawBar();
    panel.innerHTML = `<div class="body">${inside}</div>`;
    panel.scrollTop = 0;
    table.warn();
    if (!g) pitch.gather(solo());
    if (focus) panel.querySelector(focus)?.focus({ focusVisible: false, preventScroll: true });
  }

  /* News from the room */

  const table = createTable({
    F, id: 'fb', root: '#football', game: 'football', rules: RULES, places: MOST, place: TABLE, back, robot: { begin: deal, follow, think, band },
    on: {
      draw(what, inside, focus) { screen = what; draw(focus, inside); },
      clear() { [g, last, told, pitch.kits] = [null, null, null, null]; },
      deal(seats, luck) {
        ({ room, me } = table);
        [g, done, last, told, screen] = [deal(seats, luck), 0, null, null, null];
        pitch.kits = { ours: KITS[me], theirs: KITS[other()] };
      },
      news(returned) {
        const news = [];
        while (done < room.moves.length) {
          const before = position(), there = !!g.answers[other()], move = room.moves[done++], events = follow(g, move), moved = events.find(e => e.kind === 'moment');
          if (moved) told = { ...moved, before, after: g.over ? null : position(), there: there || (move.seat === other() && events.some(e => e.kind === 'answer')) };
          news.push(...events);
        }
        if (!room.view.in) return;
        if ((returned || here()) && g.away.includes(me) && !g.over && !document.hidden) room.move(DO.back, { still: () => g.away.includes(me) });
        const seat = other(), needed = () => !g.over && !g.away.includes(seat) && !g.answers[seat];
        table.cover(needed() && table.quiet(seat) > SILENT ? seat : null, [me], DO.playFor + seat, needed);
        if (screen === null) return settle();
        if (news.length) show(news);
      },
      over: () => !g || g.over,
      ended: () => screen === 'end',
      stop: () => clock.stop(),
      pace: () => ({ every: EVERY, here: here() }),
    },
  });

  function show(news) {
    if (screen === 'end') return;
    for (const { kind, who } of news) if (who === other() && !g.over && F.news[kind]) toast(F.news[kind](name()));
    if (screen === 'verdict') return told?.about === last.n && news.some(e => e.kind === 'moment' && e.about === last.n) ? resolve() : undefined;
    if (told && news.some(e => e.kind === 'moment')) { // the match went on, because you were not there
      holdTaps();
      toast(F.meanwhile);
      return settle();
    }
    panel.querySelector('.mate').textContent = mate();
  }

  // Both have answered, and the ball moves.
  function resolve() {
    const button = panel.querySelector('[data-fb="next"]'), focused = document.activeElement?.id === 'fb-title';
    panel.querySelector('.mate').textContent = happened();
    button.outerHTML = onward();
    if (focused) panel.querySelector('[data-fb="next"]').focus({ focusVisible: false, preventScroll: true });
    drawBar();
    roll();
  }
  function roll() {
    const { who, how, shot, side, before, after } = told, attacking = who === me;
    const event = attacking ? { pass: 'pass', goal: 'goal', stopped: shot ? 'saved' : 'lost', missed: shot ? 'saved' : 'lost' }[how] : { pass: 'passed', goal: 'conceded', stopped: shot ? 'kept' : 'cut', missed: shot ? 'kept' : 'cut' }[how];
    pitch.play({ event, side: seen(side, attacking), before, after, steps, cheer: solo().look.cheer, words: { goal: W.goalShout } });
  }

  // Works out where the match is and shows it.
  function settle() {
    table.touch();
    const { sent, read } = room.notes;
    if (!g.over && sent?.n === g.moment) { // you have already answered: the page was closed meanwhile, or the answer did not get through
      if (!g.answers[me]) send(sent);
      return judge(sent);
    }
    if (sent && read !== sent.n && told?.about === sent.n && exists(sent.question)) return judge(sent); // you have not seen how it ended
    if (g.over) return finish();
    const n = g.moment;
    if (room.notes.ask?.n !== n || !exists(room.notes.ask.question)) {
      if (room.notes.pick?.n !== n || !room.notes.pick.options.every(exists)) room.keep({ ...room.notes, ask: null, pick: { n, options: offer() } });
      screen = 'choose';
      draw();
      pitch.show(solo(), position(), steps);
      return pitch.offer({ ...position(), options: room.notes.pick.options }, steps, isShot(g));
    }
    const { question } = room.notes.ask;
    begin(question, Date.now());
    room.keep();
    screen = 'question';
    draw('.answer');
    pitch.show(solo(), position(), steps);
    clock.run(panel, question, band(), () => answer(null));
  }
  function finish() {
    room.keep({ ...room.notes, ask: null, pick: null, over: true });
    $('#toasts').replaceChildren();
    screen = 'end';
    draw();
    if (ranking(g).find(p => p.seat === me).first) pitch.celebrate(solo(), solo().look.cheer); else pitch.gather(solo());
    table.wants();
  }

  /* Playing */

  function side(i) {
    if (screen !== 'choose') return;
    const question = room.notes.pick.options[i];
    chosen(question);
    room.keep({ ...room.notes, ask: { n: g.moment, side: i, question } });
    settle();
  }

  const send = ({ n, side, right }) => room.move(say(n, seen(side, mine()), right), { still: () => !g.over && g.moment === n && !g.answers[me] });

  function judge(sent) {
    last = sent;
    screen = 'verdict';
    draw(waiting() ? '#fb-title' : '[data-fb="next"]');
    pitch.show(solo(), waiting() ? position() : told.before, steps);
    if (!waiting()) roll();
  }

  // choice: null when the time ran out.
  function answer(choice) {
    if (screen !== 'question') return;
    const { ask: { n, side, question }, missed = [] } = room.notes;
    if (left(question, band(), Date.now()) <= 0) choice = null;
    const right = choice === question.right, sent = { n, side, question, choice, right };
    room.keep({ ...room.notes, sent, ask: null, pick: null, missed: right ? missed : [...missed, question] });
    if (right) rightAnswer();
    send(sent);
    judge(sent);
  }

  const actions = {
    side: i => side(+i),
    next() {
      room.keep({ ...room.notes, read: last.n });
      settle();
    },
  };

  return {
    get on() { return table.on; },
    get home() { return table.home; },
    open: how => table.open(how),
    pause: () => table.pause(),
    leave: () => table.leave(),
    tap(button) {
      if (button.dataset.room) return table.tap(button);
      if (button.dataset.choice) return answer(+button.dataset.choice);
      const [action, ...args] = (button.dataset.fb ?? '').split(':');
      actions[action]?.(...args);
    },
  };
}
