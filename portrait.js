/* A portrait of David drawn live in letters. The words are his projects.
   images/portrait-map.png holds light (red), depth (green) and outline (blue). */
(function(){
  var fig = document.querySelector('.type-portrait'); if(!fig) return;
  var cv = fig.querySelector('canvas');
  var gl = cv.getContext('webgl', { alpha:true, antialias:false, premultipliedAlpha:true });
  if(!gl){ fig.remove(); return; }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WORDS = 'DAVID JINHO YANG CHANCE AI NETFLIX ANIMI EKPYROSIS INYUN CLAUDE NEW YORK ';
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ+*/=', ASPECT = 362 / 290;
  var EYES = [.3805,.3797,.6254,.382,.070,.030]; // where the eyes sit in the map, then how big they are

  var VS = [
    'attribute vec4 a; uniform sampler2D map; uniform vec2 res, look, mouse; uniform vec3 light; uniform vec4 eyes; uniform vec2 eye;',
    'uniform float cell, t, force, reveal, blink, dark, breath; varying float ink, glyph;',
    'float rnd(float n){ return fract(sin(n*91.17)*4375.85); }',
    // a closed lid: skin from just above the eye, with a line of lashes
    'float lid(float tone, vec2 p, vec2 e){ vec2 q = (p-e)/eye; float r = dot(q,q); if(r > 1.) return tone;',
    '  float skin = texture2D(map, vec2(p.x, e.y+.034)).r;',
    '  float lash = 1.-smoothstep(.12,.42,abs(q.y-.22+q.x*q.x*.25));',
    '  return mix(tone, mix(skin, .06, lash), blink*smoothstep(1.,.6,r)); }',
    'void main(){',
    '  vec2 uv = a.xy, p = uv;',
    '  p = uv - look*(texture2D(map,p).g-.25); p = uv - look*(texture2D(map,p).g-.25);',
    '  p.y += breath*smoothstep(.5,.95,uv.y);',
    '  vec3 m = texture2D(map,p).rgb; float tone = m.r;',
    '  tone = lid(tone,p,eyes.xy); tone = lid(tone,p,eyes.zw);',
    '  vec2 n = vec2(texture2D(map,p-vec2(.02,0.)).g-texture2D(map,p+vec2(.02,0.)).g, texture2D(map,p-vec2(0.,.02)).g-texture2D(map,p+vec2(0.,.02)).g);',
    '  tone = clamp(tone + dot(n,light.xy)*light.z, 0., 1.);',
    '  float d = mix(1.25*smoothstep(.0,.92,1.-tone), 1.1*pow(tone,1.3), dark);',
    '  d = max(d,.07)*smoothstep(.35,.7,m.b);',
    '  float edge = min(smoothstep(0.,.16,uv.x), smoothstep(0.,.16,1.-uv.x))*smoothstep(0.,.3,1.-uv.y);',
    '  d *= smoothstep(a.w*.75, a.w*.75+.25, edge);',
    '  float lock = reveal*1.5 - (a.w*.6+uv.y*.4); float on = smoothstep(0.,.5,lock);',
    '  vec2 px = uv*res, off = px-mouse; float hit = exp(-dot(off,off)/(res.x*res.x*.012))*force;',
    '  px += normalize(off+.001)*hit*res.x*(.03+.07*a.w) + (vec2(rnd(a.w),rnd(a.w+3.))-.5)*hit*res.x*.05;',
    '  px += (vec2(rnd(a.w+7.),rnd(a.w+9.))-.5)*(1.-on)*res.x*.06; px.y += (1.-a.w)*(1.-edge)*cell*.8*sin(t*.5+a.w*40.);',
    '  float churn = step(on,.98)+step(.25,hit); glyph = churn > 0. ? floor(rnd(a.w+floor(t*14.+a.w*9.))*30.) : a.z;',
    '  ink = clamp(d,0.,1.)*mix(.0,1.,smoothstep(0.,.2,lock));',
    '  gl_Position = vec4(px.x/res.x*2.-1., 1.-px.y/res.y*2., 0., 1.);',
    '  gl_PointSize = cell*(1.45+.45*min(d,1.));',
    '}'].join('\n');
  var FS = [
    'precision mediump float; uniform sampler2D font; uniform vec3 color; varying float ink, glyph;',
    'void main(){ if(ink < .02) discard; vec2 q = gl_PointCoord; float g = floor(glyph+.5);',
    '  float a = texture2D(font, vec2((mod(g,8.)+q.x)/8., (floor(g/8.)+q.y)/4.)).a*ink; gl_FragColor = vec4(color*a, a); }'].join('\n');

  function shader(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS));
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  var U = {}; ['map','font','res','look','mouse','light','cell','t','force','reveal','blink','dark','breath','color','eyes','eye'].forEach(function(k){ U[k] = gl.getUniformLocation(pr, k); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  function tex(unit, src, filter){
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function letters(){
    var c = document.createElement('canvas'), x = c.getContext('2d'), s = 64; c.width = s*8; c.height = s*4;
    x.font = '700 50px ' + getComputedStyle(document.body).fontFamily; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for(var i = 0; i < ABC.length; i++) x.fillText(ABC[i], (i%8+.5)*s, (Math.floor(i/8)+.5)*s + 18, s-8);
    tex(1, c, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
  }

  var count = 0, w = 0, h = 0, dpr = 1;
  function size(){
    var cw = cv.clientWidth; if(!cw || (cw === w && dpr === Math.min(2, devicePixelRatio || 1))) return;
    w = cw; h = w*ASPECT; dpr = Math.min(2, devicePixelRatio || 1); cv.width = w*dpr; cv.height = h*dpr; gl.viewport(0, 0, cv.width, cv.height);
    var cols = Math.round(Math.max(104, Math.min(130, w/3.85))), cell = w/cols, rows = Math.floor(h/(cell*1.12)), d = [], n = 0;
    for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++){
      var ch = ABC.indexOf(WORDS[n++ % WORDS.length]); if(ch < 0) ch = 27;
      d.push((c+.5)/cols, (r+.5)/rows, ch, Math.random());
    }
    count = d.length/4; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.uniform1f(U.cell, cell*dpr);
  }

  var ink = [0,0,0], dark = 0, darkTo = 0, first = true;
  function theme(){
    var c = (getComputedStyle(fig).color.match(/[\d.]+/g) || [0,0,0]).slice(0,3).map(function(v){ return v/255; });
    ink = c; darkTo = (c[0]+c[1]+c[2])/3 > .55 ? 1 : 0; if(first){ dark = darkTo; first = false; }
  }

  var look = [0,0], want = null, wantAt = -9, mouse = [0,0], mTo = [0,0], force = 0, over = false, start = 0, held = null, next = 2.4, last = 0, T = 0;
  function blinkAt(t){ if(t > next + .3) next = t + (Math.random() < .2 ? .12 : 2.6 + Math.random()*3.4);
    var k = (t-next)/.26; return k > 0 && k < 1 ? Math.pow(Math.sin(k*Math.PI), .6) : 0; }
  function draw(t, dt){
    var e = 1-Math.exp(-dt*3.2), f = 1-Math.exp(-dt*(over ? 7 : 2.2)), m = 1-Math.exp(-dt*9);
    var to = want && t-wantAt < 4 ? want : [Math.sin(t*.45)*.55, Math.sin(t*.31+1)*.35];
    look[0] += (to[0]-look[0])*e; look[1] += (to[1]-look[1])*e;
    mouse[0] += (mTo[0]-mouse[0])*m; mouse[1] += (mTo[1]-mouse[1])*m; force += ((over ? 1 : 0)-force)*f; dark += (darkTo-dark)*(1-Math.exp(-dt*5));
    gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.look, still ? 0 : look[0]*.05, still ? 0 : look[1]*.03);
    gl.uniform2f(U.mouse, mouse[0]*dpr, mouse[1]*dpr); gl.uniform3f(U.light, look[0], look[1], still ? 0 : 1.1);
    gl.uniform1f(U.t, t % 600); gl.uniform1f(U.force, force); gl.uniform1f(U.reveal, still ? 2 : Math.min(2, (t-start)/1.9));
    gl.uniform1f(U.blink, held !== null ? held : still ? 0 : blinkAt(t)); gl.uniform1f(U.dark, dark); gl.uniform1f(U.breath, still ? 0 : Math.sin(t*1.5)*.0035);
    gl.uniform3f(U.color, ink[0], ink[1], ink[2]); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
  }
  var raf = 0, seen = false;
  function frame(now){ raf = 0; var dt = last ? Math.min(.2, (now-last)/1000) : .016; last = now; T += dt; draw(T, dt); if(seen && !still) raf = requestAnimationFrame(frame); }
  function go(){ if(!raf && seen){ last = 0; raf = requestAnimationFrame(frame); } }

  var img = new Image();
  img.onload = function(){ (document.fonts ? document.fonts.ready : Promise.resolve()).then(function(){
    tex(0, img, gl.LINEAR); letters(); gl.uniform1i(U.map, 0); gl.uniform1i(U.font, 1); var q = EYES; gl.uniform4f(U.eyes, q[0], q[1], q[2], q[3]); gl.uniform2f(U.eye, q[4], q[5]); theme(); size();
    new IntersectionObserver(function(es){ var on = es[es.length-1].isIntersecting; if(on && !seen && !start) start = T; seen = on; go(); }, { threshold:.15 }).observe(cv);
    new ResizeObserver(function(){ size(); if(still) go(); else if(count) draw(T, 0); }).observe(cv);
    new MutationObserver(function(){ theme(); setTimeout(function(){ theme(); go(); }, 400); go(); }).observe(document.documentElement, { attributes:true, attributeFilter:['class','style'] });
  }); };
  // loads when the About section is on its way
  var near = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ near.disconnect(); img.src = 'images/portrait-map.webp'; } }, { rootMargin:'1200px 0px' }); near.observe(cv);

  if(!still){
    addEventListener('pointermove', function(e){
      if(!seen) return; var b = cv.getBoundingClientRect(), x = e.clientX-b.left, y = e.clientY-b.top;
      want = [Math.max(-1, Math.min(1, (x-b.width*.5)/(innerWidth*.4))), Math.max(-1, Math.min(1, (y-b.height*.35)/(innerHeight*.5)))]; wantAt = T;
      var was = over; over = x > 0 && y > 0 && x < b.width && y < b.height; if(over){ mTo = [x,y]; if(!was && force < .05) mouse = [x,y]; }
    }, { passive:true });
    ['pointerup','pointercancel'].forEach(function(k){ addEventListener(k, function(e){ if(e.pointerType !== 'mouse') over = false; }, { passive:true }); });
    document.documentElement.addEventListener('pointerleave', function(){ over = false; });
  }
  fig.hold = function(v){ held = v; }; // for checking: hold the eyes at 0 (open) to 1 (closed), null lets go
})();
