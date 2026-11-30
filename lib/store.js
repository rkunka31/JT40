// Shared storage for the tournament, kept in Upstash Redis.
// Every document lives in one Redis hash (field = path, value = JSON).
// A version counter goes up on every write so clients can skip unchanged polls.
import { timingSafeEqual } from 'node:crypto';

const HASH = 'forty:docs';
const VER = 'forty:ver';
const MAX_BYTES = 200_000;
export const PATH_RE = /^(t\/(config|draft|side)|scores\/r[1-5]-[A-Za-z0-9_-]{1,40})$/;

function creds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function redis(cmds, atomic = false) {
  const c = creds();
  if (!c) { const e = new Error('Storage is not connected'); e.status = 503; throw e; }
  const r = await fetch(`${c.url}/${atomic ? 'multi-exec' : 'pipeline'}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) { const e = new Error(`Storage error ${r.status}`); e.status = 502; throw e; }
  const out = await r.json();
  const bad = out.find(x => x && x.error);
  if (bad) { const e = new Error(bad.error); e.status = 502; throw e; }
  return out.map(x => x.result);
}

export async function readAll() {
  const [ver, flat] = await redis([['GET', VER], ['HGETALL', HASH]]);
  const docs = {};
  for (let i = 0; i + 1 < (flat || []).length; i += 2) {
    try { docs[flat[i]] = JSON.parse(flat[i + 1]); } catch { /* skip bad entry */ }
  }
  return { ver: +ver || 0, docs };
}

export async function writeDoc(path, data) {
  const json = JSON.stringify(data);
  if (json.length > MAX_BYTES) { const e = new Error('Document too large'); e.status = 413; throw e; }
  const [, ver] = await redis([['HSET', HASH, path, json], ['INCR', VER]], true);
  return ver;
}

export async function deleteDoc(path) {
  const [, ver] = await redis([['HDEL', HASH, path], ['INCR', VER]], true);
  return ver;
}

// Optional edit PIN. With EDIT_PIN unset, anyone with the link can edit.
export function canEdit(req) {
  const pin = process.env.EDIT_PIN;
  if (!pin) return true;
  const got = Buffer.from(String(req.headers['x-edit-pin'] || ''));
  const want = Buffer.from(pin);
  return got.length === want.length && timingSafeEqual(got, want);
}

export function fail(res, e) {
  res.status(e.status || 500).json({ error: e.status ? e.message : 'Server error' });
}
