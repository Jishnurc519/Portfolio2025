// Salt Meridian: saves. Written to this browser at once, and copied to the player's private online store when signed in,
// so a battle can carry on from another device. Keys: auto, s1, s2, s3, prog, set. An empty d marks a deleted save.
const store = {
  mem: {}, db: null, q: {}, busy: {}, onchange() {},
  get(k) { const r = this.mem[k]; return r && r.d ? r : null; },
  put(k, d, n, cloud = true) { const r = { t: Date.now(), n: n || '', d }; this.mem[k] = r; try { localStorage.setItem('saltm:' + k, JSON.stringify(r)); } catch (e) { this.full = true; } if (cloud) this.push(k); },
  del(k) { this.put(k, ''); },
  async push(k) {
    this.q[k] = 1; if (!this.db || this.busy[k]) return; this.busy[k] = 1;
    while (this.q[k]) { this.q[k] = 0; try { await this.db.doc(this.path + '/' + k).set(this.mem[k]); this.synced = true; } catch (e) { break; } }
    this.busy[k] = 0;
  },
  async open() {
    for (const k of ['auto', 's1', 's2', 's3', 'prog', 'set']) try { const r = JSON.parse(localStorage.getItem('saltm:' + k)); if (r && typeof r.d === 'string') this.mem[k] = r; } catch (e) {}
    try {
      if (!window.claude?.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return; this.path = 'data/users/' + id;
      const snap = await db.collection(this.path).get(), cloud = {};
      for (const s of snap.docs) cloud[s.id] = s.data();
      this.db = db;
      for (const k in cloud) { const r = cloud[k]; if (typeof r?.d === 'string' && (!this.mem[k] || r.t > this.mem[k].t)) { this.mem[k] = { t: r.t, n: String(r.n || ''), d: r.d }; try { localStorage.setItem('saltm:' + k, JSON.stringify(this.mem[k])); } catch (e) {} } }
      for (const k in this.mem) if (!cloud[k] || this.mem[k].t > cloud[k].t) this.push(k);
      this.synced = true; this.onchange();
    } catch (e) {}
  },
};
