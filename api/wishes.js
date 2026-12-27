// New year wishes left on the lotus on the home page.
// A wish only comes here when the visitor chose "Everyone". It waits privately until David approves it (wall-admin.html);
// wishes kept to "Just me" stay in the visitor's browser and are never sent.
//   GET  /api/wishes   -> { wishes:[{ id, t, c, at }] }   approved wishes, newest first
//   POST /api/wishes   <- { t:'the wish', c:'color name', consent:true }   -> { ok:true }
// Errors come back as { error:'not-set-up' | 'bad-request' | 'too-big' | 'full' | 'failed' }.

const crypto = require('node:crypto');
const { put, list, get } = require('@vercel/blob');

const MAX_PENDING = 500, SHOWN = 60;
const COLORS = ['pearl', 'rose', 'amber', 'leaf', 'sky', 'violet'];
const ready = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const clean = (s, n) => String(s || '').replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);

function send(res, status, body, cache) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cache || 'no-store');
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const parts = [];
    req.on('data', c => { size += c.length; if (size > 2048) { reject(Object.assign(new Error('big'), { code: 'too-big' })); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error', reject);
  });
}
async function readJson(pathname) {
  const r = await get(pathname, { access: 'private' });
  return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
}

module.exports = async (req, res) => {
  if (!ready()) return send(res, 503, { error: 'not-set-up' });
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: 'wishes/approved/', limit: 1000 });
      const newest = blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)).slice(0, SHOWN);
      const wishes = (await Promise.all(newest.map(b => readJson(b.pathname).catch(() => null)))).filter(Boolean).map(w => ({ id: w.id, t: w.t, c: w.c, at: w.at }));
      return send(res, 200, { wishes }, 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
    }
    if (req.method === 'POST') {
      let body;
      try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, e.code === 'too-big' ? 413 : 400, { error: e.code || 'bad-request' }); }
      const t = clean(body && body.t, 80), c = COLORS.includes(body && body.c) ? body.c : 'pearl';
      if (!body || body.consent !== true || !t) return send(res, 400, { error: 'bad-request' });
      const { blobs } = await list({ prefix: 'wishes/pending/', limit: 1000 });
      if (blobs.length >= MAX_PENDING) return send(res, 429, { error: 'full' });
      const id = crypto.randomUUID(), at = new Date().toISOString();
      await put('wishes/pending/' + id + '.json', JSON.stringify({ id, t, c, at }), { access: 'private', contentType: 'application/json' });
      return send(res, 201, { ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'bad-request' });
  } catch (e) {
    return send(res, 502, { error: 'failed' });
  }
};
