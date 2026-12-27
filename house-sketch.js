// A pencil drawing laid over the house. Every line follows a real edge of the model, so the drawing turns with it:
// strokes run a little past the corners, bow and wander like a hand would, and stay hidden behind walls.
const VS = `
attribute vec3 a, b; attribute vec2 s;
uniform vec2 res; uniform float px, grow, k; varying float vT, vE, vS; varying vec2 vP;
float h(float n){ return fract(sin(n*127.1)*43758.5453); }
float wob(float x, float q){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h(i+q*31.), h(i+1.+q*31.), f)-.5; }
void main(){
  vec4 A = projectionMatrix*modelViewMatrix*vec4(a,1.), B = projectionMatrix*modelViewMatrix*vec4(b,1.);
  float q = s.x*91.7+k*.37;
  float on = clamp((grow-s.x*.62)/.38, 0., 1.); on = 1.-(1.-on)*(1.-on);
  if(A.w < .5 || B.w < .5 || on <= 0.){ gl_Position = vec4(2.,2.,2.,1.); return; }
  vec3 p = A.xyz/A.w, e = B.xyz/B.w; vec2 half_ = res*.5, P = p.xy*half_, E = e.xy*half_, d = E-P; float L = length(d);
  if(L < 9.*px){ gl_Position = vec4(2.,2.,2.,1.); return; }
  vec2 u = d/L, n = vec2(-u.y,u.x); float over = min(L*.13, 20.*px)*(s.y < .2 ? 1.7 : 1.);
  float from = -over*h(q+1.), to = L+over*h(q+2.), x = mix(from, mix(from,to,on), position.x);
  float amp = px*min(1., L/(60.*px)); 
  float off = (h(q+3.)-.5)*1.8*px + (h(q+4.)-.5)*2.6*px*(x/L-.5) + sin(3.1416*clamp(x/L,0.,1.))*(h(q+5.)-.5)*3.4*amp + wob(x/(26.*px),q)*2.2*amp + wob(x/(8.*px),q+7.)*.7*amp;
  if(s.y < .2) off += (h(q+8.)-.5)*3.2*px;
  float w = px*(.34+.42*s.y)*(.9+.6*wob(x/(40.*px),q+11.));
  vec2 at = P+u*x+n*(off+position.y*(w+.6*px)); float z = mix(p.z,e.z,x/L), W = mix(A.w,B.w,clamp(x/L,0.,1.));
  gl_Position = vec4(at/half_, z+projectionMatrix[3][2]*.55/(W*W), 1.);
  vT = position.x; vE = position.y*(w+.6*px)/w; vS = s.x; vP = vec2(x,position.y*w)/px;
}`;
const FS = `
precision highp float; uniform vec3 ink; uniform float alpha; varying float vT, vE, vS; varying vec2 vP;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
void main(){
  float ends = smoothstep(0.,.07,vT)*smoothstep(1.,.86,vT), edge = 1.-smoothstep(.55,1.35,abs(vE));
  float press = .45+.75*n(vec2(vP.x*.045,vS*80.)), tooth = smoothstep(.12,.55,n(vec2(vP.x*.8,vP.y*1.6+vS*300.))+press*.35);
  float o = alpha*ends*edge*press*tooth; if(o < .01) discard; gl_FragColor = vec4(ink, min(1.,o));
}`;

