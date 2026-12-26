// The old half of the small house on the page: the grand hall (mansion.js) from outside, at the scale the shared map uses.
// A whole stone front with its portico; behind it the roof is left off, so the fountain, the stairs and the chandelier show.
// Measured from the middle of the fountain. No lamps of its own: the windows and candles only glow.
export function manor(THREE, g, { mesh, mat, glowMat, glowDecal, brass, marble, black, hits }){
  const X = 11.5, B = -15.6, F = 12, H = 10.4, TALL = 12.4, G = 5.5, D = Math.PI / 180;            // half width, back wall, front, front height, back height, gallery floor
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tex = (n, k, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const skin = (map, roughness, o) => new THREE.MeshStandardMaterial({ map, roughness, ...o });
  const stone = skin(tex(512, 1 / 6, (c, n) => { c.fillStyle = '#cdbd9f'; c.fillRect(0, 0, n, n); for(let j = 0; j < 8; j++) for(let i = -1; i < 4; i++){ const x = i * 128 + (j % 2) * 64, v = rnd(); c.fillStyle = v < .5 ? 'rgba(255,246,224,' + v * .4 + ')' : 'rgba(104,82,54,' + (v - .5) * .34 + ')'; c.fillRect(x, j * 64, 128, 64); c.strokeStyle = 'rgba(92,74,50,.4)'; c.lineWidth = 2; c.strokeRect(x, j * 64, 128, 64); } }), .9);
  const slate = skin(tex(512, 1 / 5, (c, n) => { c.fillStyle = '#4c5259'; c.fillRect(0, 0, n, n); for(let j = 0; j < 12; j++) for(let i = -1; i < 10; i++){ const x = i * 51.2 + (j % 2) * 25.6, y = j * 42.7, v = rnd(); c.fillStyle = v < .5 ? 'rgba(255,255,255,' + v * .1 + ')' : 'rgba(0,0,0,' + (v - .5) * .22 + ')'; c.fillRect(x, y, 51.2, 42.7); c.strokeStyle = 'rgba(16,18,22,.3)'; c.lineWidth = 2; c.strokeRect(x, y, 51.2, 42.7); } }), .75);
  const check = skin(tex(512, 1 / 3.68, (c, n) => { for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){ c.fillStyle = (i + j) % 2 ? '#a99579' : '#efe5d2'; c.fillRect(i * n / 2, j * n / 2, n / 2, n / 2); } }), .4);
  const trim = mat('#e6d9bf', { roughness:.7 }), plaster = mat('#dccaa8', { roughness:.93 }), walnut = mat('#4a2514', { roughness:.42 }), red = mat('#7a2320', { roughness:.95 }), green = mat('#2d4538', { roughness:.4 }), gilt = mat('#b98a42', { metalness:.75, roughness:.36 }), lawn = mat('#71875a', { roughness:1 }), hedge = mat('#3f5d3c', { roughness:.95 });
  const pane = glowMat('#ffc67c', 1.05), candle = glowMat('#ffdca6', 2.4);
  const box = (w, h, d, m, x, y, z, p = g) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, p);
  const cyl = (r0, r1, h, m, x, y, z, n = 24, p = g) => mesh(new THREE.CylinderGeometry(r1, r0, h, n), m, x, y + h / 2, z, p);
  const lathe = (pts, m, x, y, z, n = 32, p = g) => mesh(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), n), m, x, y, z, p);
  const ext = (sh, d) => new THREE.ExtrudeGeometry(sh, { depth:d, bevelEnabled:false, curveSegments:14 });
  const poly = pts => { const s = new THREE.Shape(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); s.closePath(); return s; };
  const arch = (P, x, y0, w, y1) => { const p = new P(); p.moveTo(x - w / 2, y0); p.lineTo(x + w / 2, y0); p.lineTo(x + w / 2, y1 - w / 2); p.absarc(x, y1 - w / 2, w / 2, 0, Math.PI, false); p.closePath(); return p; };
  const ring = (r0, r1, a0, a1, h, m, y, p = g) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0 * D, a1 * D, false); s.absarc(0, 0, r0, a1 * D, a0 * D, true); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth:h, bevelEnabled:false, curveSegments:a1 - a0 > 90 ? 64 : 5 }).rotateX(-Math.PI / 2), m, 0, y, 0, p); };
  const tube = (pts, r, m, p = g) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), 40, r, 7), m, 0, 0, 0, p);
  // a wall with real openings: built flat, facing +z, then turned into place. wins: [x, sill, width, top]
  const wall = (x, z, ry, len, h, m, wins, back) => { const w = new THREE.Group(); w.position.set(x, 0, z); w.rotation.y = ry; g.add(w);
    const s = poly([[-len / 2, 0], [len / 2, 0], [len / 2, h], [-len / 2, h]]); wins.forEach(q => s.holes.push(arch(THREE.Path, ...q))); mesh(ext(s, .6), m, 0, 0, -.6, w);
    wins.forEach(q => { const f = arch(THREE.Shape, q[0], q[1] - .16, q[2] + .5, q[3] + .25); f.holes.push(arch(THREE.Path, ...q)); mesh(ext(f, .14), trim, 0, 0, 0, w); if(back === undefined) return;
      const pn = mesh(new THREE.PlaneGeometry(q[2] + .1, q[3] - q[1] + .1), pane, q[0], (q[1] + q[3]) / 2, -.34, w); pn.castShadow = false; box(.07, q[3] - q[1], .08, trim, q[0], q[1], -.3, w); for(let y = q[1] + 1.1; y < q[3] - .4; y += 1.1) box(q[2], .06, .08, trim, q[0], y, -.3, w); box(q[2] + .6, .16, .4, trim, q[0], q[1] - .22, .1, w); }); return w; };

  // ---------- the ground it stands on ----------
  box(2 * X + 1.4, 2.2, F - B + 1.4, stone, 0, -2.22, (F + B) / 2); const fl = mesh(new THREE.ShapeGeometry(poly([[-X, -F], [X, -F], [X, -B], [-X, -B]])), check, 0, .02, 0, g); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  box(2 * X + 1.4, .7, 7.6, lawn, 0, -2.22, F + 4.4); box(4.2, .06, 4.4, trim, 0, -1.54, F + 6);
  box(11.2, 1.5, 3.4, stone, 0, -1.5, F + 1.6); [0, 1, 2].forEach(i => box(7.2 - i * -.5, 1.5 - (i + 1) * .38, .62, trim, 0, -1.5, F + 3.6 + i * .6));
  [-1, 1].forEach(s => [7.4, 10.2].forEach(x => { cyl(.5, .62, .8, trim, s * x, -1.52, F + 5.4); mesh(new THREE.ConeGeometry(.95, 3.4, 20), hedge, s * x, .95, F + 5.4, g); }));
  [-1, 1].forEach(s => box(2.9, 1.1, .9, hedge, s * 8.8, -1.52, F + 1.5));

  // ---------- the front ----------
  const up = 6.7, wn = [-6.9, 6.9].flatMap(x => [[x, 1.5, 1.7, 5.3], [x, up, 1.5, 9.1]]);
  wall(0, F, 0, 2 * X - 5, H, stone, [...wn, [0, .1, 2.9, 6]], 1);
  [-1, 1].forEach(s => { const door = new THREE.Group(); door.position.set(s * .7, 0, F - .2); g.add(door); box(1.34, 4.5, .16, walnut, 0, .1, 0, door); [.5, 2.5].forEach(y => box(.86, 1.6, .06, mat('#5d321d', { roughness:.4 }), 0, y, .1, door)); mesh(new THREE.SphereGeometry(.09, 12, 10), brass, -s * .5, 2.3, .16, door); });
  // two corner towers under pointed slate
  [-1, 1].forEach(s => { const x = s * 10.1, z = F - 1.7, W = 3.8; box(W, H + .8, W, stone, x, 0, z);
    const face = (ry, dx, dz) => [[1.5, 5.3], [up, 9.1]].forEach(q => { const f = new THREE.Group(); f.position.set(x + dx, 0, z + dz); f.rotation.y = ry; g.add(f); const pn = mesh(new THREE.ShapeGeometry(arch(THREE.Shape, 0, q[0], 1.5, q[1]), 14), pane, 0, 0, .02, f); pn.castShadow = false; const fr = arch(THREE.Shape, 0, q[0] - .16, 1.95, q[1] + .24); fr.holes.push(arch(THREE.Path, 0, q[0], 1.5, q[1])); mesh(ext(fr, .16), trim, 0, 0, 0, f); box(.07, q[1] - q[0], .06, trim, 0, q[0], .06, f); for(let y = q[0] + 1.1; y < q[1] - .3; y += 1.1) box(1.5, .06, .06, trim, 0, y, .06, f); });
    face(0, 0, W / 2); face(s * Math.PI / 2, s * W / 2, 0);
    box(W + .5, .4, W + .5, trim, x, H + .6, z); box(W + .24, .2, W + .24, trim, x, 5.9, z); const r = mesh(new THREE.ConeGeometry(2.95, 1.9, 4, 1).toNonIndexed(), slate, x, H + 1.95, z, g); r.geometry.computeVertexNormals(); r.rotation.y = Math.PI / 4;
    { const u = r.geometry.attributes.uv; for(let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 16, u.getY(i) * 3); } lathe([[0, 0], [.2, 0], [.1, .25], [.24, .5], [0, .95]], gilt, x, H + 2.8, z, 14); });
  // cornice, a balustrade along the top, urns
  box(2 * X - 7, .42, 1.2, trim, 0, H - .1, F - .2); box(2 * X - 7, .2, .85, trim, 0, 5.9, F - .2); box(2 * X - 7, .2, .5, trim, 0, H + 1.18, F - .3); for(let x = -7.7; x <= 7.75; x += .44) lathe([[.1, 0], [.15, .25], [.07, .6], [.11, .88]], trim, x, H + .32, F - .3, 8);
  // the portico: four columns and a gable
  [-4.5, -1.95, 1.95, 4.5].forEach(x => { box(1, .3, 1, trim, x, 0, F + 2.3); lathe([[.5, 0], [.5, .14], [.4, .24], [.4, .5], [.33, 6.3], [.44, 6.45], [.5, 6.7]], trim, x, .3, F + 2.3, 22); box(1.06, .22, 1.06, trim, x, 7, F + 2.3); });
  box(10.9, .75, 3.3, trim, 0, 7.2, F + 1.4); mesh(ext(poly([[-5.75, 0], [5.75, 0], [0, 2.5]]), 3.5), trim, 0, 7.95, F - .4, g); mesh(ext(poly([[-4.4, .3], [4.4, .3], [0, 2.1]]), .06), stone, 0, 7.95, F + 3.1, g); mesh(new THREE.CylinderGeometry(.52, .52, .1, 28), gilt, 0, 8.95, F + 3.18, g).rotation.x = Math.PI / 2;
  [-1, 1].forEach(s => { const m = mesh(new THREE.BoxGeometry(6.6, .16, 3.8), slate, s * 2.95, 9.33, F + 1.4, g); m.rotation.z = -s * Math.atan2(2.5, 5.75); const u = m.geometry.attributes.uv; for(let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6.6, u.getY(i) * 3.8); });
  { const l = mesh(new THREE.SphereGeometry(.3, 16, 12), candle, 0, 6.2, F + 1.7, g); l.castShadow = false; }

  // ---------- the two walls behind, and the roof over them ----------
  const side = [-10.5, -5.2, 0, 5.2].map(z => [z, 6.3, 1.9, 11]);
  wall(-X, -1.8, Math.PI / 2, F - B, TALL, plaster, side.map(q => [-q[0] - 1.8, q[1], q[2], q[3]]), 1); wall(0, B, 0, 2 * X, TALL, plaster, []);
  box(.6, 1, 12.4, stone, X - .1, 0, 2.6); box(.8, .16, 12.6, trim, X - .1, 1, 2.6);                               // the wall that was cut away
  const RZ = 4, RH = 4.4, slope = (len, x, z, ry) => { const s = mesh(ext(poly([[-.9, 0], [RZ, 0], [RZ, .3], [0, RH], [-.9, RH]]), len), slate, x, TALL, z, g); s.rotation.y = ry; return s; };
  slope(2 * X + 1, X, B - .3, -Math.PI / 2).name = 'back'; slope(F - B - 3.2, -X - .3, B - .3, 0);
  box(2 * X + .8, .36, .5, trim, 0, TALL - .06, B + RZ - .3); box(.5, .36, F - B - 3.4, trim, -X + RZ - .3, TALL - .06, -3.4); box(2 * X + 1.6, .24, .7, trim, 0, TALL + RH, B - .7); box(.7, .24, F - B - 2.8, trim, -X - .7, TALL + RH, -3.4);
  const dormer = (x, z, ry) => { const d = new THREE.Group(); d.position.set(x, TALL + .7, z); d.rotation.y = ry; g.add(d); box(1.7, 2, 2.6, trim, 0, 0, -1.3, d); const pn = mesh(new THREE.ShapeGeometry(arch(THREE.Shape, 0, .25, 1, 1.85), 14), pane, 0, 0, .02, d); pn.castShadow = false; box(.06, 1.5, .06, trim, 0, .25, .04, d); const r = mesh(ext(poly([[-1.15, 0], [1.15, 0], [0, .95]]), 3), slate, 0, 2, -2.7, d); r.castShadow = true; };
  [-2.6, 2.6, 7.8].forEach(x => dormer(x, B + 2.9, 0)); [-6.6, -1.4, 3.8].forEach(z => dormer(-X + 2.9, z, Math.PI / 2));
  [[5.2, B - .1], [-X - .1, 1.2]].forEach(q => { box(1.5, 5.4, 1.1, stone, q[0], TALL + 1.6, q[1]); box(1.8, .3, 1.4, trim, q[0], TALL + 6.9, q[1]); [-.36, .36].forEach(e => cyl(.24, .2, .7, mat('#a4644a', { roughness:.9 }), q[0] + e, TALL + 7.2, q[1], 12)); });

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
  [['#1d6b74', -7.6, 2.6], ['#a5421c', -3.6, 2], ['#31374a', 0, 3], ['#b98f3e', 3.8, 2], ['#3f5d3c', 7.6, 2.6]].forEach(q => { box(q[2] + .4, 2.9, .14, gilt, q[1], G + 1.7, B + .1); box(q[2], 2.5, .05, mat(q[0], { roughness:.9 }), q[1], G + 1.9, B + .2); });
  // the fountain, with the mascot on top
  ring(3.5, 4.3, 0, 359.99, .03, green, .02); ring(4.28, 4.38, 0, 359.99, .04, brass, .02);
  lathe([[3, 0], [3, .14], [2.85, .2], [2.8, .53], [2.97, .62], [2.97, .76], [2.6, .77], [2.55, .1], [0, .1]], marble, 0, .02, 0, 48); lathe([[.8, .1], [.5, .46], [.34, .85], [.4, 1.1], [.3, 1.5], [.5, 1.75], [1.2, 1.96], [1.5, 2.2], [1.42, 2.24], [0, 2.02]], marble, 0, .02, 0, 40); lathe([[.32, 2], [.2, 2.5], [.2, 2.9], [.34, 3.1], [.75, 3.3], [.82, 3.46], [0, 3.3]], marble, 0, .02, 0, 32);
  const water = mat('#5f9d9a', { roughness:.08, metalness:.1 }); [[2.56, .62], [1.36, 2.16], [.7, 3.4]].forEach(q => { const w = mesh(new THREE.CircleGeometry(q[0], 40).rotateX(-Math.PI / 2), water, 0, q[1], 0, g); w.castShadow = false; });
  const fallM = new THREE.MeshStandardMaterial({ color:'#e4f2f0', transparent:true, opacity:.34, roughness:.2, depthWrite:false, side:THREE.DoubleSide }); [[1.48, 1.85, 2.2, .62], [.8, 1.02, 3.45, 2.16]].forEach(q => { const p = []; for(let i = 0; i <= 8; i++){ const u = i / 8; p.push([q[0] + (q[1] - q[0]) * Math.sqrt(u), q[2] + (q[3] - q[2]) * u * u]); } const w = lathe(p, fallM, 0, 0, 0, 40); w.castShadow = false; });
  { const m = new THREE.Group(); m.position.set(0, 4.25, 0); m.rotation.y = .62; g.add(m); mesh(new THREE.SphereGeometry(.86, 32, 24), mat('#f6f1e8', { roughness:.25 }), 0, 0, 0, m); [-.27, .27].forEach(x => { const e = mesh(new THREE.SphereGeometry(.14, 14, 12), black, x, .1, .79, m); e.scale.z = .5; }); }
  // the chandelier hangs from one rib of the ceiling, left in place
  { const pts = []; for(let i = 0; i <= 20; i++){ const a = Math.PI * i / 20; pts.push([Math.cos(a) * (X - .2), TALL - 4.4 + Math.sin(a) * 6.2, -.0]); } const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); [...pts].reverse().forEach(p => s.lineTo(p[0] * .955, p[1] - .42)); s.closePath(); mesh(ext(s, .5), trim, 0, 0, -.25, g); box(.7, TALL - 4.4, .7, trim, X - .25, 0, 0);
    const y = 9.3; cyl(.05, .05, TALL + 1.4 - y, brass, 0, y, 0, 8); [[2, 0], [1.25, 1.2], [.5, 2.2]].forEach(q => { mesh(new THREE.TorusGeometry(q[0], .07, 8, 48), brass, 0, y + q[1], 0, g).rotation.x = Math.PI / 2; });
    const c = mat('#fff3df', { roughness:.12 }); for(let i = 0; i < 24; i++){ const a = i / 24 * 6.283, S = (r0, y0, r1, y1, sag) => tube([[Math.cos(a) * r0, y0, Math.sin(a) * r0], [Math.cos(a) * (r0 + r1) / 2, (y0 + y1) / 2 - sag, Math.sin(a) * (r0 + r1) / 2], [Math.cos(a) * r1, y1, Math.sin(a) * r1]], .035, c).castShadow = false; S(1.25, y + 1.2, 2, y, .25); S(.5, y + 2.2, 1.25, y + 1.2, .2); S(2, y, .15, y - 1.2, .35); if(i % 2){ const f = mesh(new THREE.SphereGeometry(.12, 10, 8), candle, Math.cos(a) * 2.1, y + .42, Math.sin(a) * 2.1, g); f.scale.y = 1.7; f.castShadow = false; } } }

  // warm light, painted on: the chandelier on the floor and stairs, the gallery wall, the front steps
  const F2 = Math.PI / 2; glowDecal(g, 0, .09, .5, 24, 25, .5, -F2); glowDecal(g, 0, G + .08, -10.5, 20, 9, .4, -F2); [-7, 0, 7].forEach(x => glowDecal(g, x, G + 3.6, B + .3, 7, 6, .4)); glowDecal(g, 0, .06, F + 1.7, 10, 4.5, .5, -F2); glowDecal(g, 0, 3.6, F + .12, 9, 8, .4);

  // ---------- the walled garden that joins it to the modern rooms ----------
  const Z = -24.4; box(2 * X + 1.4, .7, 16.2, lawn, 0, -.72, Z); box(3.4, .06, 16.2, trim, 5, 0, Z); box(.7, 2.4, 16.2, stone, -X - .35, -.72, Z); box(.95, .2, 16.3, trim, -X - .35, 1.68, Z);
  [-29.5, -24.4, -19.3].forEach(z => [1.9, 8.1].forEach(x => { cyl(.42, .5, .6, trim, x, .02, z); mesh(new THREE.SphereGeometry(.95, 20, 14), hedge, x, 1.35, z, g); })); [-28.5, -20.5].forEach(z => box(8.4, 1.1, .8, hedge, -5.6, 0, z)); [-9.8, -1.6].forEach(x => box(.8, 1.1, 8, hedge, x, 0, -24.5));
  lathe([[1.5, 0], [1.5, .5], [1.1, .62], [.45, .9], [.4, 1.9], [.7, 2.1], [0, 2.1]], marble, -5.7, 0, -24.5, 30); lathe([[.42, 0], [.3, .9], [.42, 1.6], [.2, 2.05], [.27, 2.4], [.18, 2.7], [0, 2.75]], marble, -5.7, 2.1, -24.5, 20);

  const zone = box(2 * X + 1.4, TALL, F - B + 3, black, 0, 0, (F + B) / 2 + 1); zone.visible = false; hits.push(zone);
}
