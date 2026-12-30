// V6 FLUTED GLASS: columns of pressed glass with a field of colour behind them. The flutes never move; the colour behind them does.
// One sheet of it fills the window behind the home page. Projects and case studies stay flat paper, with no glass near them.
(function(){
  var root = document.documentElement; if(!root.classList.contains('ed')) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  // six colours each, in the order they meet behind the glass
  var SETS = {
    ice:   ['#1238d6','#6f93ee','#c3d7ef','#e6eef3','#f0c9bd','#d3120a'],
    deep:  ['#10246e','#1c4fb0','#10131c','#151a26','#5f7fa6','#f0221c'],
    harbor:['#1238d6','#08080c','#d3120a','#f08a24','#efc9bd','#d4e2ee'],
    night: ['#1c1b1b','#c08a2e','#93a792','#1c4fb0','#141414','#f0221c'],
    field: ['#b81a18','#1b1a1a','#2fc63a','#b9bd62','#f6d3a6','#2f7d68'],
    signal:['#101012','#f51d1d','#e01440','#1a1a8c','#c79aa0','#8fc3cf'] }, ORDER = ['ice','harbor','field','signal','night'];

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = ['precision highp float;uniform vec2 R,C;uniform float S,T,D,K;uniform vec3 P[6];uniform vec3 M,B;uniform vec4 H[24];uniform float N;uniform vec4 E;uniform vec2 Z;',
    'float h1(float n){return fract(sin(n*127.1+S*3.7)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}',
    'vec3 ramp(float t){t=clamp(t,0.,.9999)*5.;vec3 c=P[0];for(int i=0;i<5;i++){float k=clamp(t-float(i),0.,1.);c=mix(c,P[i+1],smoothstep(.18,.82,k));}return c;}',
    // the colour behind the glass: big calm areas that lean from column to column
    'vec3 field(vec2 q){float y=q.y/K;float n=n2(vec2(q.x*.36+S*7.3,y*1.15-T))*.78+n2(vec2(q.x*.8+S*2.1,y*3.1-T*1.6))*.22;',
    'vec2 m=vec2((q.x-M.x)*.55,(q.y-M.y)/K*2.4);n+=M.z*.34*exp(-dot(m,m));return ramp(smoothstep(.16,.84,n));}',
    'void main(){vec2 p=gl_FragCoord.xy/D;p.y=R.y-p.y;float o=mod(R.x,C.x)*.5;float xx=(p.x-o)/C.x,c=floor(xx),u=fract(xx)*2.-1.;',
    // slabs of uneven height, different in every column. Some have a crisp lip, others melt into the next
    'float s=p.y/C.y+h1(c)*7.,w=h1(c+9.)*40.;float e0=1.5*(n2(vec2(s*.5,w))-.5)+.6*(n2(vec2(s*.17,w+5.))-.5);float s1=s+1./C.y,e1=1.5*(n2(vec2(s1*.5,w))-.5)+.6*(n2(vec2(s1*.17,w+5.))-.5),slope=(1./C.y+e1-e0)*C.y;float v=s+e0,id=floor(v),f=fract(v)*2.-1.;float hard=.12+.88*pow(h1(id*2.3+c*5.),1.6);',
    'vec2 hb=vec2(C.x*.5-C.x*.02,C.y*.5);float r=min(hb.y,C.x*.17);vec2 q=vec2(u*C.x*.5,f*C.y*.5);vec2 a=max(abs(q)-(hb-r),0.);float e=length(a)/r;float ins=smoothstep(1.12,.96,e);e=min(e,1.);',
    'float yc=p.y-f*C.y*.5;float jit=(h1(id*1.7+c*13.)-.5)*K*.16;float bend=pow(e,2.6)*mix(.35,1.,hard);float au=abs(u);',
    // towards the edge of a flute the glass turns away, so everything stretches into fine upright lines
    'float turn=pow(au,9.);float lean=(u*u*u*.8+turn*2.2*sign(u))*C.y;vec3 col;for(int i=0;i<3;i++){float k=1.+float(i-1)*.2;',
    'float y=mix(p.y,yc,.35)+jit*(1.-turn)+lean+f*K*.075+f*abs(f)*bend*K*.36*k;y+=(1.-ins)*K*.12*k*sign(f);float x=c+sign(u)*turn*.8*k;',
    'vec3 z=field(vec2(x,y));if(i==0)col.r=z.r;else if(i==1)col.g=z.g;else col.b=z.b;}',
    // light catches the top lip and falls away down the slab
    'float lip=smoothstep(.55,.9,e)*smoothstep(1.03,.93,e)*hard;col+=lip*smoothstep(-.2,-.95,f)*.34*(vec3(.7)+P[5]*.45);col*=1.-lip*smoothstep(.3,.95,f)*.5;col*=1.03-.10*f*hard;',
    'float fine=.5+.5*sin(au*C.x*2.6+sin(p.y*.02+c)*1.5);col=mix(col,col*mix(.55,1.28,fine),smoothstep(.93,.985,au)*.75);',
    // slabs close to words let go of their colour and become the page itself, so words are always on paper
    'if(N>.5){vec2 sc=vec2(o+(c+.5)*C.x,yc);float near=0.,j=(h1(id*3.1+c*7.)-.5)*44.;for(int i=0;i<24;i++){if(float(i)>=N)break;float d=length(max(abs(sc-H[i].xy)-H[i].zw,0.))+j;near+=1.-clamp((d-C.x*.5-30.)/(C.x*1.5),0.,1.);}',
    // two lines of words near each other add up, so no scraps of colour are left between them
    'float calm=smoothstep(0.,.92,near);calm=max(calm,.86*smoothstep(Z.x-20.,Z.x+20.,yc)*(1.-smoothstep(Z.y-40.,Z.y+160.,yc+j*2.)));',
    // towards a flat band the slabs go one by one, so glass and paper read as one surface
    // measured from the slab's nearest side, so a tall slab never reaches the band with colour left in it
    'vec2 bd=max(E.xz-yc,yc-E.yw);float edge=1.-smoothstep(10.,96.,min(max(bd.x,0.),max(bd.y,0.))-C.y*.5/max(slope,.12)-h1(id*5.3+c*3.)*56.);edge*=edge*(3.-2.*edge);calm=max(calm,edge);',
    'vec3 pg=B*(1.-(1.-edge)*(.022*f*hard+.035*lip*smoothstep(.3,.95,f)*smoothstep(.45,.85,slope)+.03*smoothstep(.95,1.,au)));col=mix(col,pg,calm);}',
    'col+=(h2(gl_FragCoord.xy+fract(S))-.5)*.045;gl_FragColor=vec4(col,1.);}'].join('\n');
  var glc = document.createElement('canvas'), gl = glc.getContext('webgl', { antialias:false, preserveDrawingBuffer:true, powerPreference:'low-power' }), U = {}, ok = !!gl;
  function boot(){ var pr = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function(x){ var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['R','C','S','T','D','K','P','M','B','H','N','E','Z'].forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); }); }
  if(ok) try{ boot(); }catch(e){ ok = false; console.warn('glass', e.message); }
  function rgb(h){ return [1,3,5].map(function(i){ return parseInt(h.substr(i, 2), 16) / 255; }); }
  function flat(set){ return [].concat.apply([], set.map(rgb)); }

  function Pane(cv, o){ var me = { cv:cv, o:o, g:cv.getContext('2d'), P:flat(o.set), t:o.t || 0, m:[0,0,0], holes:null, n:0, paper:[1,1,1], edges:[1e5,1e5,1e5,1e5], calm:[1e5,1e5] };
    me.draw = function(){ var w = cv.clientWidth, h = cv.clientHeight; if(!ok || !w || !h) return; var d = Math.min(o.sharp || 2, devicePixelRatio || 1), W = Math.round(w*d), H = Math.round(h*d);
      if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; } if(glc.width < W || glc.height < H){ glc.width = Math.max(glc.width, W); glc.height = Math.max(glc.height, H); }
      var n = Math.max(1, Math.round(w/o.col)), cw = w/n; gl.viewport(0, 0, W, H); gl.uniform2f(U.R, w, h); gl.uniform2f(U.C, cw, o.slab); gl.uniform1f(U.S, o.seed); gl.uniform1f(U.T, me.t); gl.uniform1f(U.D, d); gl.uniform1f(U.K, o.reach); gl.uniform3fv(U.P, me.P); gl.uniform3f(U.M, me.m[0]/cw, me.m[1], me.m[2]);
      gl.uniform1f(U.N, me.n); gl.uniform4fv(U.E, me.edges); gl.uniform2fv(U.Z, me.calm); gl.uniform3fv(U.B, me.paper); if(me.n) gl.uniform4fv(U.H, me.holes);
      gl.drawArrays(gl.TRIANGLES, 0, 3); me.g.drawImage(glc, 0, glc.height-H, W, H, 0, 0, W, H); cv.classList.add('lit'); };
    return me; }
  window.FlutedGlass = { Pane:Pane, SETS:SETS, ORDER:ORDER, ok:function(){ return ok; } };

  // ---- on the page. The sheet stays put and the page slides over it. It is still until you scroll, point at open glass, or press it
  var home = document.getElementById('home-view'), hero = document.getElementById('heroGlass'); if(!ok) root.classList.add('no-glass'); if(!home || !hero || !ok) return;
  var raf = 0, last = 0, seen = scrollY, chosen = null, fresh = true, over = 0, v = 0, pour = still.matches ? 0 : 1, aim = null, to = null, SEED = 2; try{ chosen = localStorage.getItem('glass-set'); }catch(e){} if(!SETS[chosen]) chosen = null;
  function px(n){ return parseFloat(getComputedStyle(root).getPropertyValue(n)) || 1; }
  // both themes open quiet: ice and blue with one hit of red. The louder sets are for whoever presses
  function now(){ var k = chosen || 'ice'; return k === 'ice' && !root.classList.contains('light') ? 'deep' : k; }
  var cv = document.createElement('canvas'); cv.className = 'glass-ground'; cv.setAttribute('aria-hidden', 'true'); document.body.insertBefore(cv, document.body.firstChild);
  var p = Pane(cv, { set:SETS[now()], seed:SEED, col:px('--flute'), slab:px('--slab'), reach:340, sharp:1.5 }); p.holes = new Float32Array(96);
  // everything made of words, or that needs a quiet ground
  var QUIET = 'header.site, .hero h1, #home-view .section:not(#work):not(#spatial):not(.ed-now) .section-head, .ed-now, .ed-welcome > *, .hero-bricks, .ed-house, .timeline-row, .ethos > *, .about-body, .stack-row, .type-portrait, .fun-grid, .footer-cta h2, .footer-mail, .footer-links';
  var words = [], range = document.createRange(); function gather(){ words = [].slice.call(document.querySelectorAll(QUIET)).filter(function(e){ return !e.closest('#case-view'); }); fresh = true; wake(); }
  function paper(){ var c = getComputedStyle(document.body).getPropertyValue('--bg').trim(); if(/^#[0-9a-f]{6}$/i.test(c)) p.paper = rgb(c); }
  function clear(){ var n = 0, H = innerHeight; for(var i = 0; i < words.length && n < 24; i++){ var e = words[i], r; if(e.tagName === 'CANVAS' || e.tagName === 'HEADER' || e.matches('.hero-bricks,.ed-house,.type-portrait')) r = e.getBoundingClientRect(); else { range.selectNodeContents(e); r = range.getBoundingClientRect(); }
      if(!r.width || !r.height || r.bottom < -160 || r.top > H+160) continue; p.holes.set([(r.left+r.right)/2, (r.top+r.bottom)/2, r.width/2, r.height/2+(e.tagName === 'HEADER' ? 24 : 0)], n*4); n++; } p.n = Math.max(n, 1); if(!n) p.holes.set([-1e4,-1e4,0,0], 0);
    bands.forEach(function(e, i){ var b = e.getBoundingClientRect(); p.edges[i*2] = b.top; p.edges[i*2+1] = b.bottom; }); p.calm = [bands[0].getBoundingClientRect().top, foot ? foot.getBoundingClientRect().top : 1e5]; }
  function wake(){ if(!raf) raf = requestAnimationFrame(frame); }
  function frame(t){ raf = 0; if(document.hidden || !home.offsetParent){ last = 0; cv.hidden = !home.offsetParent; return; } if(cv.hidden){ cv.hidden = false; fresh = true; }
    var dt = last ? Math.min(.05, (t-last)/1000) : .016, more = false, dy = scrollY-seen, moved = fresh || dy !== 0; seen = scrollY; last = t; fresh = false;
    if(!still.matches){ p.t += Math.max(-60, Math.min(60, dy))*.00016;
      if(pour > .002){ pour *= Math.exp(-dt*2.6); p.t += dt*pour*.5; moved = more = true; }
      v += (over*.045-v)*(1-Math.exp(-dt*3)); if(v > .0008){ p.t += v*dt; moved = more = true; } else v = 0;
      if(aim || p.m[2] > .004){ var k = 1-Math.exp(-dt*6); if(aim){ if(p.m[2] < .01){ p.m[0] = aim[0]; p.m[1] = aim[1]; } p.m[0] += (aim[0]-p.m[0])*k; p.m[1] += (aim[1]-p.m[1])*k; } p.m[2] += ((aim ? 1 : 0)-p.m[2])*(1-Math.exp(-dt*3.4)); moved = more = true; } else p.m[2] = 0; }
    if(to){ var q = still.matches ? 1 : 1-Math.exp(-dt*4.2), far = 0; for(var i = 0; i < 18; i++){ p.P[i] += (to[i]-p.P[i])*q; far = Math.max(far, Math.abs(to[i]-p.P[i])); } moved = true; if(far < .004){ p.P = to; to = null; } else more = true; }
    // a project band hides the sheet completely while it fills the window
    if(moved){ if(!bands.some(function(e){ var b = e.getBoundingClientRect(); return b.top <= 0 && b.bottom >= innerHeight; })){ clear(); p.draw(); } } if(more) wake(); else last = 0; }
  // full colour in the first screen and at the foot, only a trace of it in between
  var foot = document.querySelector('footer'), bands = [document.getElementById('work'), document.getElementById('spatial')].filter(Boolean);
  addEventListener('scroll', wake, { passive:true }); document.addEventListener('visibilitychange', function(){ fresh = true; wake(); });
  addEventListener('resize', function(){ p.o.col = px('--flute'); p.o.slab = px('--slab'); fresh = true; wake(); });
  new ResizeObserver(gather).observe(home); addEventListener('hashchange', function(){ fresh = true; requestAnimationFrame(gather); }); addEventListener('load', gather); if(document.fonts) document.fonts.ready.then(gather);
  function set(){ to = flat(SETS[now()]); paper(); if(!still.matches) pour = Math.max(pour, .5); wake(); }
  // open glass in the first screen and at the foot answers the pointer; pressing it changes the colour everywhere
  hero.addEventListener('click', function(){ chosen = ORDER[(ORDER.indexOf(chosen || 'ice')+1) % ORDER.length]; try{ localStorage.setItem('glass-set', chosen); }catch(e){} set(); });
  [document.querySelector('.hero'), document.querySelector('footer')].forEach(function(z){ if(!z) return; z.addEventListener('pointermove', function(e){ if(e.pointerType !== 'mouse' || still.matches) return; over = 1; aim = [e.clientX, e.clientY]; wake(); }, { passive:true }); z.addEventListener('pointerleave', function(){ over = 0; aim = null; wake(); }); });
  var lit = root.className; new MutationObserver(function(){ if(root.className !== lit){ lit = root.className; set(); } }).observe(root, { attributes:true, attributeFilter:['class'] });
  paper(); gather();
})();
