// Salt Meridian: playing with friends.
// Every phone runs the same battle. Only orders travel, tagged with the turn they happen on, and nobody starts a turn until
// everybody's orders for it have arrived. All of it rides on presence (latest state wins, resent on reconnect), which guests may use too.
const TURN = 3, LAG = 3, CODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ticks per turn, turns between giving an order and seeing it
const NET = {
  on: false, base: null, room: null, code: '', host: false, st: { name: '', f: 0, c: -1, team: 1, rdy: 0 }, H: null, G: null, err: '', unsub: [], ui: null, busy: false,
  cid: (() => { try { let c = localStorage.getItem('saltm:cid'); if (!c) localStorage.setItem('saltm:cid', c = Math.random().toString(36).slice(2, 10)); return c; } catch (e) { return Math.random().toString(36).slice(2, 10); } })(),
  // ---------- getting into a room ----------
  async open() {
    if (this.base) return true;
    try { const n = localStorage.getItem('saltm:nick'); if (n) this.st.name = n; } catch (e) {}
    const none = window.SITE ? 'Could not reach the matchmaking service. Check your connection and try again.' : 'Online play is not available in this view. Open the game in the Claude app or on claude.ai, signed in, then try again.';
    try { const r = window.claude?.use ? await Promise.race([claude.use('room'), new Promise(f => setTimeout(() => f(null), 12000))]) : null; if (!r) { this.err = none; return false; } this.base = r; r.onPeers(() => { if (this.ui.screen() === 'mp') this.list(); }, () => { this.err = none; this.base = null; }); return true; } catch (e) { this.err = none; return false; }
  },
  games() { return this.base ? this.base.peers().filter(p => p.kind === 'viewer' && !p.sameTab && p.presence.open && /^[A-Z0-9]{5}$/.test(p.presence.open.code)).map(p => ({ code: p.presence.open.code, name: clean(p.presence.open.name), n: num(p.presence.open.n, 1, 4) })) : []; },
  async enter(code, host) {
    if (this.busy) return; this.busy = true; this.err = ''; { const m = document.getElementById('mperr'); if (m) { m.textContent = 'Connecting…'; m.scrollIntoView?.({ block: 'nearest' }); } }
    try {
      const r = await this.base.join('salt11-' + code.toLowerCase()); this.room = r; this.code = code; this.host = host; this.after = false; this.noHost = 0; this.st.rdy = 0; this.G = null;
      if (host) this.H = { map: this.H?.map || 'flats', ai: this.H?.ai || 0, d: this.H?.d ?? 1, t: Date.now(), kick: [] };
      this.unsub = [r.onPeers(() => this.peers(), () => this.lost())]; this.tell(); this.advert();
      try { localStorage.setItem('saltm:mp', JSON.stringify({ code, t: Date.now() })); } catch (e) {}
      this.bh = ''; this.lobby(1);
    } catch (e) { this.err = 'Could not join that game. ' + (e?.code === 'not_permitted' ? 'Your access to this page does not allow group play.' : 'Try again in a moment.'); this.ui.show('mp'); }
    this.busy = false;
  },
  lost() { if (!this.room) return; this.err = 'The connection to that game ended.'; const p = this.ui.playing() && this.on; this.leave(); if (p) this.ui.menu(); this.ui.show('mp'); },
  leave() { this.unsub.forEach(f => f()); this.unsub = []; const r = this.room; this.room = null; this.on = false; this.G = null; this.host = false; this.held = 0; try { r?.leave(); } catch (e) {} this.advert(); const w = document.getElementById('wait'); if (w) w.hidden = true; },
  advert() { try { this.base?.presence({ open: this.room && this.host && !this.on ? { code: this.code, name: this.st.name || 'Someone', n: this.members().length } : null }); } catch (e) {} },
  tell() { // my lobby state, whole
    if (!this.room) return; const s = this.st; const p = { l: { id: this.cid, n: s.name || 'Player', f: s.f, c: s.c, m: s.team, b: bossesWon(), r: s.rdy, h: this.host ? 1 : 0 }, H: this.host ? this.H : null, go: this.on ? this.G.go : null };
    this.room.presence(p).catch(() => {}); },
  crowd() { // a phone that reloads leaves its old self behind for a while. Only the newest of each person counts
    const m = new Map(), L = []; for (const q of this.room.peers()) { const id = q.presence.l?.id; if (typeof id !== 'string') { L.push(q); continue; } const o = m.get(id); if (!o || q.sameTab || !o.sameTab && q.updatedAt >= o.updatedAt) m.set(id, q); } return [...L, ...m.values()]; },
  members() { // one entry per person, me first by join order of id
    if (!this.room) return []; const m = new Map(); for (const p of this.crowd()) { const l = p.presence.l; if (p.kind !== 'viewer' || !l || typeof l.id !== 'string') continue; if (m.has(l.id) && !p.sameTab) continue; m.set(l.id.slice(0, 12), { id: l.id.slice(0, 12), me: p.sameTab, name: clean(l.n), f: num(l.f, 0, 2), c: num(l.c, -1, 8), team: num(l.m, 1, 4), bs: bossList(l.b), rdy: !!l.r, host: !!l.h, H: p.presence.H, pr: p.presence }); }
    if (!m.has(this.cid)) m.set(this.cid, { id: this.cid, me: true, name: this.st.name || 'Player', f: this.st.f, c: this.st.c, team: this.st.team, bs: bossesWon(), rdy: !!this.st.rdy, host: this.host, H: this.H, pr: {} });
    return [...m.values()].map(q => ({ ...q, c: q.c >= 0 && COMMANDERS[q.c].f !== q.f ? -1 : q.c })).sort((a, b) => b.host - a.host || (a.id < b.id ? -1 : 1)); },
  settings() { const h = this.host ? this.H : this.members().find(m => m.host)?.H; return h && typeof h === 'object' ? { map: MAPS[h.map] ? h.map : 'flats', ai: num(h.ai, 0, 3), d: num(h.d, 0, 2), bo: h.bo ?? 1 ? 1 : 0, go: h.go } : null; },
  peers() {
    if (!this.room) return; if (this.on) { this.hear(); return; }
    const s = this.settings(); this.advert();
    const go = [s?.go, ...this.room.peers().map(p => p.presence.go)].find(g => g && g.g !== this.done && Array.isArray(g.P) && g.P.some(p => p?.id === this.cid)); if (go) { this.start(go); return; }
    const M = this.members(); if (this.host && this.room.peers().some(p => !p.sameTab && p.presence.l?.h && num(p.presence.H?.t, 0, 1e15) < this.H.t)) { this.host = false; this.H = null; this.st.rdy = this.held || 0; this.held = 0; this.tell(); } // two hosts met: the first one keeps the room
    if (M.some(m => m.host)) this.noHost = 0; else if (!this.noHost) { this.noHost = performance.now(); setTimeout(() => this.peers(), this.after ? 5000 : 41000); } else if (performance.now() - this.noHost > (this.after ? 4500 : 40000) && M[0].me && !this.room.peers().some(p => p.presence.go)) { this.host = true; this.H = { map: 'flats', ai: 0, d: 1, t: Date.now() }; this.held = this.st.rdy; this.st.rdy = 0; this.tell(); } // the host left: the next person takes over
    if (this.ui.screen() === 'lobby') this.lobby();
  },
  // ---------- the battle ----------
  launch() { // host only
    const M = this.members().slice(0, 4), s = this.settings(), free = 4 - M.length, P = M.map(m => ({ id: m.id, n: m.name, f: m.f, c: m.c, team: m.team, bs: s.bo ? m.bs : [] })); const ais = Math.min(s.ai, free); let t = 9; for (let i = 0; i < ais; i++) P.push({ id: '', n: 'Computer ' + (i + 1), f: Math.random() * 3 | 0, c: -1, team: M.length === 1 || new Set(M.map(m => m.team)).size === 1 ? 5 : 5 + i });
    if (new Set(P.map(p => p.team)).size < 2) { this.ui.toast('Everyone is on one team. Change a team or add a computer.', 1); return; }
    // two sides start in opposite corners, team mates share an edge
    const T = [...new Set(P.map(p => p.team))], order4 = P.length === 2 ? [[0], [1]] : [[0, 2], [1, 3]], used = new Set(); P.forEach(p => { const pref = order4[T.indexOf(p.team) % 2].concat([0, 1, 2, 3]); p.at = pref.find(a => !used.has(a)); used.add(p.at); });
    this.H.go = { g: Math.random().toString(36).slice(2, 9), seed: 1 + (Math.random() * 90000 | 0), map: s.map, d: s.d, sky: ['day', 'dawn', 'dusk'][Math.random() * 3 | 0], P }; this.tell(); this.start(this.H.go);
  },
  start(go) {
    const P = go.P.slice(0, 4).map(p => ({ id: String(p.id || '').slice(0, 12), n: clean(p.n), f: num(p.f, 0, 2), c: num(p.c, -1, 8), team: num(p.team, 1, 9), at: num(p.at, 0, 3), bs: bossList(p.bs) })); this.on = true; ME = P.findIndex(p => p.id === this.cid);
    this.G = { go, P, turn: 0, tick: 0, acc: 0, ep: 0, q: [], mine: {}, sealed: LAG - 1, seen: P.map(() => LAG - 1), inp: P.map(() => ({})), ex: P.map(() => 0), hash: {}, drop: {}, last: P.map(() => performance.now()), stall: 0, lag: LAG, calm: 0, lgs: {}, send: 0, sync: null, rx: null, said: 0 };
    demo = false; this.fresh(); this.tell(); this.ui.begin(['day', 'dawn', 'dusk'].includes(go.sky) ? go.sky : 'day'); this.ui.startView(); this.advert(); this.push(true); this.hear();
    if (this.room.peers().some(p => p.presence.b?.g === go.g && p.presence.b.e > 40 && !p.sameTab)) this.G.want = 1; // the battle is already under way: ask for the current state
  },
  fresh() { const G = this.G, go = G.go; newBattle({ map: MAPS[go.map] ? go.map : 'flats', vary: 1, seed: num(go.seed, 1, 99999), diff: num(go.d, 0, 2), players: G.P.map(p => ({ f: p.f, c: p.c >= 0 && COMMANDERS[p.c].f === p.f ? p.c : -1, team: p.team, bs: bossList(p.bs), ai: p.id ? 0 : 1, at: p.at, cash: 6000 })) }); S.vars.mp = 1; },
  human(p) { return !!this.G.P[p]?.id && !(p in this.G.drop); },
  boss() { const G = this.G; for (let p = 0; p < G.P.length; p++) if (this.human(p) && !(p === ME ? G.want : G.rq?.[p]) && (p === ME || performance.now() - G.last[p] < 9000)) return p; return ME; },
  nameOf(p) { return this.G?.P[p]?.n || FACTIONS[S.P[p].f].name; },
  queue(c) { if (S.P[ME].out) return false; this.G.q.push(c); return true; },
  alpha() { return Math.min(1, this.G?.acc || 0); },
  seal() { // fix my orders for a future turn; long ones spill into the next
    const G = this.G, L = []; let n = 0; while (G.q.length && (n += JSON.stringify(G.q[0]).length) < 380) L.push(G.q.shift()); if (!L.length && G.q.length) { const c = G.q.shift(); if (c[0] === 'o') { L.push([...c.slice(0, 5), c[5].slice(0, 66)]); } }
    G.sealed++; if (L.length) G.mine[G.sealed] = L; G.inp[ME][G.sealed] = L; G.seen[ME] = G.sealed; },
  push(now) {
    const G = this.G, t = performance.now(); if (!G || !this.room || !now && t - G.send < 60) return; G.send = t; const low = Math.min(...G.P.map((_, p) => this.human(p) ? G.ex[p] : Infinity), G.turn);
    for (const k in G.mine) if (+k < low) delete G.mine[k];
    const hk = Math.floor(G.turn / 20) * 20, b = { g: G.go.g, p: ME, ep: G.ep, e: G.turn, n: G.sealed, w: G.mine, h: [hk, G.hash[hk] || 0], d: G.drop, k: ++G.said, lg: G.lag };
    if (G.want) b.rq = 1; if (G.rx) b.xa = [G.rx.id, G.rx.got]; if (G.say && t - G.say.t < 6000) b.s = G.say.m; if (G.sync) b.x = G.sync.part;
    this.room.presence({ b }).catch(() => { delete b.x; }); },
  hear() {
    const G = this.G; if (!G || !this.room) return;
    for (const q of this.crowd()) { const b = q.presence.b, l = q.presence.l; if (!b || q.sameTab || b.g !== G.go.g || !Number.isInteger(b.p) || b.p === ME || !G.P[b.p] || G.P[b.p].id !== String(l?.id || '')) continue; const p = b.p; (G.rq ||= {})[p] = b.rq; G.lgs[p] = num(b.lg, LAG, 6); if (G.lk?.[p] !== b.k) { (G.lk ||= {})[p] = b.k; G.last[p] = performance.now(); }
      if (b.s && G.heard?.[p] !== b.s) { (G.heard ||= {})[p] = b.s; const m = SAY[num(b.s[0], 0, SAY.length - 1)]; this.ui.toast(this.nameOf(p) + ': ' + m); this.ui.play('radio'); } else if (!b.s && G.heard) G.heard[p] = null;
      if (b.d && p === this.boss()) for (const k in b.d) if (!(k in G.drop) && +k !== ME && G.P[k]) this.dropAt(+k, b.d[k]);
      if (b.d && String(ME) in b.d && b.ep === G.ep && !G.want && p === this.boss()) { G.want = 1; G.rx = null; } // they carried on without me
      if (b.x && b.x.id > G.ep) this.receive(b.x, p); if (b.xa && G.sync && b.xa[0] === G.sync.id) G.sync.acks[p] = b.xa[1];
      if (ME === this.boss() && b.rq && !G.sync && !G.want) this.sendState(p); else if (ME === this.boss() && b.ep === G.ep && b.h && G.hash[b.h[0]] && b.h[1] && G.hash[b.h[0]] !== b.h[1] && !G.sync) { this.fixes = (this.fixes || 0) + 1; this.sendState(p); }
      if (b.ep !== G.ep || p in G.drop) continue; G.ex[p] = num(b.e, 0, 1e7); const n = num(b.n, 0, 1e7); for (let t = G.seen[p] + 1; t <= n && t < G.seen[p] + 60; t++) G.inp[p][t] = Array.isArray(b.w?.[t]) ? b.w[t] : []; if (n > G.seen[p]) G.seen[p] = n; }
  },
  dropAt(p, turn) { const G = this.G; G.drop[p] = num(turn, 0, 1e7); this.ui.toast(this.nameOf(p) + ' has gone. The computer takes over.', 1); },
  step(dt) {
    const G = this.G; if (!G) return; if (G.sync || G.want) { this.trade(dt); this.push(); this.wait(G.want && !G.rx ? 'Catching up with the battle' : 'Bringing everyone back in step'); return; }
    let lead = 99, who = -1; for (let p = 0; p < G.P.length; p++) if (this.human(p) && G.seen[p] - G.turn < lead) { lead = G.seen[p] - G.turn; who = p; }
    if (lead > 0 || G.tick) { G.acc += dt * TPS * (lead > 3 ? 1.12 : 1); if (G.stall > .12 && G.lag < 6) { G.lag++; G.calm = 0; } G.stall = 0; if ((G.calm += dt) > 25 && G.lag > LAG) { G.lag--; G.calm = 0; } } else G.stall += dt; // a wobbly line: everyone gives orders a little further ahead until it settles
    let n = 0; while (G.acc >= 1 && n++ < 6 && !S.over) {
      if (!G.tick) { const T = G.turn + 1; let ok = true; for (let p = 0; p < G.P.length; p++) if (this.human(p) && G.seen[p] < T) ok = false; if (!ok) { G.acc = Math.min(G.acc, 1); break; }
        EX = true; for (let p = 0; p < G.P.length; p++) { if (G.drop[p] !== undefined && T >= G.drop[p] && !S.P[p].ai && !S.P[p].out) S.P[p].ai = 1; for (const c of (G.drop[p] !== undefined && T >= G.drop[p] ? [] : G.inp[p][T] || [])) try { exec(p, c); } catch (e) {} delete G.inp[p][T]; } EX = false; }
      tick(); G.acc--; if (++G.tick === TURN) { G.tick = 0; G.turn++; if (G.turn % 20 === 0) { G.hash[G.turn] = battleHash(); delete G.hash[G.turn - 400]; } const lg = Math.max(G.lag, ...G.P.map((_, p) => p !== ME && this.human(p) ? G.lgs[p] || 0 : 0)); while (G.sealed < G.turn + lg) this.seal(); }
    }
    if (G.acc > 5) G.acc = 5; this.push(); this.wait(G.stall > .7 && who >= 0 ? 'Waiting for ' + this.nameOf(who) : '', G.stall > 15 && who !== ME ? who : -1);
  },
  wait(t, p = -1) { const w = document.getElementById('wait'); w.hidden = !t; if (!t) return; const b = w.querySelector('b'), s = this.G.stall; b.textContent = t + (s > 5 ? ' (' + (s | 0) + 's)' : ''); const k = document.getElementById('waitb'); k.hidden = p < 0 || this.boss() !== ME; k.textContent = 'Let the computer play for them'; k.onclick = () => { this.dropAt(p, this.G.seen[p] + 1); this.push(true); }; },
  // ---------- putting everyone back in step: the lead phone sends the whole battle, everyone loads the same copy ----------
  async sendState() {
    const G = this.G; if (G.sync) return; G.sync = { id: G.ep + 1, acks: {}, i: 0, part: null }; for (const p in G.drop) if (this.crowd().some(q => q.presence.b?.rq && q.presence.b.p === +p && q.presence.l?.id === G.P[p].id)) { delete G.drop[p]; S.P[p].ai = 0; }
    const raw = packSave(), z = await squeeze(raw), parts = z.match(/[\s\S]{1,2400}/g); if (this.G !== G) return; Object.assign(G.sync, { raw, parts, turn: G.turn, tick: G.tick, drop: { ...G.drop }, t: performance.now() }); this.trade(0); },
  trade() {
    const G = this.G, X = G.sync; if (!X?.parts) return; const need = G.P.map((_, p) => p).filter(p => p !== ME && this.human(p) && performance.now() - G.last[p] < 12000), got = need.length ? Math.min(...need.map(p => X.acks[p] ?? 0)) : X.parts.length;
    if (got >= X.parts.length) { this.adopt(X.raw, X.id, X.turn, X.tick, X.drop); G.sync = null; G.tail = X; this.push(true); return; }
    if (X.i !== got || !X.part) { X.i = got; X.part = { id: X.id, i: got, n: X.parts.length, d: X.parts[got], u: X.turn, k: X.tick, dr: X.drop }; G.mine = {}; this.push(true); } },
  async receive(x, p) {
    const G = this.G; if (p !== this.boss() && !G.want) return; if (!G.rx || G.rx.id !== x.id) G.rx = { id: x.id, got: 0, d: [] }; const R = G.rx; if (x.i !== R.got || typeof x.d !== 'string') return; R.d.push(x.d); R.got++; if (R.got < num(x.n, 1, 400)) { this.push(true); return; }
    try { const raw = await unsqueeze(R.d.join('')); this.push(true); this.adopt(raw, x.id, num(x.u, 0, 1e7), num(x.k, 0, TURN), x.dr || {}); } catch (e) { G.rx = null; } },
  adopt(raw, ep, turn, tick0, drop) { // same text on every phone, so the same battle
    const G = this.G, sn = new Set(S.B.filter(b => b.sn).map(b => b.id)), was = N === (MAPS[S.map].size || 72) ? seen.slice() : null; loadSave(raw); if (was && was.length === seen.length) seen.set(was); else seen.fill(0); for (const b of S.B) b.sn = b.p === ME || sn.has(b.id) ? 1 : 0; sight();
    Object.assign(G, { ep, turn, tick: tick0, acc: 0, drop: Object.fromEntries(Object.entries(drop).map(([k, v]) => [k, num(v, 0, 1e7)])), mine: {}, q: [], sealed: turn + LAG - (tick0 ? 0 : 0), seen: G.P.map(() => turn + LAG), inp: G.P.map(() => ({})), ex: G.P.map(() => turn), hash: {}, want: 0, stall: 0 }); G.last = G.last.map(() => performance.now()); if (S.P[ME].ai) S.P[ME].ai = 0; this.ui.reset(); this.push(true); },
  ended() { if (this.G) this.done = this.G.go.g; const w = document.getElementById('wait'); if (w) w.hidden = true; if (this.host && this.H) delete this.H.go; try { this.room?.presence({ go: null, H: this.host ? this.H : null }); } catch (e) {} },
  again() { this.on = false; this.G = null; this.st.rdy = 0; this.held = 0; this.noHost = 0; this.after = true; try { this.room?.presence({ b: null }); } catch (e) {} this.tell(); this.advert(); },
  say(i) { if (!this.G) return; this.G.say = { t: performance.now(), m: [i, Date.now() % 1e6] }; this.ui.toast('You: ' + SAY[i]); this.push(true); },
  // ---------- screens ----------
  click(a, v, b) {
    const U = this.ui, name = () => { const e = document.getElementById('nick'); if (e) { this.st.name = clean(e.value) || 'Player'; try { localStorage.setItem('saltm:nick', this.st.name); } catch (x) {} } };
    if (a === 'mp') { this.err = ''; U.show('mp'); this.open().then(() => { if (U.screen() === 'mp') U.show('mp'); }); return true; }
    if (a === 'mphost') { name(); this.enter(Array.from({ length: 5 }, () => CODE[Math.random() * CODE.length | 0]).join(''), true); return true; }
    if (a === 'mpjoin') { name(); const c = (v || document.getElementById('code').value).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length !== 5) { U.toast('A code has five letters or numbers', 1); this.err = 'A code has five letters or numbers.'; const m = document.getElementById('mperr'); if (m) m.textContent = this.err; return true; } this.enter(c, false); return true; }
    if (a === 'mpshare') { const url = location.href.split(/[?#]/)[0] + '#join-' + this.code, t = 'Join my Salt Meridian battle. Code ' + this.code; (navigator.share ? navigator.share({ title: 'Salt Meridian', text: t, url }) : navigator.clipboard.writeText(url).then(() => U.toast('Invite link copied'))).catch(() => { const e = document.getElementById('link'); if (e) e.textContent = url; }); return true; }
    if (a === 'mpleave') { this.leave(); U.show('mp'); return true; } if (a === 'mpready') { this.st.rdy = this.st.rdy ? 0 : 1; this.tell(); this.lobby(); return true; }
    if (a === 'mpgo') { this.launch(); return true; } if (a === 'mpagain') { this.again(); U.menuDemo ? U.menuDemo() : 0; U.lobbyBack(); return true; } if (a === 'mpquit') { U.menu(); return true; } if (a === 'say') { this.say(+v); document.getElementById('scr').hidden = true; return true; }
    return false; },
  set(k, v) { if (!k.startsWith('mp')) return false; const K = k.slice(2); if (K === 'map') this.H.map = v; else if (K === 'ai') this.H.ai = +v; else if (K === 'd') this.H.d = +v; else if (K === 'bo') this.H.bo = +v; else { this.st[K] = +v; if (K === 'f') this.st.c = -1; this.st.rdy = 0; } this.tell(); this.lobby(); return true; },
  lobby(first) { if (!first && this.ui.screen() !== 'lobby') return; const h = NETPAGES.lobby(); if (h === this.bh) return; const e = document.getElementById('scr'), y = e.scrollTop; this.ui.show('lobby'); this.bh = h; e.scrollTop = y; },
  list() { const e = document.getElementById('open'); const h = openList(); if (e && this.lh !== h) { this.lh = h; e.innerHTML = h; } },
};
const bossList = L => Array.isArray(L) ? Object.keys(BOSS).filter(k => L.includes(k)) : [], bossesWon = () => Object.keys(BOSS).filter(k => typeof prog !== 'undefined' && prog[BOSS[k]]), me2bs = () => { const L = bossesWon(); return ' You have ' + (L.length ? L.map(k => UNITS[k].n).join(', ') : 'none yet') + '.'; };
const num = (v, a, b) => { v = Math.floor(+v); return v >= a ? v <= b ? v : b : a; };
const clean = s => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g, '').trim().slice(0, 16);
const SAY = ['Attack now!', 'I need help!', 'Defend your base', 'Hold on, one sec', 'Nice one!', 'Good game'];
const H5 = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function exec(p, c) { // one player's order. Never trust it: check ownership, names and numbers
  if (!Array.isArray(c) || S.P[p].out || S.P[p].ai) return; const [t, a] = c, at = v => typeof v === 'number' && v >= 0 && v < N ? v : N / 2, mine = id => { const e = get(id); return e && e.p === p ? e : null; }, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (t === 'b' && own(BUILDS, a) && !BUILDS[a].civ) place(p, a, Math.floor(at(c[2])), Math.floor(at(c[3])));
  else if (t === 't' && (own(UNITS, a) && a !== 'truck' || own(UPGRADES, a))) train(p, a); else if (t === 'c' && (own(UNITS, a) || own(UPGRADES, a))) untrain(p, a);
  else if (t === 'k' && powsOf(p).includes(a) && a !== 'super') pickPower(p, a); else if (t === 'p' && powsOf(p).includes(a)) usePower(p, a, at(c[2]), at(c[3]));
  else if (t === 'r') { const b = mine(a); if (b && b.k in BUILDS) { b.rx = at(c[2]); b.ry = at(c[3]); } } else if (t === 'h') { const b = mine(a); if (b && b.k in BUILDS) b.rep = b.rep ? 0 : 1; }
  else if (t === 's') { const b = mine(a); if (b && b.k in BUILDS && b.k !== 'hq' && !BUILDS[b.k].civ) sell(b); } else if (t === 'u') { const b = mine(a); if (b?.cg?.length && !(UNITS[b.k]?.c === 'air' && blocked(b.x, b.y))) unload(b); }
  else if (t === 'o' && ['m', 'am', 'a', 'h', 's', 'g', 'c'].includes(a) && Array.isArray(c[5])) { const L = [...new Set(c[5].slice(0, 90))].map(mine).filter(u => u && u.k in UNITS), id = +c[4] || 0, g = get(id); if (a === 'a' && (!g || !foe(p, g.p)) || (a === 'g' || a === 'c') && !g) return; order(L, a, at(c[2]), at(c[3]), id); }
}
function battleHash() { let h = 2166136261; const f = v => { h = Math.imul(h ^ (v | 0), 16777619); }; f(S.rs); for (const P of S.P) f(P.cash * 100); for (const u of S.U) { f(u.id); f(u.x * 1000); f(u.y * 1000); f(u.hp * 10); } for (const b of S.B) { f(b.id); f(b.p); f(b.hp * 10); } f(S.sunk.length); return h >>> 0 || 1; }
async function squeeze(s) { if (!window.CompressionStream) return 'r' + btoa(unescape(encodeURIComponent(s))); const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return 'z' + btoa(o); }
async function unsqueeze(s) { const b = atob(s.slice(1)); if (s[0] === 'r') return decodeURIComponent(escape(b)); return new Response(new Blob([Uint8Array.from(b, c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
const openList = () => { const g = NET.games(); return g.length ? g.map(q => `<button data-go="mpjoin:${q.code}">Join ${H5(q.name)}<small>${q.n} waiting, code ${q.code}</small></button>`).join('') : `<p class="d">${NET.base ? 'No open games right now. Friends who open this page and create one show up here.' : 'Connecting…'}</p>`; };
const NETPAGES = {
  mp: () => { NET.lh = ''; let last = null; try { last = JSON.parse(localStorage.getItem('saltm:mp')); } catch (e) {} const ok = !!NET.base, rec = last && Date.now() - last.t < 36e5 && /^[A-Z0-9]{5}$/.test(last.code); return `<h2>Play with friends</h2>${NET.err ? `<p id="mperr" style="color:var(--sun)">${H5(NET.err)}</p>` : `<p id="mperr" class="d">${window.INVITE ? 'You are invited. Pick a name and tap Join.' : 'Everyone opens this same page on their own phone. One person creates a game, the rest join it.'}</p>`}<label for="nick">Your name</label><input id="nick" maxlength="16" autocomplete="off" value="${H5(NET.st.name)}" placeholder="Player"><button class="${window.INVITE ? '' : 'go'}" data-go="mphost" ${ok ? '' : 'disabled'}>Create a game</button><label for="code">Or enter a code</label><div class="r" style="grid-template-columns:1fr 110px;grid-auto-flow:row"><input id="code" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" value="${window.INVITE || (rec ? last.code : '')}"><button class="${window.INVITE ? 'go' : ''}" data-go="mpjoin" ${ok ? '' : 'disabled'}>Join</button></div>${window.SITE ? '' : `<p class="d">Open games</p><div id="open" style="display:grid;gap:8px">${openList()}</div>`}<button data-go="home">Back</button>`; },
  lobby: () => { const M = NET.members(), s = NET.settings(), me = NET.st, cs = [[-1, 'Standard'], ...COMMANDERS.map((c, i) => [i, c]).filter(([, c]) => c.f === me.f).map(([i, c]) => [i, c.n])], row = NET.ui.row, hostIn = M.some(m => m.host), wait = M.filter(m => !m.rdy && !m.host), over = M.length > 4;
    return `<h2>Game room</h2><p class="d">Tell your friends this code</p><p class="big">${NET.code}</p>${window.SITE ? '<button data-go="mpshare">Send invite link</button><p id="link" class="d" style="user-select:text;-webkit-user-select:text;overflow-wrap:anywhere"></p>' : ''}${M.map((m, i) => `<div class="pl" ${i > 3 ? 'style="opacity:.5"' : ''}><i style="background:${FACTIONS[m.f].css}"></i><span>${H5(m.name)}${m.me ? ' (you)' : ''}<small>${m.c < 0 ? FACTIONS[m.f].name : COMMANDERS[m.c].n}, team ${m.team}</small></span><span>${m.host ? 'Host' : m.rdy ? 'Ready' : 'Choosing'}</span></div>`).join('')}${over ? '<p class="d">Only the first four can play.</p>' : ''}
    <p class="d">Your side</p>${row('mpf', FACTIONS.map((f, i) => [i, f.name]), me.f)}<div class="two">${row('mpc', cs, me.c)}</div>${dossier(me.f, me.c)}${buffs(me.f)}<p class="d">Your team. Same number means allies.</p>${row('mpteam', [1, 2, 3, 4].map(t => [t, t]), me.team)}
    ${NET.host ? `<p class="d">Computer players</p>${row('mpai', [0, 1, 2, 3].map(t => [t, t]), s.ai)}${s.ai ? row('mpd', DIFF.map((d, i) => [i, d.n]), s.d) : ''}<p class="d">Bosses. Each player can build the ones they have beaten in the campaigns.${me2bs()}</p>${row('mpbo', [[1, 'On'], [0, 'Off']], s.bo)}<p class="d">Map</p><div class="two">${row('mpmap', Object.keys(MAPS).map(k => [k, MAPS[k].n]), s.map)}</div>${mapCard(s.map)}<button class="go" data-go="mpgo" ${wait.length || M.length + s.ai < 2 ? 'disabled' : ''}>${wait.length ? 'Waiting for ' + H5(wait.map(m => m.name).join(', ')) : M.length + s.ai < 2 ? 'Waiting for a friend' : 'Start battle'}</button>` : `<p class="d">${s ? 'Map: ' + MAPS[s.map].n + (s.ai ? '. ' + s.ai + ' computer, ' + DIFF[s.d].n : '') : hostIn ? '' : 'The host is away or reconnecting. If this takes long, check the code.'}</p>${s ? mapCard(s.map) : ''}<button class="${me.rdy ? '' : 'go'}" data-go="mpready">${me.rdy ? 'Not ready' : 'I am ready'}</button>`}<button data-go="mpleave">Leave room</button>`; },
  mpmenu: () => `<h2>Menu</h2><p class="d">The battle keeps going while this is open.</p><button class="go" data-go="resume">Back to battle</button><p class="d">Say something</p><div class="two"><div class="r">${SAY.map((t, i) => `<button data-go="say:${i}">${t}</button>`).join('')}</div></div><div class="r"><button data-go="help">Controls</button><button data-go="opts">Settings</button></div><button data-go="mpquit">Leave battle<small>The computer can take over for you. Rejoin with code ${NET.code}.</small></button>`,
  mpend: () => { const win = S.win === S.P[ME].team; return `<h2>${win ? 'Victory' : 'Defeat'}</h2><p>${win ? 'The salt is yours. Be gracious about it.' : 'They will be talking about this one. Mostly them.'}</p>${S.P.map((P, p) => P.nt ? '' : `<div class="pl"><i style="background:${cssOf(p)}"></i><span>${H5(NET.nameOf(p))}${p === ME ? ' (you)' : ''}<small>Lost ${P.lost || 0}, stars ${P.stars}</small></span><span>${P.team === S.win ? 'Won' : 'Lost'}</span></div>`).join('')}<p class="d">${clock(S.t / TPS)} played</p><button class="go" data-go="mpagain">Back to the room</button><button data-go="mpquit">Main menu</button>`; },
};
