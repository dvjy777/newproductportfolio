// The visitor wall in the brick room on the home page.
// Visitors send a photo with a first name and a short note; it waits privately until David approves it.
// Only approved photos are ever served. Photos live in a *private* Vercel Blob store, so nothing has a public link.
//   GET  /api/wall            -> { pins:[{ id, name, note, at }] }   approved pins, newest first
//   GET  /api/wall?img=<id>   -> the approved photo (JPEG)
//   POST /api/wall            <- { image:'data:image/jpeg;base64,…', name, note, consent:true }  -> { ok:true }
// Errors come back as { error:'not-set-up' | 'bad-request' | 'too-big' | 'full' | 'failed' }.

const crypto = require('node:crypto');
const { put, list, get } = require('@vercel/blob');

const MAX_BYTES = 450 * 1024;          // photos are resized in the browser first, so real ones are far smaller
const MAX_PENDING = 300;               // stop taking new photos if this many are waiting for review
const SHOWN = 48;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const ready = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);

function send(res, status, body, cache) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cache || 'no-store');
  res.end(JSON.stringify(body));
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const parts = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('big'), { code: 'too-big' })); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJson(pathname) {
  const r = await get(pathname, { access: 'private' });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text());
}

async function approved() {
  const { blobs } = await list({ prefix: 'wall/approved/', limit: 1000 });
  const metas = blobs.filter(b => b.pathname.endsWith('.json'))
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)).slice(0, SHOWN);
  const pins = await Promise.all(metas.map(b => readJson(b.pathname).catch(() => null)));
  return pins.filter(Boolean).map(p => ({ id: p.id, name: p.name, note: p.note, at: p.at }));
}

module.exports = async (req, res) => {
  if (!ready()) return send(res, 503, { error: 'not-set-up' });
  const q = new URL(req.url, 'http://local').searchParams;
  try {
    if (req.method === 'GET') {
      const img = q.get('img');
      if (img) {
        if (!ID.test(img)) return send(res, 400, { error: 'bad-request' });
        const r = await get('wall/approved/' + img + '.jpg', { access: 'private' });
        if (!r || r.statusCode !== 200) return send(res, 404, { error: 'not-found' });
        res.statusCode = 200;
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600');
        return res.end(Buffer.from(await new Response(r.stream).arrayBuffer()));
      }
      return send(res, 200, { pins: await approved() }, 'public, max-age=30, s-maxage=60, stale-while-revalidate=300');
    }

    if (req.method === 'POST') {
      let body;
      try { body = JSON.parse(await readBody(req, MAX_BYTES * 1.4 + 4096)); }
      catch (e) { return send(res, e.code === 'too-big' ? 413 : 400, { error: e.code || 'bad-request' }); }
      const name = clean(body.name, 24), note = clean(body.note, 80);
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.image || ''));
      if (body.consent !== true || !name || !m) return send(res, 400, { error: 'bad-request' });
      const jpg = Buffer.from(m[1], 'base64');
      if (jpg.length > MAX_BYTES) return send(res, 413, { error: 'too-big' });
      if (jpg[0] !== 0xff || jpg[1] !== 0xd8) return send(res, 400, { error: 'bad-request' });   // must really be a JPEG

      const { blobs } = await list({ prefix: 'wall/pending/', limit: 1000 });
      if (blobs.filter(b => b.pathname.endsWith('.json')).length >= MAX_PENDING) return send(res, 429, { error: 'full' });

      const id = crypto.randomUUID(), at = new Date().toISOString();
      await put('wall/pending/' + id + '.jpg', jpg, { access: 'private', contentType: 'image/jpeg' });
      await put('wall/pending/' + id + '.json', JSON.stringify({ id, name, note, at }), { access: 'private', contentType: 'application/json' });
      return send(res, 201, { ok: true });
    }

    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'bad-request' });
  } catch (e) {
    return send(res, 502, { error: 'failed' });
  }
};
