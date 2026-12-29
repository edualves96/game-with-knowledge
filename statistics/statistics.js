// The statistics page: only for whoever has the secret code made by database/statistics.sql.
// The numbers are totals for each day. Nothing here, or in the database, is about a single person.
// It stands alone, without the scripts of the games: a device can still have those from an older release.

const WORDS = {
  en: {
    html: 'en', locale: 'en-GB', app: 'Game With Knowledge', home: '../', other: 'Português',
    title: 'Statistics', enter: 'This page is only for the people who make the games.',
    code: 'Secret code', open: 'Open', wrong: 'That is not the code. Check that you copied all of it.',
    failed: 'The database is not answering right now. Try again in a few minutes.', again: 'Try again', loading: 'Getting the numbers…',
    range: 'Period', ranges: { 7: '7 days', 30: '30 days', 90: '90 days', 365: '1 year' },
    visits: 'Visits', inRange: (n, one) => `${one ? 'visit' : 'visits'} in the last ${n === 365 ? 'year' : `${n} days`}`, today: 'Visits today', ever: day => `Visits since ${day}`,
    players: 'Players in the ranking', answers: 'Their right answers',
    perDay: 'Visits per day', perWeek: 'Visits per week', week: day => `Week of ${day}`, best: (n, day) => `Best: ${n}, ${day}.`,
    chart: 'Use the left and right arrows to read each value.', table: 'See as a table', day: 'Day', from: 'Week starting',
    none: 'No visits yet. They start counting when someone opens the site.', nothing: 'Nothing yet.', rest: n => `${n} more`,
    lists: { zone: 'Countries', source: 'Where they came from', device: 'Devices', page: 'First page', language: 'Language of the page', game: 'Games opened' },
    values: {
      device: { phone: 'Phone', tablet: 'Tablet', computer: 'Computer' }, language: { pt: 'Portuguese', en: 'English' },
      source: { direct: 'Typed or saved address, or an app', app: 'The installed game', google: 'Google', bing: 'Bing', search: 'Other search engines', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', tiktok: 'TikTok', reddit: 'Reddit', x: 'X', github: 'GitHub', other: 'Other sites' },
      page: { home: 'Home', town: 'How to play: Age of Quests', football: 'How to play: Tactical Knowledge', postcards: 'How to play: Postcard Trail', street: 'How to play: Sum Street', island: 'How to play: Isle of Answers', footprint: 'How to play: Mystery Footprint', express: 'How to play: History Express', whales: 'How to play: Times Table Ahoy', lighthouse: 'How to play: Word Lighthouse', learn: 'Educational games', teachers: 'For teachers', questions: 'Questions and answers', about: 'About us', privacy: 'Privacy', other: 'Other pages' },
      game: { town: 'Age of Quests', football: 'Tactical Knowledge', postcards: 'Postcard Trail', street: 'Sum Street', island: 'Isle of Answers', footprint: 'Mystery Footprint', express: 'History Express', whales: 'Times Table Ahoy', lighthouse: 'Word Lighthouse' },
    },
    unknown: 'Unknown',
    games: {
      title: 'Game by game', about: period => `The big number is how many times each game was opened ${period}. Open one to see it day by day.`, since: day => `Questions and time count since ${day}.`,
      period: n => `in the last ${n === 365 ? 'year' : `${n} days`}`, minutes: n => `${n} min each time`, right: (percent, n, one) => `${percent}% right in ${n} ${one ? 'question' : 'questions'}`,
      friends: (n, one) => `${n} ${one ? 'game' : 'games'} with friends`, reports: (n, one) => `${n} ${one ? 'report' : 'reports'} to look at`, perDay: 'Times opened per day', perWeek: 'Times opened per week', times: 'Times opened',
    },
    reports: {
      title: 'Problems and ideas', none: 'Nothing to look at right now. What people write in the menu of a game or in “About us” shows up here.', site: 'About us', kinds: { question: 'A question', look: 'A picture', broken: 'It does not work', other: 'Something else', idea: 'An idea' },
      saw: 'Last question they saw:', solved: 'Solved', done: 'Done with it', ask: 'Erase this one for good?', erase: 'Erase', stay: 'Keep', failed: 'It was not erased. Try again in a few minutes.', more: n => `Show ${n} more`, kept: 'They are erased after 180 days, even if nobody deals with them.',
    },
    about: 'A visit is someone arriving from outside the site who then taps, scrolls or types: robots only open the page. Reloading or going from page to page does not count. The country comes from the time zone of the device, so it can be wrong for someone who is travelling. Visits from this device are not counted while it remembers the code.',
    forget: 'Forget the code on this device',
  },
  pt: {
    html: 'pt-PT', locale: 'pt-PT', app: 'Joga com o Conhecimento', home: '../pt/', other: 'English',
    title: 'Estatísticas', enter: 'Esta página é só para quem faz os jogos.',
    code: 'Código secreto', open: 'Abrir', wrong: 'O código não é este. Confirma que o copiaste todo.',
    failed: 'A base de dados não está a responder. Tenta de novo daqui a uns minutos.', again: 'Tentar de novo', loading: 'A ir buscar os números…',
    range: 'Período', ranges: { 7: '7 dias', 30: '30 dias', 90: '90 dias', 365: '1 ano' },
    visits: 'Visitas', inRange: (n, one) => `${one ? 'visita' : 'visitas'} ${n === 365 ? 'no último ano' : `nos últimos ${n} dias`}`, today: 'Visitas hoje', ever: day => `Visitas desde ${day}`,
    players: 'Jogadores na classificação', answers: 'Respostas certas deles',
    perDay: 'Visitas por dia', perWeek: 'Visitas por semana', week: day => `Semana de ${day}`, best: (n, day) => `Máximo: ${n}, ${day}.`,
    chart: 'Usa as setas para a esquerda e para a direita para leres cada valor.', table: 'Ver em tabela', day: 'Dia', from: 'Semana que começa a',
    none: 'Ainda não há visitas. Começam a contar quando alguém abrir o site.', nothing: 'Ainda nada.', rest: n => `Mais ${n}`,
    lists: { zone: 'Países', source: 'De onde vieram', device: 'Dispositivos', page: 'Primeira página', language: 'Idioma da página', game: 'Jogos abertos' },
    values: {
      device: { phone: 'Telemóvel', tablet: 'Tablet', computer: 'Computador' }, language: { pt: 'Português', en: 'Inglês' },
      source: { direct: 'Endereço escrito ou guardado, ou uma app', app: 'O jogo instalado', google: 'Google', bing: 'Bing', search: 'Outros motores de busca', youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', tiktok: 'TikTok', reddit: 'Reddit', x: 'X', github: 'GitHub', other: 'Outros sites' },
      page: { home: 'Início', town: 'Como se joga: Era das Missões', football: 'Como se joga: Conhecimento Tático', postcards: 'Como se joga: Rota dos Postais', street: 'Como se joga: Rua das Contas', island: 'Como se joga: Ilha dos Saberes', footprint: 'Como se joga: Pegada Misteriosa', express: 'Como se joga: Comboio da História', whales: 'Como se joga: Tabuada à Vista', lighthouse: 'Como se joga: Farol das Palavras', learn: 'Jogos educativos', teachers: 'Para professores', questions: 'Perguntas e respostas', about: 'Sobre nós', privacy: 'Privacidade', other: 'Outras páginas' },
      game: { town: 'Era das Missões', football: 'Conhecimento Tático', postcards: 'Rota dos Postais', street: 'Rua das Contas', island: 'Ilha dos Saberes', footprint: 'Pegada Misteriosa', express: 'Comboio da História', whales: 'Tabuada à Vista', lighthouse: 'Farol das Palavras' },
    },
    unknown: 'Desconhecido',
    games: {
      title: 'Jogo a jogo', about: period => `O número grande é quantas vezes cada jogo foi aberto ${period}. Abre um para o veres dia a dia.`, since: day => `As perguntas e o tempo contam desde ${day}.`,
      period: n => n === 365 ? 'no último ano' : `nos últimos ${n} dias`, minutes: n => `${n} min de cada vez`, right: (percent, n, one) => `${percent}% certas em ${n} ${one ? 'pergunta' : 'perguntas'}`,
      friends: (n, one) => `${n} ${one ? 'jogo' : 'jogos'} com amigos`, reports: (n, one) => `${n} ${one ? 'aviso' : 'avisos'} por ver`, perDay: 'Vezes aberto por dia', perWeek: 'Vezes aberto por semana', times: 'Vezes aberto',
    },
    reports: {
      title: 'Avisos e ideias', none: 'Não há nada por ver. O que as pessoas escreverem no menu de um jogo ou em «Sobre nós» aparece aqui.', site: 'Sobre nós', kinds: { question: 'Uma pergunta', look: 'Uma imagem', broken: 'Não funciona', other: 'Outra coisa', idea: 'Uma ideia' },
      saw: 'Última pergunta que viu:', solved: 'Resolvido', done: 'Já tratei disto', ask: 'Apagar isto para sempre?', erase: 'Apagar', stay: 'Manter', failed: 'Não foi apagado. Tenta de novo daqui a uns minutos.', more: n => `Mostrar mais ${n}`, kept: 'São apagados ao fim de 180 dias, mesmo que ninguém trate deles.',
    },
    about: 'Uma visita é alguém que chega de fora do site e depois toca, desliza ou escreve: os robôs só abrem a página. Recarregar ou passar de página em página não conta. O país vem do fuso horário do dispositivo, por isso pode estar errado para quem anda em viagem. As visitas deste dispositivo não contam enquanto ele se lembrar do código.',
    forget: 'Esquecer o código neste dispositivo',
  },
};

const LANGUAGE = 'age-of-quests-language';
const OWNER = 'game-with-knowledge-statistics'; // js/visit.js does not count a device that has this
const kept = key => { try { return localStorage.getItem(key); } catch { return null; } };
const keep = (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* private mode: until the page is closed */ } };

let language = /^pt/i.test(kept(LANGUAGE) || navigator.language) ? 'pt' : 'en';
let code = kept(OWNER), days = 30;
let found = null; // the answer of the database, with the number of days it is about
let problem = ''; // or 'wrong' (the code), or 'failed' (the database)
let looking = null, shown = 5, erasing = null; // the game opened in the list, how many reports are on the page, and the one about to be erased

const root = document.querySelector('#site');
const W = () => WORDS[language];
const num = n => n.toLocaleString(W().locale);
const date = (day, style = { day: 'numeric', month: 'short' }) => new Date(`${day}T12:00:00Z`).toLocaleDateString(W().locale, { timeZone: 'UTC', ...style });
const long = { day: 'numeric', month: 'long', year: 'numeric' };

// el('p', { class: 'note' }, 'text', another). Text is always added as text, never as HTML.
function el(tag, attributes = {}, ...children) {
  const node = tag.startsWith('svg:') ? document.createElementNS('http://www.w3.org/2000/svg', tag.slice(4)) : document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) if (typeof value === 'function') node.addEventListener(name, value); else if (value !== false && value !== null) node.setAttribute(name, value === true ? '' : value);
  node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
  return node;
}

