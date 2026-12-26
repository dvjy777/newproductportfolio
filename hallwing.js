// The hall's side of the small house on the page: the grand hall (mansion.js) from outside, built the way the rest of the house is.
// Walnut panels, concrete pillars, black-framed glass, timber beams and thin floating roofs; the rooms upstairs reach back to the original house.
// Measured from the middle of the fountain. No lamps of its own: the windows and candles only glow.
export function hallWing(THREE, g, { mesh, mat, glowMat, glowDecal, brass, marble, black, hits, woodTex, timber, concrete, plaster, glassMat, roof, airy }){
  const X = 11.5, B = -15.6, K = -28.7, F = 12, G = 5.5, TALL = 11.9, D = Math.PI / 180;            // half width, the gallery's back wall, the far end, the front, the upper floor, the roofline
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tex = (n, k, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const skin = (map, roughness, o) => new THREE.MeshStandardMaterial({ map, roughness, ...o });
  const check = skin(tex(512, 1 / 3.68, (c, n) => { for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ c.fillStyle = (i + j) % 2 ? '#a99579' : '#efe5d2'; c.fillRect(i * n / 2, j * n / 2, n / 2, n / 2); } }), .4);
  const trim = mat('#e6d9bf', { roughness:.7 }), walnut = mat('#4a2514', { roughness:.42 }), red = mat('#7a2320', { roughness:.95 }), green = mat('#2d4538', { roughness:.4 }), hedge = mat('#3f5d3c', { roughness:.95 });
  const candle = glowMat('#ffdca6', 2.4);
  const box = (w, h, d, m, x, y, z, p = g) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, p);
  const cyl = (r0, r1, h, m, x, y, z, n = 24, p = g) => mesh(new THREE.CylinderGeometry(r1, r0, h, n), m, x, y + h / 2, z, p);
  const lathe = (pts, m, x, y, z, n = 32, p = g) => mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), n), m, x, y, z, p);
  const ext = (sh, d) => new THREE.ExtrudeGeometry(sh, { depth:d, bevelEnabled:false, curveSegments:14 });
  const poly = pts => { const s = new THREE.Shape(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); return s; };
  const arch = (P, x, y0, w, y1) => { const p = new P(); p.moveTo(x - w / 2, y0); p.lineTo(x + w / 2, y0); p.lineTo(x + w / 2, y1 - w / 2); p.absarc(x, y1 - w / 2, w / 2, 0, Math.PI, false); p.closePath(); return p; };
  const ring = (r0, r1, a0, a1, h, m, y, p = g) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0 * D, a1 * D, false); s.absarc(0, 0, r0, a1 * D, a0 * D, true); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth:h, bevelEnabled:false, curveSegments:a1 - a0 > 90 ? 64 : 5 }).rotateX(-Math.PI / 2), m, 0, y, 0, p); };
  const tube = (pts, r, m, p = g) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), 40, r, 7), m, 0, 0, 0, p);
  const ROOMS = [[-6.8, -18.4], [6.8, -18.4], [-6.8, -25.9], [6.8, -25.9]];
  // ---------- the shell, in the materials of the glass wing and the living room ----------
  const panel = new THREE.MeshStandardMaterial({ map:woodTex(.25, 1 / 12), roughness:.55 }), wood = new THREE.MeshStandardMaterial({ map:woodTex(3, 3), color:'#ffe9c8', emissive:'#b98a58', emissiveIntensity:.42, roughness:.45 }), teak = new THREE.MeshStandardMaterial({ map:woodTex(1, 1), color:'#d08a56', roughness:.42 }), frame = mat('#1c120c', { roughness:.4 }), edge = mat('#8f8a82', { roughness:.85 }), shoji = glowMat('#ffbe6e', .95);
  const conc = concrete.clone(); conc.map = concrete.map.clone(); conc.map.repeat.set(2, 2); conc.map.needsUpdate = true;
  const clear = new THREE.MeshBasicMaterial({ color:'#d4e4ea', transparent:true, opacity:.13, depthWrite:false, side:THREE.DoubleSide });
  const post = (x, z, y0, y1) => box(.8, y1 - y0, .8, conc, x, y0, z), beam = (w, h, d, x, y, z) => box(w, h, d, timber, x, y, z);
  const glass = (x0, z0, x1, z1, y0, y1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.9)), w = new THREE.Mesh(new THREE.PlaneGeometry(L, y1 - y0), clear); w.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); w.rotation.y = x0 === x1 ? Math.PI / 2 : 0; w.renderOrder = 3; g.add(w); for(let i = 0; i <= n; i++) box(.09, y1 - y0, .09, frame, x0 + (x1 - x0) * i / n, y0, z0 + (z1 - z0) * i / n); [y0, y1].forEach(y => box(Math.abs(x1 - x0) + .16, .2, Math.abs(z1 - z0) + .16, frame, (x0 + x1) / 2, y - .1, (z0 + z1) / 2)); };
  // a tall walnut wall with the living room's arches in it, and a plaster band above with lit paper panels
  const tall = (x, z, ry, len, wins, lights) => { const w = new THREE.Group(); w.position.set(x, 0, z); w.rotation.y = ry; g.add(w); const s = poly([[-len / 2, 0], [len / 2, 0], [len / 2, 10], [-len / 2, 10]]); wins.forEach(q => s.holes.push(arch(THREE.Path, ...q))); mesh(ext(s, .5), panel, 0, 0, -.5, w);
    wins.forEach(q => { const f = arch(THREE.Shape, ...q); f.holes.push(arch(THREE.Path, q[0], q[1] + .12, q[2] - .24, q[3] - .12)); mesh(ext(f, .24), frame, 0, 0, -.3, w); const p = new THREE.Mesh(new THREE.ShapeGeometry(arch(THREE.Shape, ...q), 20), glassMat); p.position.z = -.3; w.add(p); });
    box(len, 3.4, .5, plaster, 0, 10, -.25, w); box(len, .28, .5, timber, 0, 9.9, .06, w); lights.forEach(q => { mesh(new THREE.BoxGeometry(1.75, 1.75, .06), shoji, q, 11.9, .04, w).castShadow = false; }); };
  const len = F - K, mid = (F + K) / 2;
  tall(-X, mid, Math.PI / 2, len, [7.6, 2.4, -2.8].map(z => [-(z - mid), 1.7, 2.7, 8.4]).concat([[-(-18.4 - mid), G + 1, 1.9, 9.4], [-(-25.9 - mid), G + 1, 1.9, 9.4]]), [0, 1, 2, 3, 4].map(i => 17.4 - i * 2.05));
  tall(0, K, 0, 2 * X, [[-6.8, G + 1, 1.9, 9.4], [0, G + .1, 2.6, 9.6], [6.8, G + 1, 1.9, 9.4]], [0, 1, 2, 3, 4].map(i => -10 + i * 2.05));

  // ---------- the ground it stands on: one slab with the rest of the house, a timber deck and planting out front ----------
  box(2 * X + 1, .6, F - B + .6, edge, 0, -.62, (F + B) / 2); const fl = mesh(new THREE.ShapeGeometry(poly([[-X, -F], [X, -F], [X, -B], [-X, -B]])), check, 0, .02, 0, g); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  box(2 * X + 1, .5, 6.2, edge, 0, -.72, F + 3.3); box(2 * X + .7, .16, 5.9, wood, 0, -.24, F + 3.3); [0, 1].forEach(i => box(7, .3, 1.1, edge, 0, -.72 - i * .3, F + 6.9 + i * .9));
  [-1, 1].forEach(s => { box(5.4, .7, 2.1, timber, s * 8.3, -.1, F + 4.6); box(5.1, .1, 1.8, mat('#3f5130', { roughness:1 }), s * 8.3, .56, F + 4.6); for(let i = 0; i < 6; i++){ const q = mesh(new THREE.SphereGeometry(.42 + (i % 3) * .12, 12, 9), hedge, s * 8.3 - 2 + i * .8, .8, F + 4.4 + (i % 2) * .4, g); q.scale.y = .75; } });
  airy(g, -8.9, .5, F + 4.6, .85, '#9fb43c'); airy(g, 8.6, .5, F + 4.6, .7, '#b3bf45');

  // ---------- the front: glass between concrete pillars, and a teak door under its own thin roof ----------
  [-1, 1].forEach(s => { post(s * (X + .1), F, -.3, TALL); post(s * 3.5, F, 0, TALL); glass(s * 3.9, F, s * (X - .3), F, .1, TALL - .3); box(1.5, 6.6, .4, panel, s * 2.45, 0, F); const door = new THREE.Group(); door.position.set(s * .84, 0, F); g.add(door); box(1.6, 6.2, .22, teak, 0, .1, 0, door); box(.08, 2.4, .16, frame, -s * .56, 2.1, .2, door); });
  box(6.6, .4, .5, timber, 0, 6.6, F); glass(-3.1, F, 3.1, F, 7, TALL - .3); roof(g, -5, 5, F - .4, F + 4.4, 6.95, [[-2.6, F + 2.4], [0, F + 2.4], [2.6, F + 2.4]]); [-1, 1].forEach(s => beam(.4, 6.8, .4, s * 4.2, -.1, F + 3.8));
  // timber over the hall, resting on the walnut wall and on pillars by the glass wing
  [F - .1, 5.9, 0, -7.4].forEach((z, i) => { beam(2 * X + .8, .8, .6, 0, TALL - .5, z); if(i) post(X + .1, z, 0, TALL - .5); }); [-X + .5, X].forEach(x => beam(.5, .6, F - B, x, TALL - 1.05, (F + B) / 2));

  // ---------- upstairs, behind the gallery: a long hallway, a second one across it, and four rooms ----------
  box(2 * X + .4, G - .3, B - K, conc, 0, 0, (B + K) / 2); box(2 * X + .6, .5, B - K + .2, edge, 0, G - .52, (B + K) / 2); box(2 * X, .06, B - K, wood, 0, G - .02, (B + K) / 2); box(1.9, .05, B - K, red, 0, G + .04, (B + K) / 2); box(2 * X, .05, 1.2, red, 0, G + .035, -22.15);
  const low = (x0, z0, x1, z1, h = 2.2) => { box(Math.abs(x1 - x0) + .26, h, Math.abs(z1 - z0) + .26, plaster, (x0 + x1) / 2, G, (z0 + z1) / 2); box(Math.abs(x1 - x0) + .36, .14, Math.abs(z1 - z0) + .36, walnut, (x0 + x1) / 2, G + h, (z0 + z1) / 2); };
  [-1, 1].forEach(s => { low(s * 1.9, B, s * X, B); low(s * 1.9, B, s * 1.9, -17.2); low(s * 1.9, -19, s * 1.9, -21.2); low(s * 1.9, -21.2, s * X, -21.2); low(s * 1.9, -23.1, s * X, -23.1); low(s * 1.9, -23.1, s * 1.9, -25); low(s * 1.9, -26.8, s * 1.9, K); }); low(X, B, X, K);
  const cush = mat('#b0713a', { roughness:.95 }), cream = mat('#eadfcb', { roughness:.95 }), rug = (x, z, r, c) => cyl(r, r, .05, mat(c, { roughness:1 }), x, G + .05, z, 40);
  { const [x, z] = ROOMS[0]; rug(x, z, 2.1, '#1d6b74'); const s = ring(1.35, 2.15, 20, 160, .62, cush, G + .1); s.position.set(x, G + .1, z + .1); const b = ring(1.95, 2.2, 20, 160, 1.15, cush, G + .1); b.position.set(x, G + .1, z + .1); cyl(.62, .62, .5, walnut, x, G + .1, z + .1); box(.5, 2, 2.2, marble, -X + .3, G, z + .2); box(.1, 1.1, 1.2, glowMat('#ff9a3c', 1.6), -X + .56, G + .15, z + .2); }          // the drawing room
  { const [x, z] = ROOMS[1], C = ['#7a2320', '#1d6b74', '#c98f3c', '#31374a', '#eadfcb', '#3f5d3c'].map(c => mat(c, { roughness:.9 })); box(8.6, 2.7, .55, walnut, x, G, -20.75); for(let r = 0; r < 3; r++) for(let i = 0; i < 26; i++) box(.24, .55 + rnd() * .16, .3, C[rnd() * 6 | 0], x - 4 + i * .32, G + .15 + r * .86, -20.4); rug(x, z + .5, 1.9, '#7a2320'); box(2.6, .12, 1.2, walnut, x, G + 1, z + .5); [-1.1, 1.1].forEach(e => box(.12, 1, 1, walnut, x + e, G, z + .5)); mesh(new THREE.SphereGeometry(.24, 14, 10), candle, x + .9, G + 1.5, z + .4, g).castShadow = false; }                                                                    // the old library
  { const [x, z] = ROOMS[2]; [[-2.6, 0, 1], [0, -.8, 1.25], [2.6, 0, 1]].forEach(q => { cyl(.62, .62, .9, marble, x + q[0], G, z + q[1]); lathe([[.4, 0], [.26, .7], [.36, 1.25], [.18, 1.6], [.22, 1.85], [.14, 2.1], [0, 2.15]].map(p => [p[0] * q[2], p[1] * q[2]]), marble, x + q[0], G + .9, z + q[1], 18); }); }                          // the sculpture room
  { const [x, z] = ROOMS[3]; rug(x, z + .3, 2.3, '#c98f3c'); box(2.9, .5, 3.4, walnut, x, G + .1, z - .4); box(2.7, .4, 3.2, cream, x, G + .55, z - .4); box(2.75, .12, 1.7, mat('#1d6b74', { roughness:1 }), x, G + .9, z + .4); [-.65, .65].forEach(e => box(1, .28, .6, cream, x + e, G + .95, z - 1.5)); [-1.45, 1.45].forEach(e => [-2.1, 1.3].forEach(f => cyl(.08, .08, 3.2, walnut, x + e, G, z + f, 10))); [-1.45, 1.45].forEach(e => box(.12, .12, 3.5, walnut, x + e, G + 3.15, z - .4)); [-2.1, 1.3].forEach(f => box(3, .12, .12, walnut, x, G + 3.15, z + f)); }     // the guest room
  roof(g, -X - 1.6, -.6, K - 1.8, K + 3.4, 14.6, [[-9, K + 1.8], [-6, K + 1.8], [-3, K + 1.8]]); [-7.6, 0, 7.6].forEach(x => beam(.5, .7, B - K, x, TALL - .6, (B + K) / 2)); beam(2 * X + .6, .8, .6, 0, TALL - .5, B); post(X + .1, B, 0, TALL - .5);

  // ---------- the hall ----------
  box(2 * X, .5, 7.3, trim, 0, G - .5, B + 3.65); box(2 * X, .04, 7.2, walnut, 0, G, B + 3.65); ring(6.2, 9.4, 62, 118, .5, trim, G - .5); ring(6.2, 9.4, 62, 118, .04, red, G);
  const balus = (x, z, y) => lathe([[.09, 0], [.13, .2], [.05, .5], [.09, .82]], walnut, x, y, z, 7), P = (r, a) => [Math.cos(a * D) * r, -Math.sin(a * D) * r];
  [-1, 1].forEach(s => { const n = 14, a0 = -20, a1 = 62, h = G / n;
    for(let i = 0; i < n; i++){ const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, u = s > 0 ? [a, b] : [180 - b, 180 - a]; ring(6.2, 9.4, u[0], u[1], h * (i + 1), trim, 0); ring(6.7, 8.9, u[0], u[1], .05, red, h * (i + 1));
      const m = s > 0 ? (a + b) / 2 : 180 - (a + b) / 2; [6.35, 9.25].forEach(r => { const p = P(r, m); balus(p[0], p[1], h * (i + 1)); }); }
    [6.35, 9.25].forEach(r => { const pts = []; for(let i = 0; i <= 10; i++){ const a = a0 + (a1 - a0) * i / 10, p = P(r, s > 0 ? a : 180 - a); pts.push([p[0], G * Math.min(1, i / 10 + .06) + .9, p[1]]); } tube(pts, .11, walnut); const e = P(r, s > 0 ? a0 : 180 - a0); cyl(.2, .2, 1.7, walnut, e[0], 0, e[1], 14); mesh(new THREE.SphereGeometry(.3, 16, 12), walnut, e[0], 1.95, e[1], g); });
    box(X - 4.6, .14, .22, walnut, s * (X + 4.4) / 2, G + .84, B + 7.2); for(let x = 4.7; x < X; x += .5) balus(s * x, B + 7.2, G);
    const col = P(6.7, s > 0 ? 66 : 114); lathe([[.42, 0], [.32, .3], [.28, 4.6], [.42, 5]], trim, col[0], 0, col[1], 20); });
  { const pts = []; for(let a = 62; a <= 118; a += 7) pts.push([P(6.35, a)[0], G + .9, P(6.35, a)[1]]); tube(pts, .11, walnut); for(let a = 63; a < 118; a += 4) balus(P(6.35, a)[0], P(6.35, a)[1], G); }
  [['#1d6b74', 1, 3], ['#a5421c', 5.4, 2.4], ['#31374a', 9.4, 3]].forEach(q => { box(.14, 2.9, q[2] + .4, walnut, -X + .12, 1.9, -q[1]); box(.05, 2.5, q[2], mat(q[0], { roughness:.9 }), -X + .22, 2.1, -q[1]); });
  // the fountain, with the mascot on top
  ring(3.5, 4.3, 0, 359.99, .03, green, .02); ring(4.28, 4.38, 0, 359.99, .04, brass, .02);
  lathe([[3, 0], [3, .14], [2.85, .2], [2.8, .53], [2.97, .62], [2.97, .76], [2.6, .77], [2.55, .1], [0, .1]], marble, 0, .02, 0, 48); lathe([[.8, .1], [.5, .46], [.34, .85], [.4, 1.1], [.3, 1.5], [.5, 1.75], [1.2, 1.96], [1.5, 2.2], [1.42, 2.24], [0, 2.02]], marble, 0, .02, 0, 40); lathe([[.32, 2], [.2, 2.5], [.2, 2.9], [.34, 3.1], [.75, 3.3], [.82, 3.46], [0, 3.3]], marble, 0, .02, 0, 32);
  const water = mat('#5f9d9a', { roughness:.08, metalness:.1 }); [[2.56, .62], [1.36, 2.16], [.7, 3.4]].forEach(q => { const w = mesh(new THREE.CircleGeometry(q[0], 40).rotateX(-Math.PI / 2), water, 0, q[1], 0, g); w.castShadow = false; });
  const fallM = new THREE.MeshStandardMaterial({ color:'#e4f2f0', transparent:true, opacity:.34, roughness:.2, depthWrite:false, side:THREE.DoubleSide }); [[1.48, 1.85, 2.2, .62], [.8, 1.02, 3.45, 2.16]].forEach(q => { const p = []; for(let i = 0; i <= 8; i++){ const u = i / 8; p.push([q[0] + (q[1] - q[0]) * Math.sqrt(u), q[2] + (q[3] - q[2]) * u * u]); } const w = lathe(p, fallM, 0, 0, 0, 40); w.castShadow = false; });
  { const m = new THREE.Group(); m.position.set(0, 4.25, 0); m.rotation.y = .62; g.add(m); mesh(new THREE.SphereGeometry(.86, 32, 24), mat('#f6f1e8', { roughness:.25 }), 0, 0, 0, m); [-.27, .27].forEach(x => { const e = mesh(new THREE.SphereGeometry(.14, 14, 12), black, x, .1, .79, m); e.scale.z = .5; }); }
  // the chandelier hangs from one rib of the ceiling, left in place
  { const y = 8.7; cyl(.05, .05, TALL - .5 - y, brass, 0, y, 0, 8); [[2, 0], [1.25, 1.2], [.5, 2.2]].forEach(q => { mesh(new THREE.TorusGeometry(q[0], .07, 8, 48), brass, 0, y + q[1], 0, g).rotation.x = Math.PI / 2; });
    const c = mat('#fff3df', { roughness:.12 }); for(let i = 0; i < 24; i++){ const a = i / 24 * 6.283, S = (r0, y0, r1, y1, sag) => tube([[Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a) * (r0 + r1) / 2, (y0 + y1) / 2 - sag, Math.sin(a) * (r0 + r1) / 2], [Math.cos(a) * r1, y1, Math.sin(a) * r1]], .035, c).castShadow = false; S(1.25, y + 1.2, 2, y, .25); S(.5, y + 2.2, 1.25, y + 1.2, .2); S(2, y, .15, y - 1.2, .35); if(i % 2){ const f = mesh(new THREE.SphereGeometry(.12, 10, 8), candle, Math.cos(a) * 2.1, y + .42, Math.sin(a) * 2.1, g); f.scale.y = 1.7; f.castShadow = false; } } }

  // warm light, painted on: the chandelier on the floor and stairs, the gallery wall, the front steps
  const F2 = Math.PI / 2; glowDecal(g, 0, .09, .5, 24, 25, .5, -F2); glowDecal(g, 0, G + .08, -10.5, 20, 9, .4, -F2); glowDecal(g, -X + .3, 7, -4, 16, 9, .4, 0, F2); glowDecal(g, 0, .06, F + 2, 10, 5, .4, -F2); ROOMS.forEach(r => glowDecal(g, r[0], G + .1, r[1], 9, 6.4, .42, -F2)); glowDecal(g, 0, G + .1, (B + K) / 2, 5, 13, .5, -F2);

  const zone = box(2 * X + 1.4, TALL, F - K + 2, black, 0, 0, (F + K) / 2 + 1); zone.visible = false; hits.push(zone);
}
