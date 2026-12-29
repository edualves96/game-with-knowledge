// The parts of the page only the games need: icons, the screens of the games, the panel and the messages.
// They are added here so that the page itself is just the page. Loaded before anything else in js/main.js.

// Their look comes with the page but waits, so that it does not slow it down.
await Promise.all([...document.querySelectorAll('link[data-games]')].map(link => new Promise(done => {
  link.onload = link.onerror = done;
  link.media = 'all';
  if (link.sheet) done();
})));

document.body.insertAdjacentHTML('beforeend', `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-grain" viewBox="0 0 20 20"><path d="M10 19V7" stroke="#a87a1c" stroke-width="2" stroke-linecap="round"/><g fill="#f0b429"><ellipse cx="10" cy="4" rx="2.4" ry="3.6"/><ellipse cx="6.2" cy="8" rx="2.1" ry="3.4" transform="rotate(-32 6.2 8)"/><ellipse cx="13.8" cy="8" rx="2.1" ry="3.4" transform="rotate(32 13.8 8)"/><ellipse cx="6.4" cy="13" rx="2.1" ry="3.4" transform="rotate(-32 6.4 13)"/><ellipse cx="13.6" cy="13" rx="2.1" ry="3.4" transform="rotate(32 13.6 13)"/></g></symbol>
    <symbol id="i-timber" viewBox="0 0 20 20"><rect x="1" y="6" width="15" height="9" rx="4.5" fill="#9a6a3f"/><circle cx="14.5" cy="10.5" r="4.5" fill="#d9ad76"/><circle cx="14.5" cy="10.5" r="2" fill="none" stroke="#9a6a3f" stroke-width="1.2"/></symbol>
    <symbol id="i-stone" viewBox="0 0 20 20"><rect x="6" y="3" width="9" height="7" rx="1.5" fill="#aab3bb"/><rect x="1.5" y="10.5" width="8" height="7" rx="1.5" fill="#7e8a95"/><rect x="10.5" y="10.5" width="8" height="7" rx="1.5" fill="#98a3ad"/></symbol>
    <symbol id="i-soldier" viewBox="0 0 20 20"><path d="M3 2.5h14v7.5q0 5.5 -7 8.5q-7 -3 -7 -8.5z" fill="#2f7fc1"/><path d="M10 2.5h7v7.5q0 5.5 -7 8.5z" fill="#26689f"/><path d="M10 5v10M5.8 8.6h8.4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></symbol>
    <symbol id="i-star" viewBox="0 0 20 20"><path d="M10 1.6l2.5 5.400 5.900 .7-4.400 4 1.200 5.900-5.200-3-5.200 3 1.200-5.900-4.400-4 5.900-.7z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
    <symbol id="i-coin" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.2" fill="#d99a1b"/><circle cx="10" cy="9.2" r="8" fill="#ffc531"/><rect x="7" y="6.2" width="6" height="6" rx="1" fill="#d99a1b"/></symbol>
  </svg>

  <main id="game">
    <header id="hud">
      <div id="agebar">
        <h1 id="age" tabindex="-1"></h1>
        <button id="menu" class="square"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
      </div>
      <ul id="stock"></ul>
    </header>
    <svg id="town" role="group" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"></svg>
    <button id="goal"></button>
  </main>

  ${[['football', 'fb'], ['postcards', 'pc'], ['street', 'st'], ['island', 'is'], ['footprint', 'fp'], ['express', 'ex'], ['whales', 'wh'], ['lighthouse', 'lh']].map(([game, short]) => `<main id="${game}" class="play">
    <div id="${short}-stage" class="play-stage"></div>
    <header id="${short}-bar" class="play-bar"></header>
    <div id="${short}-free" class="play-free"></div>
    <section id="${short}-panel" class="play-panel"></section>
  </main>`).join('\n  ')}

  <dialog id="sheet" aria-labelledby="sheet-title"></dialog>
  <div id="toasts" role="status" aria-live="polite"></div>`);