/* Countries. The browser knows which time zones each one has. */

let countries = null;
function countryOf(zone) {
  if (!countries) {
    countries = new Map();
    const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    for (const region of letters.flatMap(a => letters.map(b => a + b))) {
      const place = new Intl.Locale(`und-${region}`);
      if (place.region !== region || Intl.getCanonicalLocales(`und-${region}`)[0] !== `und-${region}`) continue; // an old name
      for (const z of place.getTimeZones?.() ?? place.timeZones ?? []) if (!countries.has(z)) countries.set(z, region);
    }
  }
  if (!countries.size) return zone.includes('/') ? zone.split('/').at(-1).replaceAll('_', ' ') : null; // an older browser: the city
  let known = zone;
  try { known = new Intl.DateTimeFormat('en', { timeZone: zone }).resolvedOptions().timeZone; } catch { /* not a zone */ }
  const region = countries.get(zone) ?? countries.get(known);
  return region ? new Intl.DisplayNames([W().locale], { type: 'region' }).of(region) : null;
}

/* The numbers */

const nextDay = (day, n = 1) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// One column for each day, or for each week when there are too many days to tell apart.
function columns(rows) {
  const times = Object.fromEntries(rows.map(d => [d.day, d.times])), all = [];
  for (let day = found.first; day <= found.today; day = nextDay(day)) all.push({ day, times: times[day] ?? 0 });
  if (found.days <= 90) return all;
  const weeks = [];
  for (let end = all.length; end > 0; end -= 7) {
    const week = all.slice(Math.max(0, end - 7), end);
    weeks.unshift({ day: week[0].day, times: week.reduce((sum, d) => sum + d.times, 0) });
  }
  return weeks;
}

