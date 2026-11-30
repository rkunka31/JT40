// Live sync for the hosted site.
// Provides the same small API the page used on claude.ai:
//   window.claude.use('db')        -> doc(path).set/delete/onSnapshot, collection(name).onSnapshot
//   window.claude.use('downloads') -> save({filename, data})
// Data lives behind /api/state and /api/doc. Clients poll every few seconds.
(() => {
  const POLL_MS = 3000;
  const PIN_KEY = 'forty-edit-pin';
  const getPin = () => { try { return localStorage.getItem(PIN_KEY) || ''; } catch { return ''; } };
  const setPin = v => { try { v ? localStorage.setItem(PIN_KEY, v) : localStorage.removeItem(PIN_KEY); } catch {} };
  // ?pin=1234 in the link stores the PIN on this device, then hides it from the address bar.
  try {
    const u = new URL(location.href), p = u.searchParams.get('pin');
    if (p) { setPin(p); u.searchParams.delete('pin'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
  } catch {}

  let docs = {}, ver = -1, started = false, timer = 0;
  const docSubs = new Map(); // path -> Set<cb>
  const colSubs = new Map(); // name -> Set<cb>
  const err = (code, msg) => Object.assign(new Error(msg || code), { code });

  const snap = (path, data) => ({
    id: path.split('/').pop(), exists: data != null,
    data: () => (data == null ? undefined : JSON.parse(JSON.stringify(data))),
    metadata: { fromCache: false },
  });
  function emitDoc(path) { (docSubs.get(path) || []).forEach(cb => { try { cb(snap(path, docs[path])); } catch (e) { console.error(e); } }); }
  function emitCol(name) {
    const pre = name + '/';
    const q = { docs: Object.keys(docs).filter(p => p.startsWith(pre) && !p.slice(pre.length).includes('/')).map(p => snap(p, docs[p])) };
    (colSubs.get(name) || []).forEach(cb => { try { cb(q); } catch (e) { console.error(e); } });
  }
  function emitAll() { docSubs.forEach((_, p) => emitDoc(p)); colSubs.forEach((_, n) => emitCol(n)); }

  async function poll() {
    clearTimeout(timer);
    try {
      const r = await fetch(`/api/state?since=${ver}`, { cache: 'no-store', headers: { 'x-edit-pin': getPin() } });
      if (r.ok) {
        const j = await r.json();
        if (!j.unchanged) { docs = j.docs || {}; ver = j.ver; emitAll(); }
      }
    } catch { /* offline: keep last data, try again */ }
    timer = setTimeout(poll, document.hidden ? POLL_MS * 4 : POLL_MS);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && started) poll(); });

  async function write(method, path, data, retry = true) {
    const r = await fetch(`/api/doc?path=${encodeURIComponent(path)}`, {
      method, headers: { 'Content-Type': 'application/json', 'x-edit-pin': getPin() },
      body: method === 'PUT' ? JSON.stringify(data) : undefined,
    });
    if (r.status === 401) {
      const p = retry && window.prompt('Enter the edit PIN to save changes on this device:');
      if (p) { setPin(p.trim()); return write(method, path, data, false); }
      setPin('');
      throw err('invalid_argument', 'Edit PIN required');
    }
    if (r.status === 413) throw err('quota_exceeded');
    if (!r.ok) throw err('unavailable', 'Save failed');
    if (method === 'PUT') docs[path] = data; else delete docs[path];
    poll();
  }

  const db = {
    doc: path => ({
      set: data => write('PUT', path, data),
      delete: () => write('DELETE', path),
      onSnapshot(cb) {
        if (!docSubs.has(path)) docSubs.set(path, new Set());
        docSubs.get(path).add(cb);
        if (ver >= 0) cb(snap(path, docs[path]));
        return () => docSubs.get(path).delete(cb);
      },
    }),
    collection: name => ({
      onSnapshot(cb) {
        if (!colSubs.has(name)) colSubs.set(name, new Set());
        colSubs.get(name).add(cb);
        if (ver >= 0) emitCol(name);
        return () => colSubs.get(name).delete(cb);
      },
    }),
  };

  const downloads = {
    async save({ filename, data }) {
      const url = URL.createObjectURL(new Blob([data], { type: /\.json$/.test(filename) ? 'application/json' : 'text/html' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: filename });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
  };

  window.claude = {
    async use(name) {
      if (name === 'downloads') return downloads;
      if (name !== 'db') throw err('unsupported');
      if (!started) {
        // First load decides whether shared storage is reachable.
        const r = await fetch('/api/state', { cache: 'no-store', headers: { 'x-edit-pin': getPin() } }).catch(() => null);
        if (!r || !r.ok) return null;
        const j = await r.json();
        docs = j.docs || {}; ver = j.ver; started = true;
        timer = setTimeout(poll, POLL_MS);
      }
      return db;
    },
  };
})();
