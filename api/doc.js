// PUT /api/doc?path=<path>   body: the document JSON
// DELETE /api/doc?path=<path>
import { PATH_RE, writeDoc, deleteDoc, canEdit, fail } from '../lib/store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const path = String(req.query.path || '');
  if (!PATH_RE.test(path)) return res.status(400).json({ error: 'Bad path' });
  if (!canEdit(req)) return res.status(401).json({ error: 'Edit PIN required' });
  try {
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Body must be a JSON object' });
      return res.status(200).json({ ver: await writeDoc(path, body) });
    }
    if (req.method === 'DELETE') return res.status(200).json({ ver: await deleteDoc(path) });
    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) { fail(res, e); }
}