function totals(what) {
  const sums = new Map();
  for (const t of found.totals) {
    if (t.what !== what) continue;
    const name = (what === 'zone' ? countryOf(t.value) : W().values[what][t.value]) ?? W().unknown;
    sums.set(name, (sums.get(name) ?? 0) + t.times);
  }
  return [...sums].map(([name, times]) => ({ name, times })).sort((a, b) => b.times - a.times || a.name.localeCompare(b.name));
}

/* Pieces of page */

const tile = (label, value) => el('div', { class: 'tile' }, el('dt', {}, label), el('dd', {}, value));

function ranked(what, most = 10) {
  const all = totals(what), top = all.slice(0, all.length > most + 1 ? most : all.length), rest = all.slice(top.length);
  if (rest.length) top.push({ name: W().rest(rest.length), times: rest.reduce((sum, t) => sum + t.times, 0) });
  const biggest = Math.max(1, ...top.map(t => t.times));
  return el('section', { class: 'panel' }, el('h2', {}, W().lists[what]), top.length
    ? el('ul', { class: 'bars' }, top.map(({ name, times }) => el('li', {}, el('span', {}, name), el('b', {}, num(times)), el('i', { style: `--part:${(times / biggest * 100).toFixed(1)}%`, 'aria-hidden': 'true' }))))
    : el('p', { class: 'soft' }, W().nothing));
}

