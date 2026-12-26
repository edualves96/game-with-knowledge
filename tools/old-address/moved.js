// On every page of the old address. It goes to the same page at the new one, and takes along what the player had here.
// The saves go after the # of the address: the browser never sends that part to anyone, and js/arrive.js reads it there.
// They also stay here, as they were.
(function () {
  const { site, page } = document.currentScript.dataset; // the new address, and this page there
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const language = read('age-of-quests-language');

  const saves = {};
  for (const key of ['age-of-quests', 'tactical-knowledge', 'game-with-knowledge-player']) {
    try { const save = JSON.parse(read(key)); if (save) saves[key] = save; } catch { /* not a save */ }
  }
  // The plain address opens in the player's language, as it always did here.
  const path = page || (/^pt/i.test(language || navigator.language) ? 'pt/' : ''), home = path.startsWith('pt/') ? 'pt/' : '';
  const letters = text => btoa(Array.from(new TextEncoder().encode(text), n => String.fromCharCode(n)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  const carry = page !== 'statistics/' && (Object.keys(saves).length || (language && path === home));
  const to = carry ? `${site}${home}#moved=${letters(JSON.stringify(saves))}&to=${encodeURIComponent(path + location.hash)}` : site + path + location.hash;

  addEventListener('DOMContentLoaded', () => { document.querySelector('a').href = to; }); // for a browser that does not go by itself
  location.replace(to);
})();
