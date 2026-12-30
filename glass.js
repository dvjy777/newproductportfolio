// V6 FLUTED GLASS: columns of pressed glass with a field of colour behind them. The flutes never move; the colour behind them does.
// One renderer draws every pane on the page and copies the picture across, so the page only ever holds one extra GPU context.
(function(){
  var root = document.documentElement; if(!root.classList.contains('ed')) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  // six colours each, in the order they meet behind the glass
  var SETS = {
    harbor:['#1238d6','#08080c','#d3120a','#f08a24','#efc9bd','#d4e2ee'],
    night: ['#1c1b1b','#c08a2e','#93a792','#1c4fb0','#141414','#f0221c'],
    field: ['#b81a18','#1b1a1a','#2fc63a','#b9bd62','#f6d3a6','#2f7d68'],
    signal:['#101012','#f51d1d','#e01440','#1a1a8c','#c79aa0','#8fc3cf'] }, ORDER = ['harbor','field','signal','night'];
  // a project's glass is mixed from its own colour, so there is nothing to choose by hand
  var OWN = {
    claude:['#1d120d','#7e2f17','#c15f3c','#e79b74','#f5dfca','#2c1a13'], 'chance-ai':['#0a1140','#1d5fff','#86a8ff','#f3c34a','#e9ecff','#1232b8'],
    netflix:['#0b0b0b','#5c0308','#e50914','#ff4a2e','#b8060f','#1a1012'], 'apple-watch-consent':['#17162e','#5e5ce6','#a5a3f5','#e8e6fb','#2b2a6b','#f0b9a4'],
    inyun:['#1a0a10','#7c1c3a','#d23c68','#f2a08c','#f7dccb','#3a0f20'], ekpyrosis:['#04161a','#0b7f94','#5fd0c8','#d9cf6a','#eef0d8','#07343d'], animi:['#04343a','#00838f','#6fd6da','#d5f5f4','#f6d9c9','#0b5a63'] };

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = ['precision highp float;uniform vec2 R,C;uniform float S,T,D,K;uniform vec3 P[6];uniform vec3 M;',
    'float h1(float n){return fract(sin(n*127.1+S*3.7)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}',
    'vec3 ramp(float t){t=clamp(t,0.,.9999)*5.;vec3 c=P[0];for(int i=0;i<5;i++){float k=clamp(t-float(i),0.,1.);c=mix(c,P[i+1],smoothstep(.18,.82,k));}return c;}',
    // the colour behind the glass: big calm areas that lean from column to column
    'vec3 field(vec2 q){float y=q.y/K;float n=n2(vec2(q.x*.36+S*7.3,y*1.15-T))*.78+n2(vec2(q.x*.8+S*2.1,y*3.1-T*1.6))*.22;',
    'vec2 m=vec2((q.x-M.x)*.55,(q.y-M.y)/K*2.4);n+=M.z*.34*exp(-dot(m,m));return ramp(smoothstep(.16,.84,n));}',
    'void main(){vec2 p=gl_FragCoord.xy/D;p.y=R.y-p.y;float o=mod(R.x,C.x)*.5;float xx=(p.x-o)/C.x,c=floor(xx),u=fract(xx)*2.-1.;',
    // slabs of uneven height, different in every column. Some have a crisp lip, others melt into the next
    'float s=p.y/C.y+h1(c)*7.,w=h1(c+9.)*40.;float e0=1.5*(n2(vec2(s*.5,w))-.5)+.6*(n2(vec2(s*.17,w+5.))-.5);float v=s+e0,id=floor(v),f=fract(v)*2.-1.;float hard=.12+.88*pow(h1(id*2.3+c*5.),1.6);',
    'vec2 hb=vec2(C.x*.5-C.x*.02,C.y*.5);float r=min(hb.y,C.x*.17);vec2 q=vec2(u*C.x*.5,f*C.y*.5);vec2 a=max(abs(q)-(hb-r),0.);float e=length(a)/r;float ins=smoothstep(1.12,.96,e);e=min(e,1.);',
    'float yc=p.y-f*C.y*.5;float jit=(h1(id*1.7+c*13.)-.5)*K*.16;float bend=pow(e,2.6)*mix(.35,1.,hard);float au=abs(u);',
    // towards the edge of a flute the glass turns away, so everything stretches into fine upright lines
    'float turn=pow(au,9.);float lean=(u*u*u*.8+turn*2.2*sign(u))*C.y;vec3 col;for(int i=0;i<3;i++){float k=1.+float(i-1)*.2;',
    'float y=mix(p.y,yc,.35)+jit*(1.-turn)+lean+f*K*.075+f*abs(f)*bend*K*.36*k;y+=(1.-ins)*K*.12*k*sign(f);float x=c+sign(u)*turn*.8*k;',
    'vec3 z=field(vec2(x,y));if(i==0)col.r=z.r;else if(i==1)col.g=z.g;else col.b=z.b;}',
    // light catches the top lip and falls away down the slab
    'float lip=smoothstep(.55,.9,e)*smoothstep(1.03,.93,e)*hard;col+=lip*smoothstep(-.2,-.95,f)*.34*(vec3(.7)+P[5]*.45);col*=1.-lip*smoothstep(.3,.95,f)*.5;col*=1.03-.10*f*hard;',
    'float fine=.5+.5*sin(au*C.x*2.6+sin(p.y*.02+c)*1.5);col=mix(col,col*mix(.55,1.28,fine),smoothstep(.93,.985,au)*.75);',
    'col+=(h2(gl_FragCoord.xy+fract(S))-.5)*.055;gl_FragColor=vec4(col,1.);}'].join('\n');
  var glc = document.createElement('canvas'), gl = glc.getContext('webgl', { antialias:false, preserveDrawingBuffer:true, powerPreference:'low-power' }), U = {}, ok = !!gl;
  function boot(){ var pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function(x){ var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['R','C','S','T','D','K','P','M'].forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); }); }
  if(ok) try{ boot(); }catch(e){ ok = false; console.warn('glass', e.message); }
  function rgb(h){ return [1,3,5].map(function(i){ return parseInt(h.substr(i, 2), 16) / 255; }); }
  function flat(set){ return [].concat.apply([], set.map(rgb)); }

  function Pane(cv, o){ var me = { cv:cv, o:o, g:cv.getContext('2d'), P:flat(o.set), t:o.t || 0, m:[0,0,0] };
    me.draw = function(){ var w = cv.clientWidth, h = cv.clientHeight; if(!ok || !w || !h) return; var d = Math.min(2, devicePixelRatio || 1), W = Math.round(w*d), H = Math.round(h*d);
      if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; } if(glc.width < W || glc.height < H){ glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, H); }
      var n = Math.max(1, Math.round(w/o.col)), cw = w/n; gl.viewport(0, 0, W, H); gl.uniform2f(U.R, w, h); gl.uniform2f(U.C, cw, o.slab); gl.uniform1f(U.S, o.seed); gl.uniform1f(U.T, me.t); gl.uniform1f(U.D, d); gl.uniform1f(U.K, o.reach); gl.uniform3fv(U.P, me.P); gl.uniform3f(U.M, me.m[0]/cw, me.m[1], me.m[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3); me.g.drawImage(glc, 0, glc.height-H, W, H, 0, 0, W, H); cv.classList.add('lit'); };
    return me; }
  window.FlutedGlass = { Pane:Pane, SETS:SETS, OWN:OWN, ORDER:ORDER, ok:function(){ return ok; } };

  // ---- on the page. Glass is still until you reach it: pointing at a pane, or scrolling past a large one, moves the colour behind it
  var home = document.getElementById('home-view'), view = document.getElementById('case-view'), hero = document.getElementById('heroGlass'); if(!ok) root.classList.add('no-glass'); if(!home || !view || !hero || !ok) return;
  var panes = [], raf = 0, last = 0, seen = scrollY, chosen = null; try{ chosen = localStorage.getItem('glass'); }catch(e){} if(!SETS[chosen]) chosen = null;
  function px(n){ return parseFloat(getComputedStyle(root).getPropertyValue(n)) || 1; }
  function now(){ return chosen || (root.classList.contains('light') ? 'harbor' : 'night'); }
  var SEED = { harbor:1, field:3, signal:3, night:4 };
  // kind: large panes follow the scroll and pour in once, small ones only answer the pointer
  function make(cls, set, seed, large, reach){ var cv = document.createElement('canvas'); cv.className = 'fg ' + cls; cv.setAttribute('aria-hidden', 'true');
    var p = Pane(cv, { set:set, seed:seed, col:px(large ? '--flute' : '--flute-s'), slab:px(large ? '--slab' : '--slab-s'), reach:large ? 260 : 90 }); p.large = large; p.on = false; p.v = 0; p.over = 0; p.pour = large && !still.matches ? 1 : 0; p.fresh = true;
    cv.fg = p; panes.push(p); io.observe(cv); ro.observe(cv); if(reach){ reach.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse' && !still.matches){ p.over = 1; wake(); } }); reach.addEventListener('pointerleave', function(){ p.over = 0; p.aim = null; wake(); });
      if(large) reach.addEventListener('pointermove', function(e){ if(e.pointerType !== 'mouse' || still.matches) return; var r = cv.getBoundingClientRect(); p.aim = [e.clientX-r.left, e.clientY-r.top]; wake(); }, { passive:true });
      reach.addEventListener('focusin', function(e){ if(!still.matches && e.target.matches(':focus-visible')){ p.over = 1; wake(); } }); reach.addEventListener('focusout', function(){ p.over = 0; wake(); }); } return cv; }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ var p = e.target.fg; p.on = e.isIntersecting; if(p.on){ p.fresh = true; wake(); } }); }, { rootMargin:'120px 0px' });
  var ro = new ResizeObserver(function(es){ es.forEach(function(e){ e.target.fg.fresh = true; }); wake(); });
  function wake(){ if(!raf) raf = requestAnimationFrame(frame); }
  function frame(t){ raf = 0; var dt = last ? Math.min(.05, (t-last)/1000) : .016, more = false, dy = scrollY-seen; seen = scrollY; last = t;
    panes = panes.filter(function(p){ if(p.cv.isConnected) return true; io.unobserve(p.cv); ro.unobserve(p.cv); return false; });
    panes.forEach(function(p){ if(!p.on) return; var moved = p.fresh; p.fresh = false;
      if(!still.matches){
        if(p.large && dy){ p.t += dy*.00022; moved = true; }
        if(p.pour > .002){ p.pour *= Math.exp(-dt*2.6); p.t += dt*p.pour*.55; moved = more = true; }
        p.v += (p.over*(p.large ? .05 : .16)-p.v)*(1-Math.exp(-dt*3)); if(p.v > .0008){ p.t += p.v*dt; moved = more = true; } else p.v = 0;
        var want = p.aim ? 1 : 0; if(want || p.m[2] > .004){ if(p.aim){ if(p.m[2] < .01){ p.m[0] = p.aim[0]; p.m[1] = p.aim[1]; } var k = 1-Math.exp(-dt*6); p.m[0] += (p.aim[0]-p.m[0])*k; p.m[1] += (p.aim[1]-p.m[1])*k; } p.m[2] += (want-p.m[2])*(1-Math.exp(-dt*3.4)); moved = more = true; } else p.m[2] = 0; }
      if(p.to){ var q = still.matches ? 1 : 1-Math.exp(-dt*4.2), far = 0; for(var i = 0; i < 18; i++){ p.P[i] += (p.to[i]-p.P[i])*q; far = Math.max(far, Math.abs(p.to[i]-p.P[i])); } moved = true; if(far < .004){ p.P = p.to; p.to = null; } else more = true; }
      if(moved) p.draw(); });
    if(more) wake(); else last = 0; }
  addEventListener('scroll', wake, { passive:true });

  // the pane beside the headline. Pressing it changes the glass, here and at the foot of the page
  var main = make('fg-hero', SETS[now()], SEED[now()], true, hero), foot = make('fg-foot', SETS[now()], 6, true), footer = document.querySelector('footer'); hero.appendChild(main); if(footer) footer.appendChild(foot);
  function set(){ [main, foot].forEach(function(c){ c.fg.to = flat(SETS[now()]); if(!still.matches) c.fg.pour = Math.max(c.fg.pour, .5); }); wake(); }
  hero.addEventListener('click', function(){ chosen = ORDER[(ORDER.indexOf(now())+1) % ORDER.length]; try{ localStorage.setItem('glass', chosen); }catch(e){} set(); });
  var lit = root.classList.contains('light'); new MutationObserver(function(){ var l = root.classList.contains('light'); if(l !== lit){ lit = l; set(); } }).observe(root, { attributes:true, attributeFilter:['class'] });
  // on a computer it fills the column over the second project, down to that project's top edge
  var wide = matchMedia('(min-width:1024px)'); function fit(){ var col = document.querySelector('#workGrid .work-col:nth-child(2)'); if(!hero.offsetParent) return; if(!wide.matches || !col){ hero.style.height = ''; return; }
    var h = col.getBoundingClientRect().top-hero.getBoundingClientRect().top-px('--gap'); hero.style.height = Math.max(220, h) + 'px'; }
  new ResizeObserver(fit).observe(home); wide.addEventListener('change', fit); if(document.fonts) document.fonts.ready.then(fit); addEventListener('load', fit); fit();

  // every project wears a strip of its own glass, on its card and over its picture, and a pane of it closes the story
  function own(slug){ return OWN[slug] || SETS[now()]; }
  function num(slug){ var n = 1; for(var i = 0; i < slug.length; i++) n = (n*31+slug.charCodeAt(i)) % 97; return n; }
  function dress(){
    document.querySelectorAll('.work-grid .card[data-slug]').forEach(function(c){ if(c.querySelector('.fg') || !c.querySelector('.thumb')) return; var s = c.dataset.slug; c.insertBefore(make('fg-strip', own(s), num(s), false, c), c.firstChild); });
    var slug = location.hash.replace('#work/', ''), h = view.querySelector(':scope > .case-hero'), end = view.querySelector('.case-end'), bar = view.querySelector('.read-progress');
    if(h && !view.querySelector('.fg-top')) h.before(make('fg-top', own(slug), num(slug), false, h));
    if(end && bar && !view.querySelector('.fg-end')) view.insertBefore(make('fg-end', own(slug), num(slug)+3, true), bar); fit(); }
  [home.querySelector('#workGrid'), document.getElementById('spatialGrid')].forEach(function(g){ if(g) new MutationObserver(dress).observe(g, { childList:true, subtree:true }); }); new MutationObserver(dress).observe(view, { childList:true }); dress();
})();
