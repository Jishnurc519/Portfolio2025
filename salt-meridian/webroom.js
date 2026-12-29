// Salt Meridian on its own website: friends connect directly, phone to phone, over WebRTC (PeerJS finds them for each other).
// One phone in the room passes everyone's messages on. If it vanishes, the others elect a new one by themselves.
// Two public message relays run alongside, over the same kind of connection as any web page. Some mobile networks refuse direct
// phone to phone links; there the relays carry the game instead. They also keep it going while a direct link is being repaired.
// Offers the same small interface the game uses inside Claude: join, presence, peers, onPeers, leave.
window.SITE = true;
{
  const m = location.hash.match(/^#join-([A-Za-z0-9]{5})$/); if (m) window.INVITE = m[1].toUpperCase();
  const me = 'p' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join(''), wait = ms => new Promise(r => setTimeout(r, ms)), OPT = window.PEER_OPTIONS || { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }], iceCandidatePoolSize: 1, sdpSemantics: 'unified-plan' } }, SLOTS = 3;
  const RELAYS = window.RELAYS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], enc = new TextEncoder(), dec = new TextDecoder();
  class Bus { // the smallest useful MQTT client: join one topic, send, receive, come back by itself
    constructor(topic, on) { Object.assign(this, { topic, on, dead: false, L: RELAYS.map(u => ({ u, ok: false, back: 500, at: 0 })) }); for (const l of this.L) this.open(l); this.timer = setInterval(() => this.look(), 1500); }
    get ok() { return this.L.some(l => l.ok); }
    get fresh() { const t = performance.now(); return this.L.some(l => l.ok && t - l.at < 3600); }
    get was() { return this.L.some(l => l.was); }
    frame(h, ...parts) { const n = parts.reduce((a, p) => a + p.length, 0), b = [h]; let x = n; do { let d = x % 128; x = x / 128 | 0; if (x) d |= 128; b.push(d); } while (x); const o = new Uint8Array(b.length + n); o.set(b); let i = b.length; for (const p of parts) { o.set(p, i); i += p.length; } return o; }
    str(t) { const b = enc.encode(t), o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; }
    open(l) { if (this.dead) return; let w; l.wait = 0; l.at = performance.now(); try { w = l.w = new WebSocket(l.u, 'mqtt'); } catch (e) { return; } w.binaryType = 'arraybuffer'; let buf = new Uint8Array(0);
      const send = f => { try { w.send(f); } catch (e) {} };
      w.onopen = () => send(this.frame(0x10, this.str('MQTT'), new Uint8Array([4, 2, 0, 30]), this.str('sm' + me + (Math.random() * 1e6 | 0))));
      w.onmessage = e => { if (l.w !== w) return; l.at = performance.now(); const a = new Uint8Array(e.data); if (buf.length) { const j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); buf = j; } else buf = a;
        for (;;) { let n = 0, m = 1, i = 1, d; if (buf.length < 2) return; do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128); if (buf.length < i + n) return; const t = buf[0] >> 4, b = buf.subarray(i, i + n); buf = buf.slice(i + n);
          if (t === 2) { if (b[1]) { w.close(); return; } send(this.frame(0x82, new Uint8Array([0, 1]), this.str(this.topic), new Uint8Array([0]))); } else if (t === 9) { l.ok = l.was = true; l.back = 500; this.on(null); } else if (t === 3) { try { this.on(JSON.parse(dec.decode(b.subarray(2 + (b[0] << 8 | b[1]))))); } catch (x) {} } } };
      w.onclose = w.onerror = () => { if (l.w !== w) return; l.w = null; l.ok = false; if (!l.wait && !this.dead) { l.wait = 1; setTimeout(() => this.open(l), l.back = Math.min(8000, l.back * 1.7)); } }; }
    look() { const t = performance.now(), gap = t - (this.t0 || t); this.t0 = t; for (const l of this.L) if (l.w && gap > 5000) l.at = t - 4000; else if (l.w && t - l.at > 9000) { const w = l.w; try { w.close(); } catch (e) {} w.onclose(); } } // my own messages come back to me, so silence means the line is dead
    send(d) { const L = this.L.filter(l => l.ok && l.w.bufferedAmount < 6e4); if (!L.length) return false; const f = this.frame(0x30, this.str(this.topic), enc.encode(JSON.stringify(d))); for (const l of L) try { l.w.send(f); } catch (e) {} return true; }
    close() { this.dead = true; clearInterval(this.timer); for (const l of this.L) try { l.w?.close(); } catch (e) {} }
  }
  const open = id => new Promise((ok, no) => { const p = id ? new Peer(id, OPT) : new Peer(OPT); const t = setTimeout(() => { p.destroy(); no(new Error('timeout')); }, 12000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { clearTimeout(t); if (!p.open) { p.destroy(); no(e); } }); });
  function dial(p, id, ms) { return new Promise(ok => { let done = false; const c = p.connect(id, { reliable: true, serialization: 'json' }), end = v => { if (done) return; done = true; clearTimeout(t); p.off('error', bad); if (!v) try { c.close(); } catch (e) {} ok(v); }, bad = e => { if (e.type === 'peer-unavailable' && String(e.message).includes(id)) end(null); }, t = setTimeout(() => end(null), ms); p.on('error', bad); c.on('open', () => end(c)); c.on('close', () => end(null)); }); }
  class Room {
    constructor(name) { this.name = name; this.base = 'saltmeridian-' + name; this.mine = {}; this.seq = 0; this.all = new Map(); this.hs = new Set(); this.conns = new Set(); this.up = null; this.peer = null; this.slot = -1; this.dirty = true; this.dead = false; this.beat = 0; this.fs = new Set(); this.near = new Map(); this.far = new Map(); this.bus = new Bus('saltmeridian/' + name, d => { if (!d) { this.dirty = true; return; } if (d.p !== me) this.take(d, 'bus'); });
      this.timer = setInterval(() => this.pump(), 33); this.watch = setInterval(() => this.check(), 2500); document.addEventListener('visibilitychange', this.vis = () => this.wake()); }
    async start() { // whichever way in opens first is enough. The direct link keeps being tried behind it
      const direct = this.begin(); if (this.had0) return direct; this.had0 = true; let t; const bus = new Promise((ok, no) => { const t0 = performance.now(); t = setInterval(() => { if (this.bus.ok) ok(); else if (this.dead || performance.now() - t0 > 25000) no(new Error('offline')); }, 60); }); try { await Promise.any([direct, bus]); } catch (e) { throw e.errors?.[0] || e; } finally { clearInterval(t); } if (!this.peer) direct.catch(() => { if (!this.dead) setTimeout(() => this.again(), 6000); }); }
    async begin() { this.busy = true; let err; for (let i = 0; i < 4 && !this.dead; i++) { try { await this.link(); this.busy = false; this.dirty = true; return; } catch (e) { err = e; await wait(600 + Math.random() * 900); } } this.busy = false; throw err || new Error('offline'); }
    async link() { // find the phone that runs this room; if nobody does, run it here
      const p = await open(); if (this.dead) { p.destroy(); return; }
      const found = await new Promise(async ok => { let left = SLOTS; for (let n = 0; n < SLOTS; n++) dial(p, this.base + '-' + n, 6000).then(c => { if (c) ok([c, n]); else if (!--left) ok(null); }); });
      if (found) { this.client(p, ...found); return; }
      p.destroy(); for (let n = 0; n < SLOTS; n++) { try { const h = await open(this.base + '-' + n); this.hub(h, n); return; } catch (e) { if (e.type !== 'unavailable-id') throw e; const q = await open(), c = await dial(q, this.base + '-' + n, 4000); if (c) { this.client(q, c, n); return; } q.destroy(); } }
      throw new Error('busy'); }
    drop() { const p = this.peer; this.peer = this.up = null; this.conns.clear(); if (p) try { p.destroy(); } catch (e) {} }
    client(p, c, n) { this.drop(); this.peer = p; this.up = c; this.had = true; this.slot = n; this.heard = performance.now(); this.quick(c, d => { if (this.up === c) { this.heard = performance.now(); this.take(d, null); } }); c.on('data', d => { if (this.up === c) { this.heard = performance.now(); this.take(d, null); } }); const gone = () => { if (this.up === c && !this.dead) { this.up = null; this.again(); } }; c.on('close', gone); c.on('error', gone); this.dirty = true; }
    hub(p, n) { this.drop(); this.peer = p; this.slot = n; const add = c => c.on('open', () => { c.at = performance.now(); this.conns.add(c); this.quick(c, d => { c.at = performance.now(); if (d && typeof d.p === 'string') c.who = d.p; this.take(d, c); }); this.had = true; for (const [id, o] of this.all) if (o.pr) c.send({ p: id, s: o.s, pr: o.pr }); c.send({ p: me, s: this.seq, pr: this.mine }); c.on('data', d => { c.at = performance.now(); if (d && typeof d.p === 'string') c.who = d.p; this.take(d, c); }); const bye = () => { if (!this.conns.delete(c)) return; if (this.bus.ok) return; if (c.who && ![...this.conns].some(o => o.who === c.who)) { const m = { p: c.who, bye: 1 }; this.all.delete(c.who); this.pass(m, c); this.fire(); } }; c.on('close', bye); c.on('error', bye); c.bye = bye; }); p.on('connection', add); p.on('disconnected', () => { if (!p.destroyed && this.peer === p) setTimeout(() => { if (this.peer === p && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 400); }); p.on('error', e => { if (this.peer === p && e.type !== 'peer-unavailable' && !this.conns.size) this.relink(); }); this.dirty = true; }
    relink() { if (this.busy || this.dead) return; this.drop(); this.again(); }
    again() { if (this.busy || this.dead) return; this.busy = true; wait(200 + Math.random() * 1200).then(() => this.begin()).catch(() => { this.busy = false; if (!this.dead) setTimeout(() => this.again(), this.bus.ok ? 9000 : 3000); }); }
    async check() { if (this.dead) return; const t = performance.now(), gap = t - (this.tick || t); this.tick = t;
      for (const [id, o] of [...this.all]) if (gap > 8000) o.at = Date.now(); else if (Date.now() - o.at > 16000) { this.all.delete(id); this.fire(); } // someone who has gone quiet is not here
      if (this.busy) return; if (this.up && gap > 8000) this.heard = Math.max(this.heard, t - 6000);
      if (!this.up && this.peer) { if (this.conns.size) this.lone = 0; else if (this.had) { this.lone = this.lone || t; if (gap > 8000 || t - this.lone > 7000) { this.lone = t + 15000; this.relink(); return; } } } // everyone vanished at once: more likely it was me
 if (this.up) { if (t - this.heard > 9000) { this.up = null; this.again(); } return; } if (!this.peer) { this.again(); return; }
      for (const c of [...this.conns]) if (t - c.at > 20000) { try { c.close(); } catch (e) {} c.bye(); }
      if (this.slot > 0 && ++this.probe % 3 === 0) { const q = await open().catch(() => null); if (!q) return; for (let n = 0; n < this.slot; n++) { const c = await dial(q, this.base + '-' + n, 3500); if (c) { this.client(q, c, n); return; } } q.destroy(); } } // two rooms formed: the lower number wins
    probe = 0;
    // a second channel beside the ordinary one: nothing on it waits for a lost packet to be sent again
    quick(c, on) { try { const f = c.peerConnection.createDataChannel('q', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 }); f.onmessage = e => { try { on(JSON.parse(e.data)); } catch (x) {} }; c.q = f; } catch (e) {} }
    put(c, d, sure) { if (!c?.open) return false; try { if (!sure && c.q?.readyState === 'open') { if (c.q.bufferedAmount > 3e4) return true; c.q.send(JSON.stringify(d)); } else { if ((c.dataChannel?.bufferedAmount || 0) > 2e5) return false; c.send(d); } return true; } catch (e) { return false; } }
    road(to) { return this.up ? this.up : [...this.conns].find(c => c.who === to); }
    // a game message to one phone. Straight there if that road has been heard from lately, otherwise by the relays as well
    post(to, x, o = {}) { if (this.dead) return; const d = { p: me, to, x }, c = this.road(to), sent = this.put(c, d, o.sure), live = performance.now() - (this.near.get(to) ?? -1e9) < (o.sure ? 700 : 1200); if ((!sent || !live) && !o.extra) { if (!this.bus.send(d) && !sent && c) this.put(c, d, true); } }
    onPost(h) { this.fs.add(h); return () => this.fs.delete(h); }
    get relay() { return !this.up && this.conns.size > 0; }
    get linked() { const t = performance.now(); if (this.bus.fresh) return true; if (this.up ? t - this.heard < 3500 : [...this.conns].some(c => t - c.at < 3500)) return true; return !this.bus.was && !!(this.peer && !this.peer.disconnected); } // am I really online, as far as I can tell
    way(to) { return performance.now() - (this.near.get(to) ?? -1e9) < 1500 ? 'direct' : 'relay'; }
    take(d, from) { if (!d || typeof d.p !== 'string' || d.p === me || d.p.length > 20) return; const bus = from === 'bus';
      if (d.x) { if (d.to !== me) { const c = !this.up && [...this.conns].find(c => c.who === d.to); if (c) this.put(c, d); return; } (bus ? this.far : this.near).set(d.p, performance.now()); const o = this.all.get(d.p); if (o) o.at = Date.now(); for (const h of this.fs) h(d.p, d.x); return; }
      if (bus) { from = null; this.far.set(d.p, performance.now()); } else if (!this.up && from && !(performance.now() - this.far.get(d.p) < 6000)) this.bus.send(d); if (d.bye) { this.all.delete(d.p); this.fire(); } else { const o = this.all.get(d.p); if (o && o.s >= d.s || typeof d.pr !== 'object' || !d.pr || this.all.size > 11 && !o) return; this.all.set(d.p, { s: +d.s, pr: d.pr, at: Date.now() }); this.fire(); } if (!this.up) this.pass(d, from); }
    pass(d, not) { for (const c of this.conns) if (c !== not && c.open) try { c.send(d); } catch (e) {} }
    pump() { const t = performance.now(); if (t - this.beat > 2000) this.dirty = true; if (!this.dirty || this.dead) return; const out = this.up ? [this.up] : [...this.conns]; if (!this.up && !this.peer && !this.bus.ok) return; this.dirty = false; this.beat = t; const m = { p: me, s: ++this.seq, pr: this.mine }; this.bus.send(m); for (const c of out) if (c.open && (c.dataChannel?.bufferedAmount || 0) < 2e5) try { c.send(m); } catch (e) {} }
    peers() { return [{ peer: me, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: this.mine, updatedAt: Date.now() }, ...[...this.all].map(([p, o]) => ({ peer: p, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: true, presence: o.pr, updatedAt: o.at }))]; }
    fire() { for (const h of this.hs) h({ peers: this.peers(), joined: [], left: [], updated: [] }); }
    onPeers(h) { this.hs.add(h); queueMicrotask(() => this.hs.has(h) && h({ peers: this.peers(), joined: [], left: [], updated: [] })); return () => this.hs.delete(h); }
    async presence(patch) { const n = { ...this.mine }; for (const k in patch) patch[k] === null ? delete n[k] : n[k] = JSON.parse(JSON.stringify(patch[k])); this.mine = n; this.dirty = true; setTimeout(() => this.fire(), 0); }
    wake() { if (this.dead || document.hidden) return; this.dirty = true; if (this.peer?.disconnected && !this.peer.destroyed) try { this.peer.reconnect(); } catch (e) {} setTimeout(() => this.check(), 1500); }
    async leave() { document.removeEventListener('visibilitychange', this.vis); this.dead = true; this.fs.clear(); clearInterval(this.timer); clearInterval(this.watch); this.hs.clear(); const m = { p: me, bye: 1 }; try { this.bus.send(m); this.up ? this.up.send(m) : this.pass(m); } catch (e) {} setTimeout(() => { this.drop(); this.bus.close(); }, 250); }
  }
  // there is no public list of games on the open web: people get in by code or invite link
  const front = { peers: () => [], onPeers: () => () => {}, presence: async () => {}, connected: () => true, join: async n => { const r = new Room(n); try { await r.start(); return r; } catch (e) { r.leave(); throw e; } } };
  window.claude = window.claude || {}; window.claude.use = async n => n === 'room' && window.Peer ? front : null;
}
