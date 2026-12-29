// Salt Meridian: playing with friends.
// Every phone runs the same battle and only orders travel, so it needs about as much data as a voice note.
const TURN = 2, CODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ticks per turn
const NET = {
  on: false, base: null, room: null, code: '', host: false, st: { name: '', f: 0, c: -1, team: 1, rdy: 0 }, H: null, G: null, err: '', unsub: [], ui: null, busy: false,
  cid: (() => { try { let c = localStorage.getItem('saltm:cid'); if (!c) localStorage.setItem('saltm:cid', c = Math.random().toString(36).slice(2, 10)); return c; } catch (e) { return Math.random().toString(36).slice(2, 10); } })(),
  // ---------- getting into a room ----------
  async current() { // two phones on different versions could never meet, so check for a newer one before going online
    if (!window.SITE || location.protocol !== 'https:') return true; try { const t = await (await fetch('index.html?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout?.(5000) })).text(), v = s => (s.match(/(?:net|webroom|sim|war)\.js\?v=\w+/g) || []).sort().join(), a = v(t), b = v([...document.scripts].map(x => x.src).join(' ')); if (!a || a === b) return true; if (sessionStorage.getItem('saltm:up') === a) return true; sessionStorage.setItem('saltm:up', a); location.reload(); return false; } catch (e) { return true; } },
  async open() {
    if (this.base) return true; if (!await this.current()) return false;
    try { const n = localStorage.getItem('saltm:nick'); if (n) this.st.name = n; } catch (e) {}
    const none = window.SITE ? 'Could not reach the matchmaking service. Check your connection and try again.' : 'Online play is not available in this view. Open the game in the Claude app or on claude.ai, signed in, then try again.';
    try { const r = window.claude?.use ? await Promise.race([claude.use('room'), new Promise(f => setTimeout(() => f(null), 12000))]) : null; if (!r) { this.err = none; return false; } this.base = r; r.onPeers(() => { if (this.ui.screen() === 'mp') this.list(); }, () => { this.err = none; this.base = null; }); return true; } catch (e) { this.err = none; return false; }
  },
  games() { return this.base ? this.base.peers().filter(p => p.kind === 'viewer' && !p.sameTab && p.presence.open && /^[A-Z0-9]{5}$/.test(p.presence.open.code)).map(p => ({ code: p.presence.open.code, name: clean(p.presence.open.name), n: num(p.presence.open.n, 1, 4) })) : []; },
  async enter(code, host) {
    if (this.busy) return; this.busy = true; this.err = ''; { const m = document.getElementById('mperr'); if (m) { m.textContent = 'Connecting…'; m.scrollIntoView?.({ block: 'nearest' }); } }
    try {
      const r = await this.base.join('salt13-' + code.toLowerCase()); this.room = r; this.code = code; this.host = host; this.after = false; this.noHost = 0; this.st.rdy = 0; this.G = null;
      if (host) this.H = { map: this.H?.map || 'flats', ai: this.H?.ai || 0, d: this.H?.d ?? 1, t: Date.now(), kick: [] };
      this.unsub = [r.onPeers(() => this.peers(), () => this.lost())]; this.tell(); this.advert();
      try { localStorage.setItem('saltm:mp', JSON.stringify({ code, t: Date.now() })); } catch (e) {}
      this.bh = ''; this.lobby(1);
    } catch (e) { this.err = 'Could not join that game. ' + (e?.code === 'not_permitted' ? 'Your access to this page does not allow group play.' : 'Try again in a moment.'); this.ui.show('mp'); }
    this.busy = false;
  },
  lost() { if (!this.room) return; this.err = 'The connection to that game ended.'; const p = this.ui.playing() && this.on; this.leave(); if (p) this.ui.menu(); this.ui.show('mp'); },
  leave() { this.unsub.forEach(f => f()); this.unsub = []; const r = this.room; this.room = null; this.on = false; this.G = null; this.offPost?.(); clearInterval(this.timer); this.host = false; this.held = 0; try { r?.leave(); } catch (e) {} this.advert(); const w = document.getElementById('wait'); if (w) w.hidden = true; },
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
    this.H.go = { g: Math.random().toString(36).slice(2, 9), seed: 1 + (Math.random() * 90000 | 0), L: P.findIndex(p => p.id === this.cid), map: s.map, d: s.d, sky: ['day', 'dawn', 'dusk'][Math.random() * 3 | 0], P }; this.tell(); this.start(this.H.go, true);
  },
  // One phone, the lead, keeps the clock. It never waits for anybody: it closes a turn ten times a second with whatever orders have
  // reached it and tells the others. They follow a moment behind, just far enough to hide the unevenness of their own line.
  // When a line goes quiet a phone plays on by itself. Most of the time nothing was ordered meanwhile and its guess was right;
  // if something was, it goes back to the last moment it is sure of and replays from there before the next picture.
  start(go, lead) {
    const P = go.P.slice(0, 4).map(p => ({ id: String(p.id || '').slice(0, 12), n: clean(p.n), f: num(p.f, 0, 2), c: num(p.c, -1, 8), team: num(p.team, 1, 9), at: num(p.at, 0, 3), bs: bossList(p.bs) })), now = performance.now(), z = v => P.map(() => v); this.on = true; ME = P.findIndex(p => p.id === this.cid);
    this.G = { go, P, turn: 0, tick: 0, acc: 0, ep: 0, lone: 0, boss: lead ? ME : num(go.L ?? -1, -1, 3) === ME ? -1 : num(go.L ?? -1, -1, 3), bt: now, t0: now, log: {}, base: 0, n: 0, live: 0, up: 0, r: z(0), hs: z(0), sid: Math.random().toString(36).slice(2, 7), sids: z(''), got: z(0), pend: [], out: [], seq: 0, ts: z(0), gone: z(0), bad: z(0), ready: z(0), X: {}, hash: {}, last: [0, 0], arr: [], base0: 0, lag: 120, stall: 0, send: 0, sealAt: 0, pid: {}, lastPid: {}, want: 0, rx: null, pred: null, rtt: 0, said: 0 };
    demo = false; this.fresh(); this.tell(); this.offPost?.(); this.offPost = this.room.onPost((id, d) => this.got(id, d)); clearInterval(this.timer); this.timer = setInterval(() => this.beat(), 25); this.ui.begin(['day', 'dawn', 'dusk'].includes(go.sky) ? go.sky : 'day'); this.ui.startView(); this.advert(); this.hear(); this.mark();
  },
  fresh() { const G = this.G, go = G.go; newBattle({ map: MAPS[go.map] ? go.map : 'flats', vary: 1, seed: num(go.seed, 1, 99999), diff: num(go.d, 0, 2), players: G.P.map(p => ({ f: p.f, c: p.c >= 0 && COMMANDERS[p.c].f === p.f ? p.c : -1, team: p.team, bs: bossList(p.bs), ai: p.id ? 0 : 1, at: p.at, cash: 6000 })) }); S.vars.mp = 1; },
  lead() { return this.G.boss === ME; },
  nameOf(p) { return this.G?.P[p]?.n || FACTIONS[S.P[p].f].name; },
  others() { return this.G.P.map((_, p) => p).filter(p => p !== ME && this.G.P[p].id); },
  hear() { // who is on which line, from the room's list
    const G = this.G; if (!G || !this.room) return; G.pid = {}; G.info = {}; for (const q of this.crowd()) { if (q.sameTab) continue; const p = G.P.findIndex(x => x.id && x.id === String(q.presence.l?.id || '')); if (p >= 0 && p !== ME) { G.pid[p] = q.peer; G.info[p] = { at: q.updatedAt, b: q.presence.b?.g === G.go.g ? q.presence.b : null }; } } },
  mark() { const G = this.G, b = { g: G.go.g, w: G.want ? 1 : 0, r: this.room.relay ? 1 : 0 }, k = JSON.stringify(b); if (k !== G.mk) { G.mk = k; this.room.presence({ b }).catch(() => {}); } },
  weak() { const G = this.G; return this.lead() ? !!G.lone && !this.room.linked : !!G.want || performance.now() - G.bt > 2500; }, // too long without news: orders would be given to a battle that may not look like this
  queue(c) {
    const G = this.G; if (!G || S.P[ME].out) return false; if (this.weak() || S.P[ME].ai) { const t = performance.now(); if (t - (this.nag || 0) > 2500) { this.nag = t; this.ui.toast('Weak signal. Orders are paused, the battle goes on.', 1); } return false; }
    if (c[0] === 'o' && c[5]?.length > 80) { for (let i = 0; i < c[5].length; i += 80) this.queue([...c.slice(0, 5), c[5].slice(i, i + 80)]); return true; }
    if (this.lead()) G.pend.push([ME, c]); else { G.out.push([++G.seq, c]); if (!G.soon) { G.soon = 1; queueMicrotask(() => { G.soon = 0; if (this.G === G && !this.lead()) this.ask(true); }); } } return true; },
  alpha() { return Math.min(1, this.G?.acc || 0); },
  rank(ln, ep) { return (ln ? 0 : 1e6) + ep; },
  got(id, d) { // one message from another phone
    const G = this.G; if (!G || !d || d.g !== G.go.g) return; let p = +Object.keys(G.pid).find(k => G.pid[k] === id); if (!(p >= 0)) { this.hear(); p = +Object.keys(G.pid).find(k => G.pid[k] === id); if (!(p >= 0)) return; } const now = performance.now(); G.hs[p] = now;
    if (d.q && G.heard?.[p] !== d.q[1]) { (G.heard ||= {})[p] = d.q[1]; this.ui.toast(this.nameOf(p) + ': ' + SAY[num(d.q[0], 0, SAY.length - 1)]); this.ui.play('radio'); if (this.lead()) for (const o of this.others()) if (o !== p) this.post(o, { g: G.go.g, q: d.q, by: p }); }
    if (d.by !== undefined) return; if (d.st) { this.receive(d.st, p); return; }
    const ep = num(d.ep, 0, 1e6);
    if (d.b) { // the lead speaking
      if (d.bye) { if (G.boss === p) { G.bt = -1e9; G.boss = -1; } return; }
      if (p !== G.boss) { const mine = this.rank(G.lone, G.ep), his = this.rank(d.ln, ep); if (this.lead() ? his < mine || his === mine && p > ME : G.boss >= 0 && now - G.bt < 1200 && his <= mine) return; if (this.lead() || ep !== G.ep) { G.want = 1; G.rx = null; } G.boss = p; G.out = []; G.arr = []; G.top = 0; this.mark(); }
      G.lone = d.ln ? 1 : 0; if (ep !== G.ep && !G.want) { G.want = 1; G.rx = null; this.mark(); } G.bt = now; if (d.ts) { const r = now - d.ts; if (r >= 0 && r < 6e4) G.rtt = G.rtt ? G.rtt * .8 + r * .2 : r; } G.live = d.lv ? 1 : 0; G.slow = d.sl;
      if (G.want) return; if (d.old) { G.want = 1; G.rx = null; this.mark(); return; }
      while (G.out.length && G.out[0][0] <= d.a) G.out.shift(); const N = num(d.N, 0, 1e7), n = num(d.n, 0, 1e7), f = num(d.f, 1, 1e7); if (f <= G.n + 1) for (let t = G.n + 1; t <= n && t < f + 2000; t++) { G.log[t] = Array.isArray(d.w?.[t]) ? d.w[t] : 0; G.n = t; }
      if (N > (G.top || 0)) { G.top = N; G.arr.push([now, now - N * TURN * 50]); while (G.arr.length > 4 && now - G.arr[0][0] > 5000) G.arr.shift(); const L = G.arr.map(a => a[1]).sort((a, b) => a - b), j = L[Math.floor((L.length - 1) * .92)] - L[0]; G.base0 = L[0]; G.lag += (Math.min(600, 40 + j) - G.lag) * (j + 40 > G.lag ? .5 : .03); }
      return; }
    if (!this.lead()) return; // the rest is somebody reporting to me
    if (d.up) G.ready[p] = 1; G.ts[p] = [num(d.ts, 0, 1e12), now]; if (d.sid !== G.sids[p]) { G.sids[p] = String(d.sid).slice(0, 8); G.got[p] = 0; G.r[p] = 0; }
    if (d.rq) { this.feed(p, d.rq); return; } if (ep !== G.ep) { G.bad[p] = 1; return; } if (!G.X[p] || G.X[p].turn <= num(d.r, 0, 1e7)) { if (G.X[p]) G.bad[p] = 0; delete G.X[p]; } G.r[p] = Math.max(G.r[p], Math.min(num(d.r, 0, 1e7), G.n)); if (num(d.r, 0, 1e7) > G.n) G.bad[p] = 1;
    if (Array.isArray(d.h) && G.hash[d.h[0]] && d.h[1] !== G.hash[d.h[0]] && !G.bad[p]) { G.bad[p] = 1; this.fixes = (this.fixes || 0) + 1; }
    if (S.P[p].ai && !G.gone[p]) G.gone[p] = 1; if (G.gone[p] === 1 && S.P[p].ai && G.n - G.r[p] < 30 && !G.bad[p]) { G.gone[p] = 0; G.pend.push([-1, p, 0]); }
    if (Array.isArray(d.c)) for (const e of d.c) if (Array.isArray(e) && e[0] === G.got[p] + 1 && G.pend.length < 120) { G.got[p]++; G.pend.push([p, e[1]]); }
  },
  post(p, d, o) { const id = this.G.pid[p]; if (id) this.room.post(id, d, o); },
  ask(now) { // to the lead: my new orders until it has them, and how far I have heard
    const G = this.G, t = performance.now(); if (!now && t - G.send < (G.want ? 180 : G.out.length ? 90 : 200)) return; G.send = t; const d = { g: G.go.g, ep: G.ep, r: G.n, sid: G.sid, ts: Math.round(t), up: G.up, h: G.last }; if (G.want) d.rq = G.rx ? [G.rx.id, G.rx.have] : [0, 0]; else if (G.out.length) { d.c = []; let k = 0; for (const e of G.out) { k += JSON.stringify(e).length; if (d.c.length && k > 950) break; d.c.push(e); } }
    if (G.say && t - G.say.t < 1500) d.q = G.say.m; if (G.boss >= 0) this.post(G.boss, d); else for (const p of this.others()) this.post(p, d); },
  tellAll(extra) { // from the lead: every turn each phone has not confirmed yet, so a lost message is made good by the next one
    const G = this.G, t = performance.now(); if (!extra) G.send = t; for (const p of this.others()) { const from = G.r[p] + 1, d = { b: 1, g: G.go.g, ep: G.ep, N: G.n, a: G.got[p], f: from, n: from - 1, w: {}, lv: G.live, sl: G.slow }; if (G.lone) d.ln = 1; if (G.ts[p]) d.ts = G.ts[p][0] + Math.round(t - G.ts[p][1]) * 1; if (G.bad[p] || from <= G.base) d.old = 1; else { let k = 0; while (d.n < G.n) { const L = G.log[d.n + 1]; if (L) { k += JSON.stringify(L).length + 8; if (k > 1000 && Object.keys(d.w).length) break; d.w[d.n + 1] = L; } d.n++; } }
      if (G.say && t - G.say.t < 1500) d.q = G.say.m; this.post(p, d, extra ? { extra: 1 } : undefined); } },
  beat() { // the line's own clock, so it keeps talking while a battle loads or after it ends
    const G = this.G; if (!G || !this.room) return; const t = performance.now(); if (t - (G.pt || 0) > 400) { G.pt = t; this.hear(); this.mark(); if (!this.lead() && !document.hidden) this.elect(); }
    if (this.lead()) { if (G.sealAt !== G.sealS) { G.sealS = G.sealAt; G.rep = t + 45; this.tellAll(); } else if (G.rep && t > G.rep) { G.rep = 0; this.tellAll(1); } else if (t - G.send > 240) this.tellAll(); } else this.ask(); },
  elect() { // the lead has gone quiet. The best placed phone left takes the clock
    const G = this.G, t = performance.now(), q = t - G.bt; if (S.over || q < 4000 || !G.up || !this.room.linked) return; const L = this.others().filter(p => G.info?.[p] && Date.now() - G.info[p].at < 3500 && !(p === G.boss && q < 9000 && G.boss >= 0)).map(p => [G.info[p].b?.w ? 1 : 0, G.info[p].b?.r ? 0 : 1, p, G.info[p].b]).filter(a => a[3]), me = [G.want ? 1 : 0, this.room.relay ? 0 : 1, ME], best = L.every(a => (a[0] - me[0] || a[1] - me[1] || a[2] - me[2]) > 0);
    if (best || q > 11000 + ME * 1500 && q < 1e8 || q >= 1e8 && t - (G.orphan ||= t) > 6000 + ME * 1500) this.take(!L.length); },
  take(lone) { const G = this.G, t = performance.now(); if (G.pred) { for (let k = G.pred.ok + 1; k <= G.turn + (G.tick ? 1 : 0); k++) G.log[k] = 0; G.n = Math.max(G.pred.ok, G.turn + (G.tick ? 1 : 0)); G.pred = null; } Object.assign(G, { boss: ME, ep: G.ep + 1, lone: lone ? 1 : 0, live: 1, want: 0, rx: null, out: [], pend: [], base: G.n, orphan: 0, stuck: 0, X: {}, bt: t }); for (const p in G.P) { G.r[p] = 0; G.bad[p] = 1; G.got[p] = 0; G.sids[p] = ''; G.hs[p] = Math.max(G.hs[p], t - 12000); } this.mark(); },
  resign() { const G = this.G; if (!G || !this.on || S.over || !this.lead() || !this.others().some(p => performance.now() - G.hs[p] < 5000)) return; for (const p of this.others()) this.post(p, { g: G.go.g, b: 1, bye: 1, ep: G.ep }, { sure: 1 }); Object.assign(G, { boss: -1, want: 1, rx: null, bt: performance.now(), pend: [] }); this.mark(); }, // I am switching to another app: hand over the clock before the phone puts me to sleep
  side(p, v) { if (!S.P[p] || S.P[p].out || S.P[p].ai === (v ? 1 : 0)) return; S.P[p].ai = v ? 1 : 0; if (!this.G.pred) this.ui.toast(v ? this.nameOf(p) + ' has dropped out. The computer holds their side.' : this.nameOf(p) + ' is back in command.', v); },
  one() { // one tick. Orders are carried out as a turn opens
    const G = this.G, T = G.turn + 1; if (!G.tick && !G.pred) { const L = G.log[T]; if (L) { EX = true; for (const [p, c, v] of L) if (p === -1) { if (G.P[c]?.id) this.side(c, v); } else if (G.P[p]?.id) try { exec(p, c); } catch (e) {} EX = false; } }
    tick(); if (++G.tick === TURN) { G.tick = 0; G.turn = T; if (T % 20 === 0 && !G.pred) { G.hash[T] = battleHash(); G.last = [T, G.hash[T]]; delete G.hash[T - 800]; } const low = this.lead() ? T - 900 : (G.pred ? G.pred.turn : T) - 2; if (this.lead()) G.base = Math.max(G.base, low); delete G.log[low]; } },
  step(dt) {
    const G = this.G; if (!G) return; const t = performance.now(); if (!G.up) { G.up = 1; G.bt = Math.max(G.bt, t); this.mark(); }
    if (this.lead()) {
      if (!G.live) { const L = this.others().filter(p => !G.ready[p]); G.slow = L[0]; if (L.length && t - G.t0 < 30000) { this.wait('Waiting for ' + this.nameOf(L[0]) + ' to load'); return; } G.live = 1; for (const p in G.hs) G.hs[p] = t; }
      for (const p of this.others()) if (!G.gone[p] && !S.P[p].ai && !S.P[p].out && t - G.hs[p] > (G.pid[p] ? 20000 : 8000)) { G.gone[p] = 2; G.pend.push([-1, p, 1]); } else if (G.gone[p] === 2 && t - G.hs[p] < 1000) G.gone[p] = 1;
      G.acc = Math.min(G.acc + dt * TPS, 8); let n = 0; while (G.acc >= 1 && !S.over && (n++ < 5 || G.turn < G.n && performance.now() - t < 30)) { if (!G.tick && G.turn >= G.n) { const L = []; let k = 0; while (G.pend.length && (k += JSON.stringify(G.pend[0]).length) < 1400) L.push(G.pend.shift()); if (!L.length && G.pend.length) G.pend.shift(); G.n = G.turn + 1; G.log[G.n] = L.length ? L : 0; G.sealAt = G.n; } this.one(); G.acc--; }
      this.cut(); this.wait(this.weak() ? 'Weak signal. Orders are paused, the battle goes on.' : ''); return; }
    if (S.over) { this.wait(''); return; } if (!G.n && !G.want && G.turn === 0) { this.wait(G.live || G.boss < 0 || t - G.bt > 4000 ? 'Reaching the other phones' : G.slow >= 0 && G.slow !== ME && G.slow !== null ? 'Waiting for ' + this.nameOf(G.slow) + ' to load' : 'Waiting for everyone to load'); if (t - G.bt < 4000) return; }
    this.settle(); const open = () => G.tick > 0 || G.turn < G.n || !!G.pred, pos = G.turn * TURN + G.tick + G.acc; let rate = 1, err = 0;
    if (!G.pred && !G.want && G.arr.length > 1 && t - G.bt < 1500) { err = (t - G.base0 - G.lag) / 50 - TURN - pos; if (Math.abs(err) > .7) rate = 1 + Math.max(-.2, Math.min(.5, err * .05)); }
    if (err > 24 || G.n - G.turn > 24 / TURN + 12) { let n = 0; while (G.turn < G.n - 2 && !S.over && (n++ < 2 || performance.now() - t < 32)) this.one(); if (n > 6) this.hush(); G.acc = 0; this.wait(G.n - G.turn > 80 ? 'Catching up with the battle' : ''); return; }
    G.acc += dt * TPS * rate; let n = 0; while (G.acc >= 1 && n++ < 6 && !S.over) {
      if (!open()) { G.stall += dt; if (G.stall < .16 || G.stuck >= G.n && G.stuck || !G.turn && !G.want) { G.acc = Math.min(G.acc, 1); break; } G.pred = { j: JSON.stringify(S), f: JSON.stringify(FIGHT), turn: G.turn, ok: G.turn }; this.guess = (this.guess || 0) + 1; }
      G.stall = 0; this.one(); G.acc--; if (G.pred && S.over) { this.back(); G.stuck = Math.max(1, G.n); G.acc = 0; } } // never let a guess decide who won
    this.wait(this.weak() ? 'Weak signal. Orders are paused, the battle goes on.' : '');
  },
  settle() { // news has arrived about turns I played on a guess
    const G = this.G, Q = G.pred; if (!Q || G.want) return; const begun = G.turn + (G.tick ? 1 : 0); while (Q.ok < G.n && Q.ok < begun) { if (G.log[Q.ok + 1]) { this.undo = (this.undo || 0) + 1; this.back(); return; } Q.ok++; } if (Q.ok >= begun && G.n >= begun) G.pred = null; },
  back() { const G = this.G, Q = G.pred, t = performance.now(); rewind(Q.j); Object.assign(FIGHT, JSON.parse(Q.f)); G.pred = null; G.turn = Q.turn; G.tick = 0; let n = 0; while (G.turn < G.n && !S.over && (n++ < 2 || performance.now() - t < 45)) this.one(); this.hush(); },
  hush() { const K = EV.filter(e => e.e === 'over' || e.e === 'out'); EV.length = 0; EV.push(...K); }, // a replay is not shown or heard, only its result
  wait(t) { const w = document.getElementById('wait'), k = document.getElementById('waitb'); w.hidden = !t; w.classList.toggle('thin', /^Weak/.test(t)); if (k) k.hidden = true; if (t) w.querySelector('b').textContent = t; },
  // ---------- a phone that has lost the thread gets the whole battle, exact to the last digit, and replays what came after. Nobody else stops ----------
  feed(p, rq) { const G = this.G, t = performance.now(); let X = G.X[p]; if (X && (t - X.t0 > 45000 || G.turn - X.turn > 800)) X = G.X[p] = null; if (!X) { G.X[p] = { t0: t, turn: 0 }; return; } if (!X.parts) return; const have = rq[0] === X.id ? num(rq[1], 0, 999) : 0; if (have > X.have) { X.have = have; X.t = t; } if (t - X.t > 1600) { X.sent = have; X.t = t; } while (X.sent < Math.min(X.parts.length, have + 6)) { this.post(p, { g: G.go.g, st: { id: X.id, i: X.sent, m: X.parts.length, d: X.parts[X.sent], t: X.turn, ep: G.ep, ln: G.lone } }, { sure: 1 }); X.sent++; } },
  cut() { const G = this.G; if (G.tick) return; for (const p in G.X) { const X = G.X[p]; if (!X || X.parts || X.busy) continue; X.busy = 1; X.turn = G.turn; X.id = 1 + (Math.random() * 1e9 | 0); const j = JSON.stringify([S, FIGHT]); squeeze(j).then(z => { X.parts = z.match(/[\s\S]{1,3000}/g); X.sent = X.have = 0; X.t = performance.now(); }); } },
  async receive(x, p) { const G = this.G; if (!G.want || p !== G.boss || typeof x.d !== 'string') return; G.bt = performance.now(); if (G.rx?.done) return; if (!G.rx || G.rx.id !== x.id) G.rx = { id: x.id, have: 0, d: [] }; const R = G.rx; R.d[num(x.i, 0, 400)] = x.d; while (R.d[R.have] !== undefined) R.have++; if (R.have < num(x.m, 1, 400)) { this.ask(true); return; } R.done = 1;
    try { const [s, f] = JSON.parse(await unsqueeze(R.d.join(''))); if (this.G !== G || !G.want || G.rx !== R) return; const was = seen.slice(), mine = new Set(S.B.filter(b => b.sn).map(b => b.id)), sameMap = s.map === S.map && s.seed === S.seed; if (!sameMap) loadSave(JSON.stringify(s)); for (const b of s.B) b.sn = b.p === ME || mine.has(b.id) ? 1 : 0; rewind(JSON.stringify(s)); if (was.length === seen.length) seen.set(was); sight(); Object.assign(FIGHT, f);
      const T = num(x.t, 0, 1e7); Object.assign(G, { ep: num(x.ep, 0, 1e6), lone: x.ln ? 1 : 0, turn: T, n: T, tick: 0, acc: 0, log: {}, hash: {}, last: [0, 0], out: [], seq: 0, sid: Math.random().toString(36).slice(2, 7), want: 0, rx: null, pred: null, stuck: 0, stall: 0, live: 1, top: 0, arr: [] }); this.mark(); this.ui.reset(); this.ask(true); } catch (e) { G.rx = null; } },
  ended() { if (this.G) this.done = this.G.go.g; const w = document.getElementById('wait'); if (w) w.hidden = true; if (this.host && this.H) delete this.H.go; try { this.room?.presence({ go: null, H: this.host ? this.H : null }); } catch (e) {} },
  again() { this.on = false; this.G = null; this.offPost?.(); clearInterval(this.timer); this.st.rdy = 0; this.held = 0; this.noHost = 0; this.after = true; try { this.room?.presence({ b: null }); } catch (e) {} this.tell(); this.advert(); },
  say(i) { if (!this.G) return; this.G.say = { t: performance.now(), m: [i, Date.now() % 1e6] }; this.ui.toast('You: ' + SAY[i]); },
  line() { const G = this.G; if (!G) return ''; const o = this.others().filter(p => G.pid[p] && performance.now() - G.hs[p] < 4000); if (this.lead()) return o.length ? 'You are keeping the clock. ' + o.map(p => H5(this.nameOf(p)) + ': ' + (this.room.way(G.pid[p]) === 'direct' ? 'direct' : 'through a relay')).join(', ') + '.' : ''; return G.pid[G.boss] ? 'Your line: ' + (this.room.way(G.pid[G.boss]) === 'direct' ? 'direct, ' : 'through a relay, ') + Math.round(G.rtt) + ' ms.' : ''; },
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
    return `<h2>Game room</h2><p class="d">Tell your friends this code</p><p class="big">${NET.code}</p>${window.SITE ? '<button data-go="mpshare">Send invite link</button><p id="link" class="d" style="user-select:text;-webkit-user-select:text;overflow-wrap:anywhere"></p>' : ''}${M.map((m, i) => `<div class="pl" ${i > 3 ? 'style="opacity:.5"' : ''}><i style="background:${FACTIONS[m.f].css}"></i><span>${H5(m.name)}${m.me ? ' (you)' : ''}<small>${m.c < 0 ? FACTIONS[m.f].name : COMMANDERS[m.c].n}, team ${m.team}</small></span><span>${m.host ? 'Host' : m.rdy ? 'Ready' : 'Choosing'}</span></div>`).join('')}${M.length < 2 && window.SITE ? '<p class="d">Nobody else here yet. It can take ten seconds. Everyone needs the newest version: refresh the page once.<br>' + (NET.room?.state || '') + '</p>' : ''}${over ? '<p class="d">Only the first four can play.</p>' : ''}
    <p class="d">Your side</p>${row('mpf', FACTIONS.map((f, i) => [i, f.name]), me.f)}<div class="two">${row('mpc', cs, me.c)}</div>${dossier(me.f, me.c)}${buffs(me.f)}<p class="d">Your team. Same number means allies.</p>${row('mpteam', [1, 2, 3, 4].map(t => [t, t]), me.team)}
    ${NET.host ? `<p class="d">Computer players</p>${row('mpai', [0, 1, 2, 3].map(t => [t, t]), s.ai)}${s.ai ? row('mpd', DIFF.map((d, i) => [i, d.n]), s.d) : ''}<p class="d">Bosses. Each player can build the ones they have beaten in the campaigns.${me2bs()}</p>${row('mpbo', [[1, 'On'], [0, 'Off']], s.bo)}<p class="d">Map</p><div class="two">${row('mpmap', Object.keys(MAPS).map(k => [k, MAPS[k].n]), s.map)}</div>${mapCard(s.map)}<button class="go" data-go="mpgo" ${wait.length || M.length + s.ai < 2 ? 'disabled' : ''}>${wait.length ? 'Waiting for ' + H5(wait.map(m => m.name).join(', ')) : M.length + s.ai < 2 ? 'Waiting for a friend' : 'Start battle'}</button>` : `<p class="d">${s ? 'Map: ' + MAPS[s.map].n + (s.ai ? '. ' + s.ai + ' computer, ' + DIFF[s.d].n : '') : hostIn ? '' : 'The host is away or reconnecting. If this takes long, check the code.'}</p>${s ? mapCard(s.map) : ''}<button class="${me.rdy ? '' : 'go'}" data-go="mpready">${me.rdy ? 'Not ready' : 'I am ready'}</button>`}<button data-go="mpleave">Leave room</button>`; },
  mpmenu: () => `<h2>Menu</h2><p class="d">The battle keeps going while this is open. ${NET.line()}</p><button class="go" data-go="resume">Back to battle</button><p class="d">Say something</p><div class="two"><div class="r">${SAY.map((t, i) => `<button data-go="say:${i}">${t}</button>`).join('')}</div></div><div class="r"><button data-go="help">Controls</button><button data-go="opts">Settings</button></div><button data-go="mpquit">Leave battle<small>The computer can take over for you. Rejoin with code ${NET.code}.</small></button>`,
  mpend: () => { const win = S.win === S.P[ME].team; return `<h2>${win ? 'Victory' : 'Defeat'}</h2><p>${win ? 'The salt is yours. Be gracious about it.' : 'They will be talking about this one. Mostly them.'}</p>${S.P.map((P, p) => P.nt ? '' : `<div class="pl"><i style="background:${cssOf(p)}"></i><span>${H5(NET.nameOf(p))}${p === ME ? ' (you)' : ''}<small>Lost ${P.lost || 0}, stars ${P.stars}</small></span><span>${P.team === S.win ? 'Won' : 'Lost'}</span></div>`).join('')}<p class="d">${clock(S.t / TPS)} played</p><button class="go" data-go="mpagain">Back to the room</button><button data-go="mpquit">Main menu</button>`; },
};

document.addEventListener('visibilitychange', () => { if (document.hidden) NET.resign(); }); addEventListener('pagehide', () => NET.resign());
