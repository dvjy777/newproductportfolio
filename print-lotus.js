/* A lotus behind the headline that looks carved and printed by hand: two pearl inks a little out of line, patchy ink, edges that
   never sit still. It is redrawn about seven times a second on purpose, like drawings on paper, and opens and closes slowly. */
(function(){
  var cv = document.getElementById('printLotus'); if(!cv) return;
  var gl = cv.getContext('webgl', { alpha:true, premultipliedAlpha:true, antialias:false }); if(!gl){ cv.remove(); return; }
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, FPS = 7;
  var FS = [
    'precision highp float; uniform vec2 res, base; uniform float size, t, k, open, sway, fade; uniform float dark, mono; uniform vec2 foot; uniform vec3 tint; float film = 0.;',
    // pearl: the colour turns with the angle of the petal, the way it does on a shell
    'vec3 pearl(float f, float deep){ vec3 c = cos(6.2832*(f+vec3(.0,.36,.62))); vec3 day = mix(vec3(.90,.87,.94)+c*vec3(.075,.085,.06), vec3(.73,.71,.87)+c*vec3(.20,.17,.12), deep); vec3 night = mix(vec3(.13,.13,.19)+c*vec3(.05,.05,.05), vec3(.29,.29,.42)+c*vec3(.17,.14,.15), deep); vec3 pearly = mix(day,night,dark); float lift = c.x*.07; vec3 oneDay = mix(vec3(.945,.94,.93), tint, mix(.20,.52,deep)+lift), oneNight = tint*(mix(.20,.50,deep)+lift)+.03; return mix(pearly, mix(oneDay,oneNight,dark), mono); }',
    'float h(vec2 p){ p = fract(p*vec2(123.34,345.45)); p += dot(p,p+34.345); return fract(p.x*p.y); }',
    'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }',
    'float fb(vec2 p){ return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15; }',
    // one petal: x is how far inside its edge (0 outside), y is the carved lines
    'vec2 petal(vec2 p, float a, float len, float wide, float id){',
    '  a += sway*(.5+.5*sin(id*2.)); float c = cos(a), s = sin(a); p = vec2(p.x*c-p.y*s, p.x*s+p.y*c);',
    '  float y = p.y/len; if(y < 0. || y > 1.) return vec2(-1.,0.);',
    '  p.x += (n(vec2(y*3.+id*9., k*.13))-.5)*.05;',
    '  float w = wide*pow(sin(3.1416*pow(y,.86)),.72)*(1.-.12*y); float e = w-abs(p.x)+(fb(p*16.+id*5.+k*.37)-.5)*.03;',
    '  float u = p.x/max(w,.001); float vein = abs(fract(u*3.2+.5+(n(vec2(y*7.,id*3.))-.5)*.35)-.5);',
    '  float cut = smoothstep(.05,.13,vein+(.5-y)*.10+(n(p*vec2(60.,9.)+id)-.5)*.14);',
    '  return vec2(e, cut); }',
    'vec2 flower(vec2 p){ vec2 ink = vec2(0.);',
    '  for(int r = 0; r < 3; r++){ float fr = float(r);',
    '    for(int i = 0; i < 7; i++){ float m = 7.-fr*2.; if(float(i) >= m) break;',
    '      float q = ((m-1.)*.5-floor(float(i)*.5))*(mod(float(i),2.) < .5 ? -1. : 1.);',
    '      float id = fr*10.+float(i)+1.; float a = -q*(.46-fr*.03)*(.66+.34*open);',
    '      vec2 e = petal(p+vec2(0.,fr*.035), a, (1.-fr*.15)*(1.-abs(q)*.05)+.03*sin(id*4.), .185-fr*.008, id);',
    '      if(e.x > 0.) film = q*.13+fr*.21+length(p)*.55+p.x*.25; if(e.x > -.016) ink = e.x > .0 ? vec2(1., e.y*smoothstep(.0,.008,e.x)*(.62+.19*fr)) : vec2(ink.x*.0, 0.); } }',
    '  return ink; }',
    'void main(){',
    '  vec2 px = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y); vec2 p = vec2(px.x-base.x, base.y-px.y)/size;',
    '  vec2 j = (vec2(h(vec2(k,1.)),h(vec2(k,2.)))-.5)*.006;',
    '  vec2 A = flower(p+vec2(.020,-.014)+j); float fA = A.x > 0. ? film : p.x*.5-p.y*.9; film = 0.; vec2 B = flower(p-j*.6);',
    // rough water under it, in the lighter ink
    '  float wy = -p.y-.02; float wave = sin(wy*62.+n(vec2(p.x*3.+k*.05,wy*8.))*7.); float water = step(0.,wy)*smoothstep(.35,.75,wave*.5+.5+(n(vec2(p.x*7.-k*.04,wy*30.))-.72))*smoothstep(1.5,.1,abs(p.x)+wy);',
    // paper takes ink unevenly: broad thin patches, then the tooth of the sheet
    '  float patchy = fb(p*3.1+20.), tooth = n(px*.62/fade)*.6+n(px*.27/fade+9.)*.4, dry = n(vec2(p.x*5.,p.y*70.));',
    '  float low = smoothstep(foot.x, foot.y, px.y);',
    '  float cover = patchy*1.15+dry*.30+low*.4-.33;',
    '  float a = max(A.x,water*.8)*smoothstep(-.06,.10,cover+.16-tooth*.62), b = B.y*smoothstep(-.06,.10,cover-tooth*.72);',
    '  a *= low; b *= low; float turn = t*.035+sway*.9+(fb(p*2.2)-.5)*.35; vec3 c = mix(pearl(fA+turn+.18,0.), pearl(film+turn,1.), b); float al = max(a*.85, b); gl_FragColor = vec4(c*al, al);',
    '}'].join('\n');
  function sh(type, src){ var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['res','base','size','t','k','open','sway','fade','dark','mono','tint','foot'].forEach(function(q){ U[q] = gl.getUniformLocation(pr, q); });

  var w = 0, h = 0, R = 1, k = 0, T = 0, sway = 0, to = 0, seen = true, timer = 0, big = 600, floor = 600, tall = 1250, near = 0, goal = 0, bloom = 0, bloomTo = 0, held = null, slide = 0;
  // the inks follow today's weather in New York, drifting slowly from one to the next. Until it is known, or if it can't be, the lotus stays pearl
  var DAY = { clear:['pearl','#eb9a3c','#ef7f73'], partly:['pearl','#5b93e6','#f0a55e'], cloudy:['#7d8fb3','pearl','#9a93b8'], fog:['#9aa39c','pearl','#a9a3b3'], rain:['#3563e9','#2a93a6','#5d7396'], snow:['#7fb2e0','pearl','#a6b6ea'], storm:['#7a4fd0','#3b4fc4','#c2589c'] },
      NIGHT = { clear:['#4f62cf','pearl','#8b62cf'], partly:['#5a6bc0','pearl','#7d6fb8'] };
  var inks = ['pearl'], over = null, pick = null, quick = 0, wind = 5, tint = [.9,.4,.25], mono = 0;
  function hex(v){ if(v === 'pearl') return null; var m = v.match(/^#(..)(..)(..)$/); return m ? m.slice(1).map(function(q){ return parseInt(q, 16)/255; }) : (v.match(/\d+/g) || [90,90,90]).slice(0,3).map(function(q){ return q/255; }); }
  function size(){ w = cv.clientWidth; h = cv.clientHeight; if(!held) tall = h;
    // it grows with the window up to the size it has on a laptop, and always stands behind the first row of projects
    big = Math.max(250, Math.min(620, w*.43)); var g = document.querySelector('#work .card'); if(g && g.offsetWidth) floor = g.getBoundingClientRect().top+scrollY;
    R = 1; if(cv.width !== w*R || cv.height !== h*R){ cv.width = w*R; cv.height = h*R; } gl.viewport(0, 0, cv.width, cv.height); }
  function draw(){
    if(!w) return; var dark = document.documentElement.classList.contains('light') ? 0 : 1;
    sway += (to-sway)*.16; quick = over || pick ? 12 : quick-1; var c = hex(pick || over || inks[still ? 0 : Math.floor(T/18) % inks.length]), e = still ? 1 : quick > 0 ? .3 : .035; if(c){ if(mono < .03) tint = c; tint = tint.map(function(v, i){ return v+(c[i]-v)*e; }); } mono += ((c ? 1 : 0)-mono)*e;
    gl.uniform1f(U.mono, mono); gl.uniform3f(U.tint, tint[0], tint[1], tint[2]);
    var n = near*near*(3-2*near), up = held ? scrollY : 0, bx = w*(w < 600 ? .64 : .70), by = floor+big*.2-up, bs = big, f = spot(); bloom += (bloomTo-bloom)*.08; bx += (f.x-bx)*n; by += (f.y-by)*n; bs += (f.s-bs)*n;
    gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.base, bx*R, by*R); gl.uniform1f(U.size, bs*R); gl.uniform2f(U.foot, tall*.98-up+n*4000, tall*.55-up+n*4000);
    gl.uniform1f(U.k, still ? 3 : k % 997); gl.uniform1f(U.fade, R); gl.uniform1f(U.open, still ? .8 : (.5-.5*Math.cos(T*.42+1.6))*(1-bloom)+1.12*bloom); gl.uniform1f(U.sway, still ? 0 : sway*.09+Math.sin(T*(.26+wind*.012))*(.012+Math.min(wind,30)*.0018));
    gl.uniform1f(U.dark, dark); gl.uniform1f(U.t, still ? 4 : T % 2000); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // where it stands when someone comes to make a wish
  function spot(){ var W = innerWidth, V = innerHeight, s = Math.min(V*.46, W*.52); return { x:W/2, y:V*.5+s*.36, s:s }; }
  function glide(now){ slide = 0; var dt = Math.min(.05, (now-(glide.was || now))/1000); glide.was = now; near = still ? goal : goal > near ? Math.min(goal, near+dt/1.3) : Math.max(goal, near-dt/.9); draw();
    if(near !== goal) slide = requestAnimationFrame(glide); else { glide.was = 0; if(!goal){ cv.classList.remove('near'); held = null; size(); draw(); } } }
  function move(to){ goal = to; if(to){ held = true; cv.classList.add('near'); size(); } else bloomTo = 0; if(!slide){ glide.was = 0; slide = requestAnimationFrame(glide); } go(); }
  window.lotus = { paint:function(v){ pick = v || null; if(!v) quick = 12; if(still || !slide) draw(); }, open:function(){ move(1); }, close:function(){ move(0); }, bloom:function(v){ bloomTo = v ? 1 : 0; if(still) draw(); }, ink:function(){ return mono > .3 ? 'rgb('+tint.map(function(v){ return Math.round(v*255); }).join(',')+')' : '#a99fdc'; },
    at:function(x, y){ if(held || !w) return false; var r = cv.getBoundingClientRect(); if(!r.width) return false; var p = (x-r.left-w*(w < 600 ? .64 : .70))/big, q = (floor+big*.2-(y-r.top))/big, d = Math.hypot(p, q); return d < .98 && q > 0 && Math.abs(Math.atan2(p, q)) < 1.05; } };
  function tick(){ timer = 0; if(!seen && !held || document.hidden) return; k++; T += 1/FPS; draw(); if(!still) timer = setTimeout(tick, 1000/FPS); }
  function go(){ if(!timer) tick(); }
  function kind(c){ return c < 2 ? 'clear' : c === 2 ? 'partly' : c === 3 ? 'cloudy' : c < 50 ? 'fog' : c > 94 ? 'storm' : (c > 70 && c < 78) || c === 85 || c === 86 ? 'snow' : 'rain'; }
  var WORDS = { clear:'clear', partly:'partly cloudy', cloudy:'cloudy', fog:'foggy', rain:'raining', snow:'snowing', storm:'stormy' }, head = document.querySelector('#work .section-head'), line = null, side = document.createElement('div'); side.className = 'lotus-side'; if(head) head.appendChild(side);
  function wear(q){ var n = kind(q.c); inks = (!q.d && NIGHT[n]) || DAY[n]; wind = q.w; if(still) draw();
    if(head && !line){ line = document.createElement('a'); line.className = 'sky-now'; line.href = 'https://open-meteo.com/'; line.target = '_blank'; line.rel = 'noopener'; line.title = 'The lotus takes its color from the weather. Data by Open-Meteo'; side.appendChild(line); }
    if(line) line.textContent = q.t+'° and '+WORDS[n]+' in New York'; }
  function ask(){ if(document.hidden) return; var q = null; try{ q = JSON.parse(localStorage.getItem('ny-sky')); }catch(e){}
    if(q && Date.now()-q.at < 9e5) return wear(q);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.01&current=temperature_2m,weather_code,wind_speed_10m,is_day&temperature_unit=fahrenheit&wind_speed_unit=mph').then(function(a){ if(!a.ok) throw 0; return a.json(); }).then(function(a){ a = a.current;
      if(typeof a.weather_code !== 'number') return; q = { at:Date.now(), c:a.weather_code, t:Math.round(a.temperature_2m), w:a.wind_speed_10m || 0, d:a.is_day }; try{ localStorage.setItem('ny-sky', JSON.stringify(q)); localStorage.removeItem('lotus-ink'); }catch(e){} wear(q); }).catch(function(){}); }
  ask(); setInterval(ask, 9e5); window.lotusSky = wear;
  document.addEventListener('pointerover', function(e){ if(e.pointerType !== 'mouse') return; var c = e.target.closest && e.target.closest('.work-grid .card'), v = c ? c.style.getPropertyValue('--card-accent').trim() || null : null; if(v !== over){ over = v; if(still) draw(); } });
  size(); draw(); setTimeout(function(){ cv.style.opacity = 1; }, 60);
  var ro = new ResizeObserver(function(){ var a = w, b = floor; size(); if(a !== w || b !== floor) draw(); }); ro.observe(cv); if(head) ro.observe(document.querySelector('.hero')); addEventListener('load', function(){ size(); draw(); }); addEventListener('hashchange', function(){ setTimeout(function(){ size(); draw(); }, 300); });
  new IntersectionObserver(function(e){ seen = e[e.length-1].isIntersecting; if(seen) go(); }).observe(cv);
  document.addEventListener('visibilitychange', go);
  new MutationObserver(function(){ draw(); }).observe(document.documentElement, { attributes:true, attributeFilter:['class'] });
  addEventListener('pointermove', function(e){ if(e.pointerType === 'mouse') to = e.clientX/innerWidth*2-1; }, { passive:true });
})();
