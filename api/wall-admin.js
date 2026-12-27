// Review queue for the visitor wall. Only David can use it: every request must carry the
// password set as WALL_ADMIN_KEY in the Vercel project settings (header x-wall-key).
//   GET  /api/wall-admin?list=pending|approved      -> { pins:[{ id, name, note, at }] }
//   GET  /api/wall-admin?img=<id>&from=pending|approved   -> the photo
//   POST /api/wall-admin  <- { id, action:'approve' | 'reject' | 'remove' }   -> { ok:true }

const crypto = require('node:crypto');
const { list, get, copy, del } = require('@vercel/blob');

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const WALL = { pending: 'wall/pending/', approved: 'wall/approved/' };
const WISHES = { pending: 'wishes/pending/', approved: 'wishes/approved/' };   // same queue for lotus wishes: add ?kind=wishes, or kind:'wishes' when posting

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
function allowed(req) {
  const key = process.env.WALL_ADMIN_KEY;
  if (!key || key.length < 12) return false;
  return crypto.timingSafeEqual(hash(req.headers['x-wall-key'] || ''), hash(key));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let s = ''; req.on('data', c => { s += c; if (s.length > 4096) req.destroy(); }); req.on('end', () => resolve(s)); req.on('error', reject);
  });
}
async function readJson(pathname) {
  const r = await get(pathname, { access: 'private' });
  return r && r.statusCode === 200 ? JSON.parse(await new Response(r.stream).text()) : null;
}
async function urlsFor(folder, id) {
  const { blobs } = await list({ prefix: folder + id, limit: 10 });
  return blobs;
}

module.exports = async (req, res) => {
  if (!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) || !process.env.WALL_ADMIN_KEY) return send(res, 503, { error: 'not-set-up' });
  if (!allowed(req)) { await new Promise(r => setTimeout(r, 600)); return send(res, 401, { error: 'wrong-key' }); }
  const q = new URL(req.url, 'http://local').searchParams;
  try {
    if (req.method === 'GET') {
      const from = (q.get('kind') === 'wishes' ? WISHES : WALL)[q.get('from') || q.get('list')];
      if (!from) return send(res, 400, { error: 'bad-request' });
      const img = q.get('img');
      if (img) {
        if (!ID.test(img)) return send(res, 400, { error: 'bad-request' });
        const r = await get(from + img + '.jpg', { access: 'private' });
        if (!r || r.statusCode !== 200) return send(res, 404, { error: 'not-found' });
        res.statusCode = 200; res.setHeader('Content-Type', 'image/jpeg'); res.setHeader('Cache-Control', 'no-store');
        return res.end(Buffer.from(await new Response(r.stream).arrayBuffer()));
      }
      const { blobs } = await list({ prefix: from, limit: 1000 });
      const metas = blobs.filter(b => b.pathname.endsWith('.json')).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
      const pins = (await Promise.all(metas.map(b => readJson(b.pathname).catch(() => null)))).filter(Boolean);
      return send(res, 200, { pins });
    }
    if (req.method === 'POST') {
      let body; try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, 400, { error: 'bad-request' }); }
      const { id, action } = body || {};
      if (!ID.test(String(id))) return send(res, 400, { error: 'bad-request' });
      const wish = body.kind === 'wishes', FOLDERS = wish ? WISHES : WALL;
      if (action === 'approve') {
        const src = await urlsFor(FOLDERS.pending, id);
        if (src.length < (wish ? 1 : 2)) return send(res, 404, { error: 'not-found' });
        if (!wish) await copy(FOLDERS.pending + id + '.jpg', FOLDERS.approved + id + '.jpg', { access: 'private', contentType: 'image/jpeg' });
        await copy(FOLDERS.pending + id + '.json', FOLDERS.approved + id + '.json', { access: 'private', contentType: 'application/json' });
        await del(src.map(b => b.url));
        return send(res, 200, { ok: true });
      }
      if (action === 'reject' || action === 'remove') {
        const src = await urlsFor(action === 'reject' ? FOLDERS.pending : FOLDERS.approved, id);
        if (src.length) await del(src.map(b => b.url));
        return send(res, 200, { ok: true });
      }
      return send(res, 400, { error: 'bad-request' });
    }
    return send(res, 405, { error: 'bad-request' });
  } catch (e) {
    return send(res, 502, { error: 'failed' });
  }
};
