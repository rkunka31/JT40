// GET /api/state[?since=<ver>] -> { ver, docs } or { ver, unchanged: true }
import { readAll, canEdit, fail } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { ver, docs } = await readAll();
    const since = Number(req.query.since);
    const edit = canEdit(req);
    if (Number.isFinite(since) && since === ver && req.query.since !== '') return res.status(200).json({ ver, unchanged: true, edit });
    res.status(200).json({ ver, docs, edit });
  } catch (e) { fail(res, e); }
}
