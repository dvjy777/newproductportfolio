// Reads a public Apple Music or Spotify playlist and returns its songs, for the music player on the home page.
// Visitors paste a playlist link into the player's search box; the page calls /api/playlist?url=<link>.
// No accounts or keys: both services show public playlists on ordinary web pages, and this reads those pages.
//   Apple Music -> { source:'apple', name, ids:[Apple song ids] }   (the page then looks up their previews)
//   Spotify     -> { source:'spotify', name, cover, tracks:[{ name, artist, preview, link }] }
// Errors come back as { error:'bad-link' | 'private' | 'not-found' | 'unreadable' }.

const AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const MAX = 200;

async function page(url) {
  const r = await fetch(url, { headers: { 'User-Agent': AGENT, 'Accept-Language': 'en-US,en' }, redirect: 'follow', signal: AbortSignal.timeout(9000) });
  if (r.status === 404) throw Object.assign(new Error('404'), { code: 'not-found' });
  if (!r.ok) throw Object.assign(new Error(String(r.status)), { code: 'unreadable' });
  return r.text();
}

function scriptJson(html, id) {
  const m = html.match(new RegExp('<script[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)</script>'));
  if (!m) throw Object.assign(new Error('no data'), { code: 'unreadable' });
  return JSON.parse(m[1]);
}

async function apple(u) {
  const parts = u.pathname.split('/').filter(Boolean);
  if (parts.includes('library') || /\/p\.[\w-]+/.test(u.pathname)) return { error: 'private' };
  const id = (u.pathname.match(/pl\.[\w-]+/) || [])[0];
  if (!parts.includes('playlist') || !id) return { error: 'bad-link' };
  const store = /^[a-z]{2}$/.test(parts[0]) ? parts[0] : 'us';
  const html = await page('https://music.apple.com/' + store + '/playlist/x/' + id);
  const data = scriptJson(html, 'serialized-server-data');
  const ids = [], seen = new Set();
  (function walk(o) {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (!o || typeof o !== 'object') return;
    const cd = o.contentDescriptor;
    if (cd && cd.kind === 'song' && o.title) {
      const sid = cd.identifiers && cd.identifiers.storeAdamID;
      if (sid && !seen.has(sid)) { seen.add(sid); ids.push(Number(sid)); }
    }
    for (const k in o) walk(o[k]);
  })(data);
  const t = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const name = t.replace(/[‎‏]/g, '').replace(/\s*-\s*Playlist\s*-\s*Apple Music\s*$/i, '').replace(/&amp;/g, '&').trim();
  return { source: 'apple', name: name || 'Your playlist', ids: ids.slice(0, MAX) };
}

async function spotify(u) {
  const id = (u.pathname.match(/playlist\/([A-Za-z0-9]{22})/) || [])[1];
  if (!id) return { error: 'bad-link' };
  const html = await page('https://open.spotify.com/embed/playlist/' + id);
  const e = scriptJson(html, '__NEXT_DATA__')?.props?.pageProps?.state?.data?.entity;
  if (!e || !Array.isArray(e.trackList)) return { error: 'private' };
  const tracks = e.trackList.filter((t) => t && t.title && t.audioPreview && t.audioPreview.url).slice(0, MAX).map((t) => ({
    name: t.title,
    artist: String(t.subtitle || '').replace(/ /g, ' '),
    preview: t.audioPreview.url,
    link: t.uri ? 'https://open.spotify.com/track/' + t.uri.split(':').pop() : '',
  }));
  const cover = (e.coverArt && e.coverArt.sources && e.coverArt.sources[0] && e.coverArt.sources[0].url) || '';
  return { source: 'spotify', name: e.name || 'Your playlist', cover, tracks };
}

module.exports = async (req, res) => {
  const send = (code, body) => {
    res.statusCode = code;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', code === 200 ? 's-maxage=900, stale-while-revalidate=3600' : 'no-store');
    res.end(JSON.stringify(body));
  };
  let u;
  try {
    const raw = new URL(req.url, 'http://local').searchParams.get('url') || '';
    u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw);
  } catch (e) { return send(400, { error: 'bad-link' }); }
  // only these two sites, so this can't be used to fetch anything else
  const host = u.hostname.toLowerCase();
  try {
    let out;
    if (host === 'music.apple.com' || host === 'embed.music.apple.com') out = await apple(u);
    else if (host === 'open.spotify.com') out = await spotify(u);
    else return send(400, { error: 'bad-link' });
    if (out.error) return send(out.error === 'bad-link' ? 400 : 404, out);
    return send(200, out);
  } catch (e) {
    return send(e.code === 'not-found' ? 404 : 502, { error: e.code || 'unreadable' });
  }
};