// The next round number up, so that the lines of the chart have names easy to read.
function ceiling(n) {
  if (n <= 4) return 4;
  const unit = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 5, 10].map(k => k * unit).find(k => k >= n && k % 2 === 0) ?? 10 * unit;
}

function chart(data, weekly, about) {
  const name = d => weekly ? W().week(date(d.day)) : date(d.day, { weekday: 'short', day: 'numeric', month: 'short' });
  const best = data.reduce((a, b) => b.times > a.times ? b : a), top = ceiling(best.times);
  const height = 220, base = height - 26, left = num(top).length * 8 + 10, y = n => 8 + (base - 8) * (1 - n / top);
  const box = el('div', { class: 'chart' }), tip = el('p', { class: 'tip', hidden: true, 'aria-live': 'polite' });
  const svg = el('svg:svg', { height, role: 'img', tabindex: '0', 'aria-label': `${about}. ${W().best(num(best.times), name(best))} ${W().chart}` });
  let width = 0, slot = 0, at = -1;

  // Shows the value of one column, or of none.
  const point = i => {
    at = i;
    svg.querySelector('.here')?.remove();
    tip.hidden = i < 0;
    if (i < 0) return;
    const middle = left + slot * (i + .5), wide = Math.max(slot, 8);
    svg.prepend(el('svg:rect', { class: 'here', x: middle - wide / 2, y: 0, width: wide, height: base, rx: 4 }));
    tip.replaceChildren(el('b', {}, num(data[i].times)), ` ${name(data[i])}`);
    tip.style.left = `${Math.min(width - tip.offsetWidth, Math.max(0, middle - tip.offsetWidth / 2))}px`;
  };

  const column = ({ times }, i) => {
    if (!times) return null;
    const thick = Math.max(1, Math.min(24, slot - (slot > 5 ? 2 : slot > 2.5 ? 1 : 0))), a = left + slot * i + (slot - thick) / 2, b = a + thick, t = y(times), round = Math.min(4, thick / 2, base - t);
    return el('svg:path', { class: 'mark', d: `M${a} ${base}V${t + round}Q${a} ${t} ${a + round} ${t}H${b - round}Q${b} ${t} ${b} ${t + round}V${base}Z` });
  };

  new ResizeObserver(() => {
    if (!box.clientWidth || box.clientWidth === width) return;
    width = box.clientWidth;
    slot = (width - left) / data.length;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const dates = [[0, 'start', left], [Math.floor((data.length - 1) / 2), 'middle'], [data.length - 1, 'end', width]];
    svg.replaceChildren(
      ...[0, top / 2, top].flatMap(n => [el('svg:line', { x1: left, x2: width, y1: y(n), y2: y(n) }), el('svg:text', { x: left - 8, y: y(n) + 4, 'text-anchor': 'end' }, num(n))]),
      ...data.map(column).filter(Boolean),
      ...dates.map(([i, anchor, x = left + slot * (i + .5)]) => el('svg:text', { x, y: height - 6, 'text-anchor': anchor }, date(data[i].day))),
    );
    point(at);
  }).observe(box);

  const within = i => Math.min(data.length - 1, Math.max(0, i));
  const under = e => point(within(Math.floor((e.clientX - svg.getBoundingClientRect().left - left) / slot)));
  svg.addEventListener('pointermove', under);
  svg.addEventListener('pointerdown', under);
  svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') point(-1); });
  svg.addEventListener('focus', () => { if (at < 0 && svg.matches(':focus-visible')) point(data.length - 1); });
  svg.addEventListener('blur', () => point(-1));
  svg.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    point(within((at < 0 ? data.length : at) + step));
  });
  box.append(tip, svg);
  return box;
}

