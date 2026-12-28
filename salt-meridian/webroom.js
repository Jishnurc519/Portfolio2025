// Salt Meridian on its own website: friends connect directly, phone to phone, over WebRTC (PeerJS finds them for each other).
// One phone in the room passes everyone's messages on. If it vanishes, the others elect a new one by themselves.
// Offers the same small interface the game uses inside Claude: join, presence, peers, onPeers, leave.
window.SITE = true;
{
  const m = location.hash.match(/^#join-([A-Za-z0-9]{5})$/); if (m) window.INVITE = m[1].toUpperCase();
  const me = 'p' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join(''), wait = ms => new Promise(r => setTimeout(r, ms)), OPT = window.PEER_OPTIONS || {}, SLOTS = 3;
  const open = id => new Promise((ok, no) => { const p = id ? new Peer(id, OPT) : new Peer(OPT); const t = setTimeout(() => { p.destroy(); no(new Error('timeout')); }, 12000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { clearTimeout(t); if (!p.open) { p.destroy(); no(e); } }); });
  function dial(p, id, ms) { return new Promise(ok => { let done = false; const c = p.connect(id, { reliable: true, serialization: 'json' }), end = v => { if (done) return; done = true; clearTimeout(t); p.off('error', bad); if (!v) try { c.close(); } catch (e) {} ok(v); }, bad = e => { if (e.type === 'peer-unavailable' && String(e.message).includes(id)) end(null); }, t = setTimeout(() => end(null), ms); p.on('error', bad); c.on('open', () => end(c)); c.on('close', () => end(null)); }); }
  class Room {
    constructor(name) { this.name = name; this.base = 'saltmeridian-' + name; this.mine = {}; this.seq = 0; this.all = new Map(); this.hs = new Set(); this.conns = new Set(); this.up = null; this.peer = null; this.slot = -1; this.dirty = true; this.dead = false; this.beat = 0;
      this.timer = setInterval(() => this.pump(), 33); this.watch = setInterval(() => this.check(), 2500); document.addEventListener('visibilitychange', this.vis = () => this.wake()); }
    async start() { this.busy = true; let err; for (let i = 0; i < 4 && !this.dead; i++) { try { await this.link(); this.busy = false; this.dirty = true; return; } catch (e) { err = e; await wait(600 + Math.random() * 900); } } this.busy = false; throw err || new Error('offline'); }
    async link() { // find the phone that runs this room; if nobody does, run it here
      const p = await open(); if (this.dead) { p.destroy(); return; }
      const found = await new Promise(async ok => { let left = SLOTS; for (let n = 0; n < SLOTS; n++) dial(p, this.base + '-' + n, 6000).then(c => { if (c) ok([c, n]); else if (!--left) ok(null); }); });
      if (found) { this.client(p, ...found); return; }
      p.destroy(); for (let n = 0; n < SLOTS; n++) { try { const h = await open(this.base + '-' + n); this.hub(h, n); return; } catch (e) { if (e.type !== 'unavailable-id') throw e; const q = await open(), c = await dial(q, this.base + '-' + n, 4000); if (c) { this.client(q, c, n); return; } q.destroy(); } }
      throw new Error('busy'); }
    drop() { const p = this.peer; this.peer = this.up = null; this.conns.clear(); if (p) try { p.destroy(); } catch (e) {} }
    client(p, c, n) { this.drop(); this.peer = p; this.up = c; this.had = true; this.slot = n; this.heard = performance.now(); c.on('data', d => { if (this.up === c) { this.heard = performance.now(); this.take(d, null); } }); const gone = () => { if (this.up === c && !this.dead) { this.up = null; this.again(); } }; c.on('close', gone); c.on('error', gone); this.dirty = true; }
    hub(p, n) { this.drop(); this.peer = p; this.slot = n; const add = c => c.on('open', () => { c.at = performance.now(); this.conns.add(c); this.had = true; for (const [id, o] of this.all) if (o.pr) c.send({ p: id, s: o.s, pr: o.pr }); c.send({ p: me, s: this.seq, pr: this.mine }); c.on('data', d => { c.at = performance.now(); if (d && typeof d.p === 'string') c.who = d.p; this.take(d, c); }); const bye = () => { if (!this.conns.delete(c)) return; if (c.who && ![...this.conns].some(o => o.who === c.who)) { const m = { p: c.who, bye: 1 }; this.all.delete(c.who); this.pass(m, c); this.fire(); } }; c.on('close', bye); c.on('error', bye); c.bye = bye; }); p.on('connection', add); p.on('disconnected', () => { if (!p.destroyed && this.peer === p) setTimeout(() => { if (this.peer === p && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 400); }); p.on('error', e => { if (this.peer === p && e.type !== 'peer-unavailable' && !this.conns.size) this.relink(); }); this.dirty = true; }
    relink() { if (this.busy || this.dead) return; this.drop(); this.again(); }
    again() { if (this.busy || this.dead) return; this.busy = true; wait(200 + Math.random() * 1200).then(() => this.start()).catch(() => { this.busy = false; if (!this.dead) setTimeout(() => this.again(), 3000); }); }
    async check() { if (this.dead) return; const t = performance.now(), gap = t - (this.tick || t); this.tick = t;
      for (const [id, o] of [...this.all]) if (gap > 8000) o.at = Date.now(); else if (Date.now() - o.at > 16000) { this.all.delete(id); this.fire(); } // someone who has gone quiet is not here
      if (this.busy) return; if (this.up && gap > 8000) this.heard = Math.max(this.heard, t - 6000);
      if (!this.up && this.peer) { if (this.conns.size) this.lone = 0; else if (this.had) { this.lone = this.lone || t; if (gap > 8000 || t - this.lone > 7000) { this.lone = t + 15000; this.relink(); return; } } } // everyone vanished at once: more likely it was me
 if (this.up) { if (t - this.heard > 9000) { this.up = null; this.again(); } return; } if (!this.peer) { this.again(); return; }
      for (const c of [...this.conns]) if (t - c.at > 20000) { try { c.close(); } catch (e) {} c.bye(); }
      if (this.slot > 0 && ++this.probe % 3 === 0) { const q = await open().catch(() => null); if (!q) return; for (let n = 0; n < this.slot; n++) { const c = await dial(q, this.base + '-' + n, 3500); if (c) { this.client(q, c, n); return; } } q.destroy(); } } // two rooms formed: the lower number wins
    probe = 0;
    take(d, from) { if (!d || typeof d.p !== 'string' || d.p === me || d.p.length > 20) return; if (d.bye) { this.all.delete(d.p); this.fire(); } else { const o = this.all.get(d.p); if (o && o.s >= d.s || typeof d.pr !== 'object' || !d.pr || this.all.size > 11 && !o) return; this.all.set(d.p, { s: +d.s, pr: d.pr, at: Date.now() }); this.fire(); } if (!this.up) this.pass(d, from); }
    pass(d, not) { for (const c of this.conns) if (c !== not && c.open) try { c.send(d); } catch (e) {} }
    pump() { const t = performance.now(); if (t - this.beat > 2000) this.dirty = true; if (!this.dirty || this.dead) return; const out = this.up ? [this.up] : [...this.conns]; if (!this.up && !this.peer) return; this.dirty = false; this.beat = t; const m = { p: me, s: ++this.seq, pr: this.mine }; for (const c of out) if (c.open && (c.dataChannel?.bufferedAmount || 0) < 2e5) try { c.send(m); } catch (e) {} }
    peers() { return [{ peer: me, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: this.mine, updatedAt: Date.now() }, ...[...this.all].map(([p, o]) => ({ peer: p, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: true, presence: o.pr, updatedAt: o.at }))]; }
    fire() { for (const h of this.hs) h({ peers: this.peers(), joined: [], left: [], updated: [] }); }
    onPeers(h) { this.hs.add(h); queueMicrotask(() => this.hs.has(h) && h({ peers: this.peers(), joined: [], left: [], updated: [] })); return () => this.hs.delete(h); }
    async presence(patch) { const n = { ...this.mine }; for (const k in patch) patch[k] === null ? delete n[k] : n[k] = JSON.parse(JSON.stringify(patch[k])); this.mine = n; this.dirty = true; setTimeout(() => this.fire(), 0); }
    wake() { if (this.dead || document.hidden) return; this.dirty = true; if (this.peer?.disconnected && !this.peer.destroyed) try { this.peer.reconnect(); } catch (e) {} setTimeout(() => this.check(), 1500); }
    async leave() { document.removeEventListener('visibilitychange', this.vis); this.dead = true; clearInterval(this.timer); clearInterval(this.watch); this.hs.clear(); const m = { p: me, bye: 1 }; try { this.up ? this.up.send(m) : this.pass(m); } catch (e) {} setTimeout(() => this.drop(), 250); }
  }
  // there is no public list of games on the open web: people get in by code or invite link
  const front = { peers: () => [], onPeers: () => () => {}, presence: async () => {}, connected: () => true, join: async n => { const r = new Room(n); try { await r.start(); return r; } catch (e) { r.leave(); throw e; } } };
  window.claude = window.claude || {}; window.claude.use = async n => n === 'room' && window.Peer ? front : null;
}
