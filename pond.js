// The garden pond: a curved basin in the house's own stone, lily pads, lotuses, four koi and a sleeping tiger.
// Every wish this visitor has left on the lotus floats here as a paper lantern in its color.
const C = [2.3, -19.6], INK = { pearl:'#b9aee6', rose:'#e8798f', amber:'#eb9a3c', leaf:'#5aa87a', sky:'#5b93e6', violet:'#8b62cf' };
// the water's edge, as a distance from the middle at each angle
const R = a => { const c = Math.cos(a), s = Math.sin(a), e = 1 / Math.sqrt((c / 7.7) ** 2 + (s / 3.55) ** 2); return e * (1 + .07 * Math.sin(a * 2 + .7) + .05 * Math.sin(a * 3 - .4)); };
export const inPond = (x, z, pad = 0) => { const dx = x - C[0], dz = z - C[1]; return Math.hypot(dx, dz) < R(Math.atan2(dz, dx)) + pad; };
export const wishes = () => { try { const a = JSON.parse(localStorage.getItem('lotus-wishes')); return Array.isArray(a) ? a.filter(q => q && typeof q.t === 'string').slice(0, 7) : []; } catch(e){ return []; } };

export function pond(THREE, g, { mesh, mat, glowMat, glowDecal, stone, still }){
  const live = [], hits = [], Y = .62, V = (x, y) => new THREE.Vector2(x, y);
  const ring = (pad, n = 96) => Array.from({ length:n }, (_, i) => { const a = i / n * Math.PI * 2, r = R(a) + pad; return V(Math.cos(a) * r, -Math.sin(a) * r); });
  const flat = (geo, y, m) => { geo.rotateX(-Math.PI / 2); return mesh(geo, m, C[0], y, C[1], g); };
  // a low rounded lip, dark water inside it, and a line of light under the lip
  const lip = new THREE.Shape(ring(.62)); lip.holes.push(new THREE.Path(ring(0).reverse()));
  flat(new THREE.ExtrudeGeometry(lip, { depth:.5, bevelEnabled:true, bevelThickness:.12, bevelSize:.1, bevelSegments:4, curveSegments:4 }), .2, stone);
  const wm = new THREE.MeshStandardMaterial({ color:'#1f4d50', emissive:'#12363a', emissiveIntensity:.5, metalness:.1, roughness:.34, envMapIntensity:.45 });
  const water = flat(new THREE.ShapeGeometry(new THREE.Shape(ring(.06))), Y, wm); water.castShadow = false; live.push(water); hits.push(water);
  const glow = new THREE.CatmullRomCurve3(ring(-.05, 64).map(p => new THREE.Vector3(C[0] + p.x, Y + .05, C[1] - p.y)), true); mesh(new THREE.TubeGeometry(glow, 128, .035, 5, true), glowMat('#ffd59a', 1.5), 0, 0, 0, g).castShadow = false;

  // lily pads with a slice out of them
  const leaf = ['#4f7a3a', '#5f8b45', '#416a35'].map(c => mat(c, { roughness:.7, side:THREE.DoubleSide }));
  const pad = (x, z, r, i) => { const m = mesh(new THREE.CircleGeometry(r, 26, .22, Math.PI * 2 - .44), leaf[i % 3], x, Y + .035 + (i % 3) * .012, z, g); m.rotation.set(-Math.PI / 2, 0, i * 2.1); m.castShadow = false; };
  [[-3.1,-20.9,.72],[-2.2,-20.0,.5],[-3.6,-19.5,.42],[-1.6,-21.3,.46],[7.2,-18.4,.74],[6.2,-17.8,.46],[8.1,-19.2,.5],[7.0,-19.5,.36],[1.9,-22.1,.6],[3.0,-21.9,.42],[.9,-21.7,.34]].forEach((q, i) => inPond(q[0], q[1], -q[2]) && pad(q[0], q[1], q[2], i));

  // lotuses: rings of cupped petals round a gold middle
  const petal = (() => { const n = 8, m = 6, p = [], ix = []; for(let i = 0; i <= n; i++) for(let j = 0; j <= m; j++){ const v = i / n, u = j / m * 2 - 1, w = Math.pow(Math.sin(Math.PI * Math.min(1, v * .92 + .06)), .75) * .27; p.push(u * w, v - u * u * .05, .34 * v * v - .12 * v + u * u * w * .5); }
    for(let i = 0; i < n; i++) for(let j = 0; j < m; j++){ const a = i * (m + 1) + j; ix.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); return q; })();
  const pinks = [['#f3c9d6', '#e79ab4'], ['#f6efe6', '#ecd3dc'], ['#d9cdf4', '#b7a5e4']].map(q => q.map(c => mat(c, { roughness:.6, side:THREE.DoubleSide, emissive:c, emissiveIntensity:.12 })));
  const lotus = (x, z, k, c, turn) => { const f = new THREE.Group(); f.position.set(x, Y + .06, z); f.scale.setScalar(k); g.add(f);
    [[9, 1.12, 1], [8, .72, .96], [6, .34, .84]].forEach(([n, lean, l], r) => { for(let i = 0; i < n; i++){ const h = new THREE.Group(); h.rotation.y = i / n * Math.PI * 2 + r * .4 + turn; f.add(h); const p = mesh(petal, pinks[c][r ? 0 : 1], 0, .02, .06, h); p.rotation.x = lean; p.scale.setScalar(l); p.castShadow = r === 1; } });
    mesh(new THREE.CylinderGeometry(.13, .09, .2, 14), mat('#e2b54a', { roughness:.6 }), 0, .22, 0, f).castShadow = false; };
  lotus(-2.5, -20.75, .95, 0, 0); lotus(7.5, -18.75, 1.05, 0, .5); lotus(2.4, -22.15, .72, 1, .2); lotus(6.4, -18.35, .58, 2, .9);

  // river stones where the lip meets the grass
  const pebble = ['#8d877d', '#77716a', '#a39c90'].map(c => mat(c, { roughness:.9 }));
  [[-5.4,-22.6,.5],[-4.5,-23.2,.34],[9.9,-22.1,.55],[9.0,-22.8,.36],[10.6,-21.2,.3]].forEach((q, i) => { const s = mesh(new THREE.SphereGeometry(q[2], 16, 12), pebble[i % 3], q[0], .2 + q[2] * .25, q[1], g); s.scale.set(1.3, .6, 1); s.rotation.y = i; });

  // koi, in the same colors as the ones in the glass court
  const koi = ['#e8743b', '#f3ead9', '#d9532c', '#f0a35a'].map((c, i) => { const f = new THREE.Group(), sk = mat(c, { roughness:.5 }); mesh(new THREE.SphereGeometry(.2, 14, 10), sk, 0, 0, 0, f).scale.set(2.2, .35, .75); const tl = mesh(new THREE.ConeGeometry(.22, .5, 3), sk, -.56, 0, 0, f); tl.rotation.z = -Math.PI / 2; tl.scale.z = .3; f.traverse(o => { o.castShadow = false; }); g.add(f); live.push(f, tl); return { f, tl, i, x:0, z:0 }; });
  const rip = mesh(new THREE.RingGeometry(.88, 1, 48), new THREE.MeshBasicMaterial({ color:'#e6f3f2', transparent:true, opacity:0, depthWrite:false }), C[0], Y + .03, C[1], g); rip.rotation.x = -Math.PI / 2; rip.castShadow = false; live.push(rip);

  // the tiger, asleep on the warm stone, tail round its nose
  const cat = new THREE.Group(); mesh(new THREE.CylinderGeometry(1, 1.06, .42, 40), stone, -.6, .4, -14.75, g).scale.set(2.25, 1, 1.42); cat.position.set(-.6, .62, -14.75); cat.rotation.y = Math.PI + .3; cat.scale.setScalar(1.15); g.add(cat); live.push(cat);
  // stripes run over the back and stop short of a pale belly. The sphere lies on its side, so round it is across and along it is down
  const fur = (n, seed) => { const W = 512, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = '#e2703f'; x.fillRect(0, 0, W, H); x.fillStyle = '#f6ead6'; x.fillRect(0, 0, W * .1, H); x.fillRect(W * .9, 0, W * .1, H); x.fillStyle = '#1e1a18';
    for(let i = 0; i < n; i++) [-1, 1].forEach(s => { const y = H * (.12 + .76 * (i + .5) / n), l = W * (.2 + .13 * (((i * 7 + seed + (s > 0 ? 2 : 0)) % 5) / 5)), b = H / n * .2, m = W / 2 - s * W * .015; x.beginPath(); x.moveTo(m, y - b); x.quadraticCurveTo(m + s * l * .55, y - b * 1.5, m + s * l, y + b * 1.4); x.quadraticCurveTo(m + s * l * .5, y + b * 1.3, m, y + b); x.fill(); });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map:t, roughness:.85 }); };
  const barrel = (r, m, x, y, z, sx, sy, sz, turn, p) => { const h = new THREE.Group(); h.position.set(x, y, z); h.scale.set(sx, sy, sz); h.rotation.y = turn; p.add(h); const geo = new THREE.SphereGeometry(r, 40, 28); geo.rotateZ(Math.PI / 2); return mesh(geo, m, 0, 0, 0, h); };
  const orange = mat('#e2703f', { roughness:.85 }), cream = mat('#f6ead6', { roughness:.9 }), dark = mat('#1e1a18', { roughness:.8 }), coat = fur(9, 1);
  const breath = new THREE.Group(); cat.add(breath); const body = barrel(1, coat, 0, .42, 0, 1.42, .62, .86, 0, breath);
  const hip = barrel(.62, fur(5, 3), -.74, .4, .3, 1.02, .84, .9, .5, breath); live.push(breath, body, hip);
  const head = new THREE.Group(); head.position.set(1.12, .36, .52); head.rotation.set(.02, .12, -.12); cat.add(head); const face = document.createElement('canvas'); face.width = face.height = 256;
  mesh(new THREE.SphereGeometry(.5, 28, 22), orange, 0, .06, 0, head).scale.set(1.06, .84, .9);
  [-1, 1].forEach(s => { const e = mesh(new THREE.SphereGeometry(.16, 16, 12), orange, s * .35, .44, -.06, head); e.scale.set(1, 1, .5); mesh(new THREE.SphereGeometry(.09, 12, 10), dark, s * .35, .45, .02, head).scale.set(1, 1, .4); mesh(new THREE.SphereGeometry(.2, 16, 12), cream, s * .13, -.1, .38, head).scale.set(1, .72, .7);
    // closed eyes, a brow and three marks a side
    const lid = mesh(new THREE.TorusGeometry(.095, .017, 6, 14, Math.PI), dark, s * .2, .11, .43, head); lid.rotation.set(.1, s * .4, Math.PI); [[.46, .16, .2], [.49, .03, .12], [.43, -.1, .16]].forEach(q => { const m = mesh(new THREE.CapsuleGeometry(.022, .16, 4, 8), dark, s * q[0], q[1], q[2], head); m.rotation.set(0, 0, s * 1.35); }); });
  mesh(new THREE.SphereGeometry(.06, 12, 10), mat('#c4685f', { roughness:.6 }), 0, -.0, .53, head).scale.set(1.3, .8, .7); [0, .1, .19].forEach((y, i) => { const m = mesh(new THREE.CapsuleGeometry(.021, .17 - i * .035, 4, 8), dark, 0, .3 + y * .8, .4 - y * 1.05, head); m.rotation.z = Math.PI / 2; });
  [[.72, .98], [1.32, .98]].forEach(q => { const p = mesh(new THREE.CapsuleGeometry(.15, .42, 6, 14), orange, q[0], .14, q[1], cat); p.rotation.set(0, .35, Math.PI / 2); mesh(new THREE.SphereGeometry(.165, 14, 10), cream, q[0] + .3, .14, q[1] - .1, cat).scale.set(.8, .85, 1); });
  const tp = [[-1.25, .3, 0], [-1.6, .16, .5], [-1.1, .12, 1.02], [-.3, .12, 1.16], [.35, .13, 1.1]], tc = new THREE.CatmullRomCurve3(tp.map(q => new THREE.Vector3(...q))); mesh(new THREE.TubeGeometry(tc, 40, .12, 10), orange, 0, 0, 0, cat);
  [.2, .36, .52, .68, .82].forEach(k => { const p = tc.getPoint(k), d = tc.getTangent(k), r = mesh(new THREE.CylinderGeometry(.126, .126, .09, 14, 1, true), dark, p.x, p.y, p.z, cat); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); }); mesh(new THREE.SphereGeometry(.125, 14, 10), dark, .37, .13, 1.1, cat);

  // paper lanterns, one for each wish
  const spots = [[4.6, -19.6], [-.6, -19.2], [2.0, -20.4], [5.6, -21.2], [.6, -17.7], [-4.0, -18.4], [3.6, -18.0]], box = new THREE.Group(); g.add(box); live.push(box); let lamps = [], key = null;
  function light(){ const list = wishes(), k = JSON.stringify(list.map(q => [q.t, q.c])); if(k === key) return; key = k;
    lamps.forEach(l => { box.remove(l.f); hits.splice(hits.indexOf(l.hit), 1); l.f.traverse(o => { if(o.isMesh){ o.geometry.dispose(); o.material.dispose(); } }); });
    lamps = list.map((q, i) => { const f = new THREE.Group(), c = INK[q.c] || INK.pearl; f.position.set(spots[i][0], Y, spots[i][1]); f.rotation.y = i * .8; box.add(f);
      mesh(new THREE.CylinderGeometry(.44, .4, .07, 20), new THREE.MeshStandardMaterial({ color:'#6b4426', roughness:.7 }), 0, .05, 0, f).castShadow = false;
      const h = mesh(new THREE.CylinderGeometry(.34, .27, .58, 6, 1, true), new THREE.MeshStandardMaterial({ color:c, emissive:c, emissiveIntensity:.95, roughness:.8, side:THREE.DoubleSide }), 0, .38, 0, f); h.castShadow = false; h.userData.wish = q.t;
      mesh(new THREE.SphereGeometry(.1, 12, 10), new THREE.MeshBasicMaterial({ color:'#fff1cf' }), 0, .28, 0, f).castShadow = false; glowDecal(f, 0, .03, 0, 2.3, 2.3, .4, -Math.PI / 2); hits.push(h); return { f, hit:h, i }; }); }
  light();

  let food = null; const clamp = (x, z) => { const dx = x - C[0], dz = z - C[1], a = Math.atan2(dz, dx), r = Math.min(Math.hypot(dx, dz), R(a) - .75); return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; }, e3 = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  function move(t){
    koi.forEach(k => { const d = k.i % 2 ? -1 : 1, a = t * (.13 + k.i * .018) * d + k.i * 1.7, r = .5 + .1 * k.i + .07 * Math.sin(t * .4 + k.i), at = a2 => [C[0] + Math.cos(a2) * R(a2) * r, C[1] + Math.sin(a2) * R(a2) * r], p = at(a), n = at(a + .05 * d); let x = p[0], z = p[1], h = Math.atan2(-(n[1] - z), n[0] - x);
      if(food){ const s = t - food.t, m = e3((s - k.i * .18) / 1.8) * (1 - e3((s - 4.8) / 2)), b = k.i * 1.57 + t * .35, q = clamp(food.x + Math.cos(b) * .8, food.z + Math.sin(b) * .8); const w = Math.atan2(-(food.z - z), food.x - x); x += (q[0] - x) * m; z += (q[1] - z) * m; let dr = (w - h) % (Math.PI * 2); if(dr > Math.PI) dr -= Math.PI * 2; if(dr < -Math.PI) dr += Math.PI * 2; h += dr * m; }
      k.f.position.set(x, Y + .02, z); k.f.rotation.y = h + Math.sin(t * 4 + k.i) * .07; k.tl.rotation.y = Math.sin(t * 5 + k.i) * .45; });
    lamps.forEach(l => { l.f.position.set(spots[l.i][0] + Math.sin(t * .22 + l.i * 2) * .28, Y + Math.sin(t * 1.1 + l.i) * .02, spots[l.i][1] + Math.cos(t * .19 + l.i * 1.4) * .2); l.f.rotation.y = l.i * .8 + Math.sin(t * .15 + l.i) * .4; });
    breath.scale.set(1, 1 + Math.sin(t * 1.5) * .025, 1);
    if(food){ const d = t - food.t; if(d > 7) food = null; const q = (d % 1.6) / 1.6; rip.position.set(food ? food.x : 0, Y + .03, food ? food.z : 0); rip.scale.setScalar(.2 + q * 1.5); rip.material.opacity = d < 3.2 ? (1 - q) * .6 : 0; } else rip.material.opacity = 0; }
  move(0);
  return { live, hits, water, light, move, feed:(p, t) => { const q = clamp(p.x, p.z); food = { x:q[0], z:q[1], t }; } };
}