function table(data, weekly, heading) {
  return el('details', {}, el('summary', {}, W().table), el('table', {},
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, weekly ? W().from : W().day), el('th', { scope: 'col' }, heading))),
    el('tbody', {}, data.toReversed().map(d => el('tr', {}, el('th', { scope: 'row' }, date(d.day, long)), el('td', {}, num(d.times)))))));
}

// Each game in one line, from the most opened to the least, and its days inside.
function games(weekly) {
  const G = W().games, sum = (what, game) => found.totals.find(t => t.what === what && t.value === game)?.times ?? 0;
  const list = Object.entries(W().values.game).map(([id, name]) => ({ id, name, times: sum('game', id) })).sort((a, b) => b.times - a.times || a.name.localeCompare(b.name));
  const biggest = Math.max(1, list[0].times);
  const facts = id => {
    const asked = sum('asked', id), friends = sum('friends', id), told = found.reports.filter(r => r.game === id).length;
    const since = found.games.reduce((n, [day, game, times]) => n + (game === id && day >= found.played ? times : 0), 0), minutes = since ? sum('seconds', id) / 60 / since : 0; // the time is counted since a later day
    return [minutes > 0 && G.minutes(minutes < 1 ? '< 1' : num(Math.round(minutes))), asked > 0 && G.right(Math.min(100, Math.round(sum('correct', id) / asked * 100)), num(asked), asked === 1),
      friends > 0 && G.friends(num(friends), friends === 1), told > 0 && G.reports(num(told), told === 1)].filter(Boolean).join(' · ');
  };
  return el('section', { class: 'panel' }, el('h2', {}, G.title), el('p', { class: 'soft' }, G.about(G.period(found.days)), found.played && ` ${G.since(date(found.played, long))}`),
    list.map(({ id, name, times }) => {
      const data = columns(found.games.filter(([, game]) => game === id).map(([day, , n]) => ({ day, times: n }))), about = weekly ? G.perWeek : G.perDay;
      return el('details', { class: 'one', open: looking === id, toggle: e => { if (e.target.open) looking = id; else if (looking === id) looking = null; } },
        el('summary', {}, el('span', {}, name), el('b', {}, num(times)), times > 0 && el('i', { style: `--part:${(times / biggest * 100).toFixed(1)}%`, 'aria-hidden': 'true' }), el('small', {}, facts(id))),
        el('div', { class: 'days' }, times ? [el('h3', {}, about), chart(data, weekly, `${name}. ${about}`), table(data, weekly, G.times)] : el('p', { class: 'soft' }, W().nothing)));
    }));
}

