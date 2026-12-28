// The live line between the devices of one room, on Supabase Realtime (https://supabase.com/docs/guides/realtime/protocol).
// All it ever says is "look again": what happened is always asked to the database. If the line cannot be opened, as in some
// schools and companies, the room looks for news more often instead (js/together/room.js).

import { DATABASE } from '../config.js';

const BEAT = 25_000, AGAIN = [1000, 2000, 5000, 10_000]; // milliseconds: the line closes without a beat, and how long to wait before another try

export class Line {
  // name: of the line, known only to whoever is in the room. onNews: called when someone says something, with the word they said.
  constructor(name, onNews) {
    this.topic = `realtime:room:${name}`;
    this.onNews = onNews;
    this.tries = this.ref = 0;
    this.on = false;
    this.open();
  }

  open() {
    clearTimeout(this.later);
    let socket;
    try { socket = new WebSocket(`${DATABASE.url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${DATABASE.key}&vsn=1.0.0`); } catch { return; } // the browser does not allow it
    this.socket = socket;
    socket.onopen = () => {
      if (this.socket !== socket) return;
      this.send('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } });
      this.beat = setInterval(() => this.send('heartbeat', {}, 'phoenix'), BEAT);
    };
    socket.onmessage = ({ data }) => {
      if (this.socket !== socket) return;
      let word;
      try { word = JSON.parse(data); } catch { return; }
      if (word.topic !== this.topic) return;
      if (word.event === 'phx_reply' && word.payload?.status === 'ok' && !this.on) {
        this.on = true;
        this.tries = 0;
        this.onNews('open'); // something may have happened before
      } else if (word.event === 'broadcast') this.onNews(word.payload?.event);
      else if (word.event === 'phx_error' || word.event === 'phx_close' || word.payload?.status === 'error') socket.close();
    };
    socket.onclose = () => {
      if (this.socket !== socket) return;
      this.hangUp();
      this.later = setTimeout(() => this.open(), AGAIN[Math.min(this.tries++, AGAIN.length - 1)]);
    };
  }

  send(event, payload, topic = this.topic) {
    if (this.socket?.readyState === 1) this.socket.send(JSON.stringify({ topic, event, payload, ref: String(++this.ref), join_ref: topic === this.topic ? '1' : undefined }));
  }
  say(word) { if (this.on) this.send('broadcast', { type: 'broadcast', event: word, payload: {} }); }

  hangUp() {
    this.on = false;
    clearInterval(this.beat);
    this.socket = null;
  }
  close() {
    clearTimeout(this.later);
    const { socket } = this;
    this.hangUp();
    socket?.close();
  }
}
