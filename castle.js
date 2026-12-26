// The tower and the tide room from outside: a stone tower that winds up from the end of the mansion's hallway, and the rock under the glass wing,
// with lit windows in it. The rooms inside are in castlerooms.js. Our own design, no one else's castle.
export const TOWER = [-66.8, 21], D = Math.PI / 180;
const noise = (a, b) => { const s = Math.sin(a * 12.99 + b * 78.23) * 43758.5; return s - Math.floor(s); };
export function blocks(THREE, base, line, rx, ry, n = 8){                                              // rows of cut stone
  const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'), h = 512 / n; k.fillStyle = line; k.fillRect(0, 0, 512, 512); const col = new THREE.Color(), hsl = {}; new THREE.Color(base).getHSL(hsl);
  for(let r = 0; r < n; r++) for(let i = -1; i < 5; i++){ const x = i * 128 + (r % 2) * 64, v = noise(r + 1, (i + 4) % 4 + 1); col.setHSL(hsl.h + (v - .5) * .02, hsl.s, hsl.l + (v - .5) * .09); k.fillStyle = '#' + col.getHexString(); k.beginPath(); k.roundRect(x + 2, r * h + 2, 124, h - 4, 6); k.fill(); }
  for(let i = 0; i < 1600; i++){ k.fillStyle = i % 2 ? 'rgba(255,245,220,.05)' : 'rgba(30,18,8,.06)'; k.fillRect(noise(i, 1) * 512, noise(i, 2) * 512, 2 + noise(i, 3) * 7, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const archShape = (THREE, w, h, P = THREE.Shape, x = 0, y = 0) => { const s = new P(), a = x - w / 2, b = x + w / 2, m = y + h - w * .62, q = y + h - w * .16; s.moveTo(a, y); s.lineTo(b, y); s.lineTo(b, m); s.quadraticCurveTo(b, q, x, y + h); s.quadraticCurveTo(a, q, a, m); s.closePath(); return s; };
// a lump of rock hanging under a floor
export function crag(THREE, x0, x1, z0, z1, y, deep, m){
  const V = [], I = [], N = 44, R = 9, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = (x1 - x0) / 2, b = (z1 - z0) / 2;
  for(let r = 0; r <= R; r++) for(let i = 0; i < N; i++){ const t = r / R, w = i / N * 6.283, c = Math.cos(w), s = Math.sin(w), q = 1 / Math.pow(Math.pow(Math.abs(c), 7) + Math.pow(Math.abs(s), 7), 1 / 7), k = (1 - Math.pow(t, 1.5) * .9) * (r ? .9 + noise(i, r) * .16 : 1); V.push(cx + c * q * a * k, y - deep * t * (r ? .88 + noise(r, i) * .24 : 1), cz + s * q * b * k); if(r < R){ const p = r * N + i, n = r * N + (i + 1) % N; I.push(p, n, p + N, n, n + N, p + N); } }
  const e = V.length / 3; V.push(cx, y - deep * 1.06, cz, cx, y, cz); for(let i = 0; i < N; i++) I.push(R * N + i, R * N + (i + 1) % N, e, i, e + 1, (i + 1) % N);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
export const rockMat = THREE => new THREE.MeshStandardMaterial({ color:'#6d5a4a', roughness:1, flatShading:true, side:THREE.DoubleSide });

export function towerOutside(THREE, g, { mesh, mat, glowMat, glowDecal, brass, black, hits, timber }){
  const t = new THREE.Group(); t.position.set(TOWER[0], 0, TOWER[1]); g.add(t);
  const stone = (rx, ry, o) => new THREE.MeshStandardMaterial({ map:blocks(THREE, '#cdb48c', '#957b58', rx, ry), roughness:.92, ...o }), body = stone(3, 3), top = stone(4, 1), cap = mat('#dcc7a0', { roughness:.9 }), warm = glowMat('#ffbd62', 1.5), slate = mat('#2b1d17', { roughness:.75 }), frame = mat('#1c120c', { roughness:.4 }), red = new THREE.MeshStandardMaterial({ color:'#c57a4c', roughness:.9, side:THREE.DoubleSide });
  const lathe = (p, m, y = 0, n = 48) => mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), m, 0, y, 0, t), at = (a, r, y, ry = 0) => { const q = new THREE.Group(); q.position.set(Math.cos(a) * r, y, Math.sin(a) * r); q.rotation.y = Math.PI / 2 - a + ry; t.add(q); return q; };
  const win = (a, r, y, w, h) => { const q = at(a, r, y), s = archShape(THREE, w + .5, h + .35); s.holes.push(archShape(THREE, w, h, THREE.Path)); mesh(new THREE.ExtrudeGeometry(s, { depth:.22, bevelEnabled:false }), cap, 0, -.1, -.06, q); const p = mesh(new THREE.ShapeGeometry(archShape(THREE, w, h), 8), warm, 0, 0, .02, q); p.castShadow = false; mesh(new THREE.BoxGeometry(.07, h, .06), frame, 0, h / 2, .05, q); [.35, .62].forEach(k => mesh(new THREE.BoxGeometry(w, .06, .06), frame, 0, h * k, .05, q)); };
  const rock = crag(THREE, -7.4, 7.4, -7.4, 7.4, -.5, 11, rockMat(THREE)); t.add(rock);
  lathe([[7, -.6], [6.5, .4], [5.6, 2.2], [5.3, 3]], body); lathe([[5.3, 3], [4.8, 23]], body);
  // the stair, winding up the outside in a stone ledge with lit steps
  const TURN = 2.6, N = 112, step = new THREE.InstancedMesh(new THREE.BoxGeometry(1.7, .5, .92), cap, N), wall = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, 1.25, .92), body, N), mm = new THREE.Matrix4(), e = new THREE.Euler(), qq = new THREE.Quaternion(), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  for(let i = 0; i < N; i++){ const a = -.35 - i / N * TURN * 6.283, y = 1 + i / N * 21, r = 5.3 - (y - 3) * .025; qq.setFromEuler(e.set(0, -a, 0)); step.setMatrixAt(i, mm.compose(P.set(Math.cos(a) * (r + .6), y, Math.sin(a) * (r + .6)), qq, one)); wall.setMatrixAt(i, mm.compose(P.set(Math.cos(a) * (r + 1.45), y + .4, Math.sin(a) * (r + 1.45)), qq, one)); }
  [step, wall].forEach(o => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; t.add(o); });
  for(let i = 0; i < 15; i++){ const u = (i + .5) / 15, a = -.35 - u * TURN * 6.283; win(a, 5.32 - (u * 21) * .024, 2.6 + u * 21 - (u > .9 ? 1.5 : 0), .85, 2); }
  // the round room at the top, wider than the tower that holds it
  lathe([[4.8, 21.5], [5.2, 22.4], [6.9, 24], [7, 24.6]], cap); for(let i = 0; i < 20; i++){ const q = at(i / 20 * 6.283, 5.9, 22.2); mesh(new THREE.BoxGeometry(.45, 1.7, 1.5), cap, 0, .5, 0, q); }
  lathe([[6.6, 24.5], [6.6, 32]], top); lathe([[6.6, 31.6], [7.1, 31.8], [7.1, 32.4], [6.6, 32.4]], cap); for(let i = 0; i < 9; i++) win(i / 9 * 6.283 + .35, 6.62, 25.6, 1.75, 5);
  lathe([[8, 31.9], [6.4, 34.4], [4.2, 38.2], [2, 42.6], [.5, 46.4], [0, 47.4]], slate); lathe([[8.05, 31.75], [8.05, 32], [6.4, 32]], timber); for(let i = 0; i < 12; i++){ const a = i / 12 * 6.283, c = new THREE.CatmullRomCurve3([[8.02, 31.95], [6.45, 34.42], [4.25, 38.22], [2.05, 42.6], [.5, 46.4]].map(p => new THREE.Vector3(Math.cos(a) * p[0], p[1], Math.sin(a) * p[0]))); mesh(new THREE.TubeGeometry(c, 18, .07, 5), frame, 0, 0, 0, t); }
  mesh(new THREE.CylinderGeometry(.06, .06, 4, 8), brass, 0, 49, 0, t); mesh(new THREE.SphereGeometry(.3, 14, 10), brass, 0, 47.4, 0, t); { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(3.4, .85); s.lineTo(0, 1.7); s.closePath(); mesh(new THREE.ShapeGeometry(s), red, .05, 49.2, 0, t).rotation.y = -.5; }
  // a small turret on its side, and the bridge to the hallway
  { const a = 1.05, q = at(a, 7.1, 0); [[[.2, 23.2], [1.7, 26], [1.7, 31]], [[1.75, 30.9], [2, 31], [2, 31.4]]].forEach((p, i) => mesh(new THREE.LatheGeometry(p.map(v => new THREE.Vector2(...v)), 24), i ? cap : body, 0, 0, 0, q)); mesh(new THREE.LatheGeometry([[2.4, 31.2], [1.4, 33.4], [.5, 36], [0, 37.4]].map(v => new THREE.Vector2(...v)), 24), slate, 0, 0, 0, q); mesh(new THREE.SphereGeometry(.18, 10, 8), brass, 0, 37.4, 0, q); const w = new THREE.Mesh(new THREE.ShapeGeometry(archShape(THREE, .8, 2.2), 8), warm); w.position.set(0, 27.4, 1.72); q.add(w); }
  mesh(new THREE.BoxGeometry(3.4, 7.4, 3.4), body, 5.6, 9.6, -.2, t); mesh(new THREE.BoxGeometry(3.6, .4, 4), cap, 5.6, 13.4, -.2, t); mesh(new THREE.BoxGeometry(3.6, .5, 4), cap, 5.6, 5.8, -.2, t);
  const zone = mesh(new THREE.CylinderGeometry(7.2, 6.6, 48, 12), black, 0, 23, 0, t); zone.visible = false; zone.userData.spot = 'tower'; hits.push(zone);
}
export function dungeonOutside(THREE, g, { mesh, mat, glowMat, glowDecal, black, hits, frameC = '#12201a' }){
  const body = (w, h) => new THREE.MeshStandardMaterial({ map:blocks(THREE, '#8d8571', '#5a5546', w / 7, h / 7), roughness:.95 }), cap = mat('#a79d86', { roughness:.95 }), green = glowMat('#4fb3cc', 1.15), frame = mat(frameC, { roughness:.5 });
  // [x0, x1, z0, z1, top]: under the studio, the pool and the garden room
  const B = -9.5, W = [[-33.6, -20.6, 30, 43, 2.7], [-20.7, 2.1, 31.8, 46.8, .75], [2, 18.1, 28, 42, 2.7]];
  const win = (x, y, z, ry, w, h) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); const s = archShape(THREE, w + .7, h + .45); s.holes.push(archShape(THREE, w, h, THREE.Path)); mesh(new THREE.ExtrudeGeometry(s, { depth:.4, bevelEnabled:false }), cap, 0, -.15, -.1, q); mesh(new THREE.ShapeGeometry(archShape(THREE, w, h), 8), green, 0, 0, .03, q).castShadow = false; [-w / 6, w / 6].forEach(d => mesh(new THREE.BoxGeometry(.09, h * .9, .08), frame, d, h * .45, .08, q)); [.3, .6].forEach(k => mesh(new THREE.BoxGeometry(w, .08, .08), frame, 0, h * k, .08, q)); glowDecal(q, 0, h / 2, .5, w * 2.6, h * 1.9, .12); };
  W.forEach(([x0, x1, z0, z1, top], i) => { const w = x1 - x0, d = z1 - z0, h = top - B, x = (x0 + x1) / 2, z = (z0 + z1) / 2, f = body(w, h), s = body(d, h); mesh(new THREE.BoxGeometry(w, h, d), [s, s, cap, cap, f, f], x, B + h / 2, z, g); mesh(new THREE.BoxGeometry(w + .7, .5, d + .7), cap, x, B + .6, z, g); mesh(new THREE.BoxGeometry(w + .3, .35, d + .3), cap, x, i === 1 ? top - 1 : top - .2, z, g);
    const n = i === 1 ? 5 : 3; for(let j = 0; j < n; j++) win(x0 + w * (j + .5) / n, B + 2, z1, 0, 2.5, i === 1 ? 6 : 7.4); for(let j = 0; j <= n; j++) mesh(new THREE.BoxGeometry(.8, h - .4, 1.1), cap, Math.max(x0 + .4, Math.min(x1 - .4, x0 + w * j / n)), B + h / 2 - .2, z1 + .2, g);
    if(i === 2) for(let j = 0; j < 3; j++) win(x1, B + 2, z0 + d * (j + .5) / 3, Math.PI / 2, 2.5, 7.4); });
  g.add(crag(THREE, -34.4, 18.9, 27.4, 47.6, B + .5, 13, rockMat(THREE)));
  const zone = mesh(new THREE.BoxGeometry(52, 14, 17), black, -7.7, -5, 38.9, g); zone.visible = false; zone.userData.spot = 'dungeon'; hits.push(zone);
}