// What people wrote about problems, from the newest to the oldest. They are other people's words: only ever text.
function reports() {
  const R = W().reports, all = found.reports, when = at => new Date(at).toLocaleString(W().locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return el('section', { class: 'panel', id: 'reports' }, el('h2', { tabindex: '-1' }, all.length ? `${R.title} (${num(all.length)})` : R.title),
    all.length ? el('ul', { class: 'reports' }, all.slice(0, shown).map(r => el('li', {},
      el('p', { class: 'which' }, el('b', {}, r.game === 'site' ? R.site : W().values.game[r.game] ?? r.game), ` · ${R.kinds[r.kind] ?? r.kind}`),
      el('p', { class: 'wrote', lang: r.language === 'pt' ? 'pt-PT' : 'en' }, r.words),
      r.question && el('p', { class: 'soft' }, `${R.saw} `, el('q', { lang: r.language === 'pt' ? 'pt-PT' : 'en' }, r.question)),
      el('p', { class: 'soft' }, [when(r.at), W().values.language[r.language], r.device].filter(Boolean).join(' · ')),
      erasing?.id === r.id
        ? el('div', { class: 'sure', role: 'group', 'aria-label': R.ask }, el('p', { role: erasing.failed ? 'alert' : null }, erasing.failed ? R.failed : R.ask),
          el('button', { class: 'btn quiet', click: () => { erasing = null; draw(`[data-report="${r.id}"]`); } }, R.stay), el('button', { class: 'btn', id: 'erase', click: e => erase(r.id, e.target) }, R.erase))
        : el('button', { class: 'btn quiet', 'data-report': r.id, click: () => { erasing = { id: r.id }; draw('#erase'); } }, r.kind === 'idea' ? R.done : R.solved))))
      : el('p', { class: 'soft' }, R.none),
    all.length > shown && el('button', { class: 'btn quiet', click: () => { const next = all[shown].id; shown += 20; draw(`[data-report="${next}"]`); } }, R.more(num(Math.min(20, all.length - shown)))),
    all.length > 0 && el('p', { class: 'soft' }, R.kept));
}
async function erase(id, button) {
  button.disabled = true;
  const done = await ask('solve_report', { code, report: id }).catch(() => false);
  if (!found) return; // the code was forgotten meanwhile
  if (done) found.reports = found.reports.filter(r => r.id !== id);
  erasing = done ? null : { id, failed: true };
  draw(done ? '#reports h2' : '#erase');
}

function numbers() {
  const data = columns(found.daily), weekly = found.days > 90, sum = data.reduce((n, d) => n + d.times, 0), today = found.daily.find(d => d.day === found.today)?.times ?? 0;
  return [
    el('dl', { class: 'tiles' }, tile(W().today, num(today)), found.since && tile(W().ever(date(found.since, long)), num(found.ever)),
      tile(W().players, num(found.players)), tile(W().answers, num(found.answers))),
    found.reports && reports(),
    el('fieldset', { class: 'ranges' }, el('legend', { class: 'unseen' }, W().range), Object.entries(W().ranges).map(([n, text]) =>
      el('label', {}, el('input', { type: 'radio', name: 'days', value: n, checked: +n === found.days, change: () => { days = +n; load(`[value="${n}"]`); } }), el('span', {}, text)))),
    problem && el('p', { class: 'notice', role: 'alert' }, W()[problem]),
    el('section', { class: 'panel' }, el('h2', {}, weekly ? W().perWeek : W().perDay), sum
      ? [el('p', { class: 'total' }, el('b', {}, num(sum)), ' ', el('span', {}, W().inRange(found.days, sum === 1))), chart(data, weekly, weekly ? W().perWeek : W().perDay), table(data, weekly, W().visits)]
      : el('p', { class: 'soft' }, found.since ? W().nothing : W().none)),
    found.games && games(weekly),
    el('div', { class: 'lists' }, ['zone', 'source', 'device', 'page', 'language', ...found.games ? [] : ['game']].map(what => ranked(what))),
    el('p', { class: 'about' }, W().about),
    el('button', { class: 'btn quiet', click: () => { keep(OWNER, null); code = found = null; problem = ''; draw('input'); } }, W().forget),
  ];
}

/* The page */

const form = () => el('form', { submit: e => { e.preventDefault(); code = new FormData(e.target).get('code').trim(); if (code) load('h1'); } },
  el('label', { for: 'code' }, W().code),
  el('input', { id: 'code', name: 'code', type: 'password', autocomplete: 'current-password', required: true, 'aria-describedby': problem && 'problem' }),
  el('button', { class: 'btn' }, W().open));

// Before there are numbers: the question for the code, or how it is going.
function waiting() {
  if (code && !problem) return el('p', { role: 'status' }, W().loading);
  return [problem === 'failed' ? null : form(), problem && el('p', { id: 'problem', class: 'notice', role: 'alert' }, W()[problem]),
    problem === 'failed' && el('button', { class: 'btn', click: () => load('h1') }, W().again)];
}

function draw(focus) {
  document.documentElement.lang = W().html;
  document.title = `${W().title} | ${W().app}`;
  root.replaceChildren(
    el('header', { class: 'topbar' }, el('a', { class: 'brand', href: W().home }, el('img', { src: '../icons/icon-192.png', alt: '', width: 40, height: 40 }), W().app),
      el('button', { class: 'language', lang: language === 'pt' ? 'en' : 'pt-PT', click: () => { language = language === 'pt' ? 'en' : 'pt'; draw('.language'); } }, W().other)),
    el('main', {}, el('div', { class: 'sky short' }, el('h1', { tabindex: '-1' }, W().title), !found && el('p', {}, W().enter)),
      el('div', { class: 'beach' }, el('div', { class: 'wide' }, found ? numbers() : waiting()))),
  );
  if (focus) (root.querySelector(focus) ?? root.querySelector('h1')).focus();
}

const { url, key } = document.body.dataset;
async function ask(what, details) {
  const response = await fetch(`${url}/rest/v1/rpc/${what}`, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(details),
    referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`The database answered ${response.status}`);
  return response.json();
}

let last = 0;
async function load(focus) {
  const turn = ++last, asked = days;
  problem = '';
  if (found) root.querySelector('.beach').classList.add('waiting'); else draw();
  let answer = null;
  try {
    answer = await ask('show_statistics', { code, days: asked });
    if (!answer) problem = 'wrong';
  } catch { problem = 'failed'; }
  if (turn !== last) return; // another period was chosen meanwhile
  if (answer) { keep(OWNER, code); found = { ...answer, days: asked }; }
  if (problem === 'wrong') { keep(OWNER, null); code = found = null; }
  if (problem === 'failed' && found) days = found.days;
  draw(problem === 'wrong' ? 'input' : problem ? '.btn:not(.quiet), [name="days"]:checked' : focus);
}

if (code) load(); else draw();