export async function sketch(THREE, groups, { small, still }){
  const rest = () => new Promise(r => setTimeout(r, 12)), cap = small ? 1500 : 2600;
  let from = performance.now(); const sets = [], v = new THREE.Vector3(), w = new THREE.Vector3(), M = new THREE.Matrix4(), inv = new THREE.Matrix4();
  for(const g of groups){
    const lines = [], list = []; g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
    (function look(o){ if(o !== g && (!o.visible || (o !== g && groups.includes(o)))) return; const m = o.material;
      if(o.isMesh && !o.isInstancedMesh && (o.layers.mask & 1) && m && !Array.isArray(m) && !m.transparent && o.geometry.attributes.position) list.push(o); o.children.forEach(look); })(g);
    for(const o of list){
      const e = new THREE.EdgesGeometry(o.geometry, 38), p = e.attributes.position; M.multiplyMatrices(inv, o.matrixWorld);
      for(let i = 0; i < p.count; i += 2){ v.fromBufferAttribute(p, i).applyMatrix4(M); w.fromBufferAttribute(p, i + 1).applyMatrix4(M); const l = v.distanceTo(w); if(l > 1.9) lines.push([l, v.x, v.y, v.z, w.x, w.y, w.z]); }
      e.dispose(); if(performance.now() - from > 7){ await rest(); from = performance.now(); }
    }
    // someone sketching draws a beam once, not all four of its edges, and only hints at floorboards
    const seen = new Set(), runs = new Map(), kept = [];
    lines.sort((x, y) => y[0] - x[0]).forEach(l => {
      const e = [l.slice(1, 4), l.slice(4)].map(q => q.map(c => Math.round(c / 1.7)).join()).sort().join('|'); if(seen.has(e)) return; seen.add(e);
      if(Math.abs(l[2] - l[5]) < .1){ const d = Math.round(Math.atan2(l[6] - l[3], l[4] - l[1]) / Math.PI * 12 + 12) % 12, f = Math.round(l[2] * 2) + ':' + d, n = runs.get(f) || 0; if(n >= 9) return; runs.set(f, n + 1); }
      kept.push(l); });
    sets.push([g, kept]);
  }
  // when there are too many edges, the longest ones carry the drawing
  const all = sets.flatMap(q => q[1].map(l => l[0])).sort((x, y) => y - x), least = all[cap] || 0, long = all[Math.round(Math.min(all.length, cap) * .3)] || 1e9;
  const u = { res:{ value:new THREE.Vector2(1, 1) }, px:{ value:1 }, grow:{ value:0 }, k:{ value:0 }, ink:{ value:new THREE.Color() }, alpha:{ value:1 } };
  const mat = new THREE.ShaderMaterial({ vertexShader:VS, fragmentShader:FS, uniforms:u, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false });
  const N = 14, pos = [], idx = []; for(let i = 0; i <= N; i++){ pos.push(i / N, -1, 0, i / N, 1, 0); if(i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const out = []; let count = 0;
  sets.forEach(([g, lines]) => {
    const A = [], B = [], S = []; lines.forEach(l => { if(l[0] < least) return; for(let i = l[0] > long ? 2 : 1; i--;){ A.push(l[1], l[2], l[3]); B.push(l[4], l[5], l[6]); S.push(Math.random(), i ? .15 : Math.min(1, l[0] / 14)); } });
    if(!A.length) return; const q = new THREE.InstancedBufferGeometry(); q.setIndex(idx); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    q.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A), 3)); q.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B), 3)); q.setAttribute('s', new THREE.InstancedBufferAttribute(new Float32Array(S), 2));
    q.instanceCount = S.length / 2; count += q.instanceCount;
    const m = new THREE.Mesh(q, mat); m.frustumCulled = false; m.renderOrder = 50; m.raycast = () => {}; m.visible = false; g.add(m); out.push(m);
  });
  const ink = new THREE.Color(), root = document.documentElement.classList; let first = true, kAt = 0;
  return { count,
    show(renderer, now, grow, stir, dark){ renderer.getDrawingBufferSize(u.res.value); u.px.value = renderer.getPixelRatio(); u.grow.value = still ? 1 : grow;
      if(stir && !still && now - kAt > 170){ kAt = now; u.k.value = (u.k.value + 1) % 60; }      // the lines are drawn again while the house is being handled
      const day = dark === null ? root.contains('light') : !dark; ink.setRGB(...(day ? [.10, .085, .07] : [.97, .92, .83]), THREE.LinearSRGBColorSpace); if(first) u.ink.value.copy(ink); else u.ink.value.lerp(ink, .12); first = false; u.alpha.value = day ? .85 : .62;
      out.forEach(m => { m.visible = true; }); },
    hide(){ out.forEach(m => { m.visible = false; }); } };
}
