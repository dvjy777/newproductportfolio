/* Three small things printed like the lotus and the cats:
   a magpie that waits on the last letter, leaves with your letter and carries wishes to the lotus;
   tonight's moon, in the dark theme; and paw prints that walk to the next project at the end of a case study. */
(function(){
  var root = document.documentElement; if(!root.classList.contains('ed')) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function hash(n){ n = Math.sin(n*127.1)*43758.5453; return n-Math.floor(n); }
  function wob(x, s){ var i = Math.floor(x), f = x-i; f = f*f*(3-2*f); return hash(i+s*31)*(1-f)+hash(i+1+s*31)*f-.5; }
  function mix(a, b, t){ return a+(b-a)*t; }
  function ease(t){ t = Math.max(0, Math.min(1, t)); return t*t*(3-2*t); }
  function dark(){ return !root.classList.contains('light'); }
  // a closed shape with a hand cut edge
  function trace(g, q, seed, amp){ var run = 0; g.beginPath(); q.forEach(function(a, i){ var b = q[(i+1)%q.length], L = Math.hypot(b[0]-a[0], b[1]-a[1]), m = Math.max(1, Math.round(L/2.6));
    for(var j = 0; j < m; j++){ var t = j/m, d = run+L*t, x = mix(a[0], b[0], t)+(wob(d/8, seed)*1.1+wob(d/3, seed+3)*.6)*amp, y = mix(a[1], b[1], t)+(wob(d/8, seed+11)*1.1+wob(d/3, seed+14)*.6)*amp; if(i || j) g.lineTo(x, y); else g.moveTo(x, y); } run += L; }); g.closePath(); }
  // corners rounded off, so shapes can be given as a few points
  function soft(p){ for(var k = 0; k < 2; k++){ var o = []; p.forEach(function(a, i){ var b = p[(i+1)%p.length]; o.push([mix(a[0], b[0], .25), mix(a[1], b[1], .25)], [mix(a[0], b[0], .75), mix(a[1], b[1], .75)]); }); p = o; } return p; }

  // ---- the magpie, facing right, feet on y = 0. o: fly 0..1, flap -1..1, look [x,y], bob, seed, letter, blink
  function magpie(g, o){
    var id = 0, D = dark(), COAT = D ? '#4a5367' : '#1d1f27', EDGE = D ? '#363e50' : '#2b2f3a', BLUE = D ? '#5b86d8' : '#2c57b8', TEAL = D ? '#46a08f' : '#1f7768', WHITE = D ? '#efe6d6' : '#fbf6ea', LEG = D ? '#8a93a8' : '#1d1f27', f = o.fly;
    function ink(q, c, a){ trace(g, q, o.seed+(++id)*7, a === undefined ? .7 : a); g.fillStyle = c; g.fill(); }
    function gap(q, w){ g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = w || 2.2; g.lineJoin = 'round'; trace(g, q, o.seed+(++id)*7, .6); g.stroke(); g.restore(); }
    function P(a, b){ return a.map(function(p, i){ return [mix(p[0], b[i][0], f), mix(p[1], b[i][1], f)]; }); }
    var tip = o.bob*3*(1-f), up = o.flap*46*f;
    // far wing, only in the air
    if(f > .3){ var far = soft([[10,-36],[-10,-34],[-24,-36-up*.75],[-8,-44-up*1.25],[10,-46-up*1.1],[18,-40]]); ink(far, EDGE); }
    // tail: long, stepped, blue green with a dark end
    var tail = soft(P([[-10,-30],[-20,-23],[-50,-5+tip],[-72,8+tip],[-78,7+tip],[-73,-1+tip],[-46,-19+tip],[-16,-37]], [[-12,-28],[-24,-27],[-54,-25],[-80,-22],[-87,-26],[-80,-31],[-52,-36],[-16,-39]]));
    ink(tail, TEAL); ink(soft(P([[-52,-6+tip],[-72,8+tip],[-78,7+tip],[-73,-1+tip],[-55,-13+tip]], [[-60,-24],[-80,-22],[-87,-26],[-80,-31],[-62,-34]])), COAT, .4);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 1; g.beginPath(); var t0 = P([[-20,-28],[-66,2+tip]], [[-24,-32],[-76,-27]]); g.moveTo(t0[0][0], t0[0][1]); g.lineTo(t0[1][0], t0[1][1]); g.stroke(); g.restore();
    // legs
    if(f < .6){ g.strokeStyle = LEG; g.lineWidth = 2; g.lineCap = 'round'; g.globalAlpha = 1-f/.6; [[-1,-1],[6,4]].forEach(function(l){ g.beginPath(); g.moveTo(l[0]-1, -16); g.lineTo(l[1], -1); g.lineTo(l[1]+6, -.6); g.moveTo(l[1], -1); g.lineTo(l[1]-4, -.4); g.stroke(); }); g.globalAlpha = 1; }
    // body: a white belly under a dark coat
    var body = soft(P([[-20,-32],[-14,-18],[0,-12],[14,-18],[21,-32],[22,-48],[10,-56],[-4,-46]], [[-22,-32],[-10,-22],[6,-18],[22,-22],[32,-32],[30,-42],[14,-46],[-6,-41]])); gap(body); ink(body, WHITE);
    ink(soft(P([[21,-30],[24,-44],[18,-60],[6,-56],[2,-44],[9,-37],[14,-30]], [[31,-28],[35,-38],[28,-48],[12,-46],[8,-39],[18,-34],[24,-27]])), COAT);
    ink(soft(P([[-20,-33],[-12,-22],[-6,-26],[-4,-40],[-10,-42]], [[-23,-33],[-14,-25],[-6,-27],[-4,-38],[-12,-40]])), COAT, .5);
    // head
    var hx = mix(19, 36, f)+o.look[0]*1.6*(1-f), hy = mix(-61, -43, f)+o.look[1]*1.4*(1-f)-o.bob*.6;
    var beak = [[hx+7,hy-4.4],[hx+15,hy-3.2],[hx+23.5,hy+.6],[hx+15,hy+2.4],[hx+7,hy+3.6]]; ink(beak, D ? '#2a303d' : COAT, .3); if(D){ ink([[hx+8,hy-4],[hx+15,hy-2.8],[hx+22,hy+.2],[hx+8,hy-.8]], '#6d7689', .2); }
    if(o.letter){ g.save(); g.translate(hx+20, hy+3); g.rotate(.16+Math.sin(o.seed)*.03); var le = [[-10,0],[11,0],[11,14],[-10,14]]; ink(le, D ? '#d9683c' : '#e2703f', .5); g.strokeStyle = WHITE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9, 1); g.lineTo(.5, 8); g.lineTo(10, 1); g.stroke(); g.restore(); }
    var skull = soft([[hx-11,hy+3],[hx-9,hy-7],[hx-1,hy-12],[hx+8,hy-8],[hx+11,hy-1],[hx+8,hy+7],[hx-3,hy+11]]); ink(skull, COAT);
    if(o.blink < .6){ g.fillStyle = WHITE; g.beginPath(); g.arc(hx+4.4, hy-3, 2.3, 0, 7); g.fill(); g.fillStyle = '#101014'; g.beginPath(); g.arc(hx+4.9+o.look[0]*.7, hy-2.9+o.look[1]*.5, 1.35, 0, 7); g.fill(); }
    else { g.strokeStyle = WHITE; g.lineWidth = 1; g.beginPath(); g.moveTo(hx+2.2, hy-2.6); g.lineTo(hx+6.8, hy-2.8); g.stroke(); }
    // near wing: folded blue with a white shoulder, or open with white finger feathers
    var wing = soft(P([[10,-48],[13,-38],[4,-27],[-14,-20],[-34,-14],[-30,-22],[-12,-36],[0,-48]], [[18,-40],[14,-33],[-2,-31],[-14,-31-up*.35],[-30,-33-up*1.1],[-18,-40-up*1.35],[2,-43-up*1.05],[16,-43-up*.4]])); gap(wing); ink(wing, BLUE);
    ink(soft(P([[8,-47],[12,-39],[2,-35],[-6,-38],[0,-46]], [[17,-40],[13,-35],[2,-34],[-4,-36-up*.2],[8,-41-up*.2]])), WHITE, .4);
    if(f > .5) ink(soft([[-16,-34-up*.55],[-28,-34-up*1.06],[-18,-38.6-up*1.26],[-7,-38-up*.9]]), WHITE, .4);
    g.save(); g.strokeStyle = COAT; g.lineWidth = 1.1; g.lineCap = 'round'; for(var k = 0; k < 3; k++){ var a = P([[-2-k*2,-31+k*2.6],[-28+k*5,-18+k*1.4]], [[4-k*7,-36-up*.4],[-8-k*6,-37-up*1.05]]); g.beginPath(); g.moveTo(a[0][0], a[0][1]); g.lineTo(a[1][0], a[1][1]); g.stroke(); } g.restore();
  }
  function Bird(fixed){ var bed = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), size = 0, d = 1; bed.className = 'magpie'+(fixed ? ' over' : ''); bed.setAttribute('aria-hidden', 'true'); bed.appendChild(cv); document.body.appendChild(bed); bed.style.display = 'none';
    return { show:function(x, y, s, face, o){ bed.style.display = ''; if(size !== s){ size = s; d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.ceil(220*s*d); cv.height = Math.ceil(210*s*d); cv.style.width = 220*s+'px'; cv.style.height = 210*s+'px'; }
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.scale(s*d, s*d); g.translate(110, 145); g.scale(face, 1); g.translate(0, -35); g.rotate(o.tilt || 0); g.translate(0, 35); magpie(g, o); cv.style.transform = 'translate('+(x-110*s).toFixed(1)+'px,'+(y-145*s).toFixed(1)+'px)'; },
      hide:function(){ bed.style.display = 'none'; } }; }

  // ---- on the last letter at the bottom of the page, or on the email button when the line wraps
  (function(){
    var h = document.querySelector('.footer-cta h2'), mail = document.querySelector('.footer-mail'); if(!h || !h.firstChild) return;
    var b = Bird(false), mode = 'away', near = false, t0 = 0, last = 0, raf = 0, timer = 0, seed = 3, T = 0, look = [0,0], aim = null, fromSide = 1, blinkAt = 2, bobAt = 5, back = 0;
    function perch(){ var n = h.lastChild, r = document.createRange(), v = n.nodeValue.replace(/\s+$/, '').length; r.setStart(n, v-1); r.setEnd(n, v); var q = r.getBoundingClientRect(), em = parseFloat(getComputedStyle(h).fontSize); if(mail && h.getBoundingClientRect().height > em*1.7){ var m = mail.getBoundingClientRect(); return { x:m.right-26+scrollX, y:m.top+scrollY, s:.62 }; } return { x:q.left-em*.2+scrollX, y:q.top+q.height*.8-em*.548+scrollY, s:Math.max(.62, Math.min(1.05, em/92)) }; }
    function inCase(){ return !!document.querySelector('#case-view.active'); }
    function pose(o){ var q = { fly:0, flap:0, look:look, bob:0, seed:seed%60, blink:0 }; for(var k in o) q[k] = o[k]; return q; }
    function frame(now){ raf = timer = 0; now /= 1000; var dt = Math.min(.2, last ? now-last : .016); last = now; T += dt; if(inCase() || document.hidden){ b.hide(); mode = 'away'; last = 0; return; }
      var p = perch(); if(still){ if(near) b.show(p.x, p.y, p.s, -1, pose({ seed:3 })); return; }
      if(mode === 'away'){ if(!near || now < back){ if(near) timer = setTimeout(kick, 400); else last = 0; return; } mode = 'in'; t0 = now; fromSide = p.x > innerWidth*.5 ? 1 : -1; }
      if(mode === 'in'){ var k = (now-t0)/1.7; if(k >= 1){ mode = 'sit'; bobAt = T+.05; } else { var e = 1-Math.pow(1-k, 1.7), far = Math.min(620, innerWidth*.6), x = p.x+fromSide*far*(1-e), y = p.y-(300*(1-e))*(1-e*.35)-Math.sin(k*Math.PI)*24, land = ease((k-.8)/.2); b.show(x, y, p.s, -fromSide, pose({ fly:1-land, flap:Math.sin(now*24)*(k > .35 && k < .6 ? .25 : 1), tilt:-.32*Math.sin(Math.min(1, k*1.05)*Math.PI)*(k > .6 ? 1 : -.4), seed:Math.floor(now*9)%50 })); raf = requestAnimationFrame(frame); return; } }
      if(mode === 'out'){ var q = (now-t0)/1.9; if(q >= 1){ mode = 'away'; back = now+5; b.hide(); timer = setTimeout(kick, 5100); return; } var u = ease(Math.min(1, q/.16)), z = Math.max(0, q-.08); b.show(p.x-z*z*Math.min(900, innerWidth*.9), p.y-z*170-z*z*(330), p.s, -1, pose({ fly:u, flap:Math.sin(now*26), letter:true, tilt:-.24*u, seed:Math.floor(now*9)%50 })); raf = requestAnimationFrame(frame); return; }
      if(!near){ last = 0; return; }
      // sitting: redrawn a few times a second, like the cats. It watches the pointer and dips its tail now and then
      seed++; var want = aim ? [Math.max(-1, Math.min(1, (p.x-scrollX-aim[0])/360)), Math.max(-1, Math.min(1, (aim[1]-p.y+scrollY+60)/360))] : [.2,.1]; look = [mix(look[0], want[0], .4), mix(look[1], want[1], .4)];
      if(T > blinkAt+.2) blinkAt = T+2+Math.random()*4; if(T > bobAt+.8) bobAt = T+3+Math.random()*5; var bob = T > bobAt ? Math.sin((T-bobAt)/.8*Math.PI*2)*1.6 : 0;
      b.show(p.x, p.y, p.s, -1, pose({ bob:bob, blink:T > blinkAt ? 1 : 0, seed:Math.floor(seed/2)%50 })); timer = setTimeout(kick, T > bobAt-.1 && T < bobAt+.8 ? 70 : 150); }
    function kick(){ timer = 0; if(!raf) raf = requestAnimationFrame(frame); }
    function wake(){ if(!raf && !timer) kick(); }
    new IntersectionObserver(function(e){ near = e[e.length-1].isIntersecting; if(near) wake(); }, { rootMargin:'0px 0px -12% 0px' }).observe(h);
    document.addEventListener('visibilitychange', wake); addEventListener('resize', wake); addEventListener('hashchange', function(){ setTimeout(wake, 400); }); new MutationObserver(wake).observe(root, { attributes:true, attributeFilter:['class'] });
    addEventListener('pointermove', function(e){ if(near && e.pointerType === 'mouse') aim = [e.clientX, e.clientY]; }, { passive:true });
    document.addEventListener('click', function(e){ if(still || mode !== 'sit' || !(e.target.closest && e.target.closest('footer a[href^="mailto:"]'))) return; mode = 'out'; t0 = performance.now()/1000; clearTimeout(timer); timer = 0; wake(); });
  })();

  // ---- it brings each new wish to the lotus: the slip hangs from its feet until it reaches its place
  window.magpie = { carry:function(slip, tall){ if(still || !slip) return false; var b = magpie.bird || (magpie.bird = Bird(true)), W = innerWidth, H = innerHeight, cs = getComputedStyle(slip), tx = parseFloat(cs.getPropertyValue('--x'))/100*W, ty = parseFloat(cs.getPropertyValue('--y'))/100*H, w = slip.offsetWidth, h = slip.offsetHeight, s = W < 700 ? .62 : .9, side = tx < 0 ? 1 : -1, t0 = performance.now(), job = magpie.job = {};
      slip.style.transition = 'none'; slip.style.animation = 'none'; slip.style.opacity = 1; slip.style.scale = 1;
      var end = [W/2+tx, H/2+ty], from = [side > 0 ? W+140 : -140, H*.62];
      function at(x, y, sw){ slip.style.translate = (x-W/2-w/2)+'px '+(y-H/2-h/2)+'px'; slip.style.rotate = sw+'deg'; }
      function done(){ ['transition','animation','opacity','scale','translate','rotate'].forEach(function(k){ slip.style[k] = ''; }); }
      (function fly(now){ if(magpie.job !== job || !slip.isConnected || !root.classList.contains('wishing')){ done(); if(magpie.job === job) b.hide(); return; }
        var k = Math.max(0, (now-t0)/1900), x, y, p = { fly:1, flap:Math.sin(now/42), look:[0,0], bob:0, blink:0, seed:Math.floor(now/110)%50 };
        if(k < 1){ var e = 1-Math.pow(1-k, 2); x = mix(from[0], end[0], e); y = mix(from[1], end[1], e)-Math.sin(k*Math.PI)*H*.1; var sw = side*Math.cos(k*7)*(1-k)*9; at(x, y, sw); p.tilt = -.12+.2*k; b.show(x, y-h/2-tall, s, -side, p); }
        else { if(!job.let){ job.let = true; at(end[0], end[1], 0); slip.offsetWidth; slip.style.transition = ''; done(); if(job.landed) job.landed(); } var q = (k-1)/.62; if(q >= 1){ b.hide(); return; } x = end[0]-side*q*(40+q*W*.6); y = end[1]-h/2-tall-q*q*H*.75-q*40; p.tilt = -.3; b.show(x, y, s, -side, p); }
        requestAnimationFrame(fly); })(t0); return job; } };

  // ---- tonight's moon
  (function(){
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), S = 150, d = Math.min(devicePixelRatio || 1, 2), hero = document.querySelector('.hero'); if(!hero) return; cv.className = 'moon'; cv.width = cv.height = S*d; cv.setAttribute('role', 'img'); document.body.appendChild(cv);
    var NAMES = ['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
    // how far through the month the moon is, 0 to 1, counted from a known new moon
    function age(t){ var a = ((t-Date.UTC(2000,0,6,18,14))/864e5/29.530588853)%1; return a < 0 ? a+1 : a; }
    function draw(){ var a = age(Date.now()), R = 56, c = Math.cos(a*2*Math.PI), wax = a < .5, i, q = []; cv.setAttribute('aria-label', NAMES[Math.round(a*8)%8]+' tonight'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S, S); g.translate(S/2, S/2);
      // the side in shadow, just there
      for(i = 0; i < 60; i++) q.push([Math.cos(i/60*6.2832)*R, Math.sin(i/60*6.2832)*R]); trace(g, q, 5, 1.1); g.fillStyle = '#1b2030'; g.fill();
      // the lit side: one edge of the disc, then back along the line where day ends. Seen from New York, a growing moon is lit on the right
      var s = wax ? 1 : -1, n = 40, l = []; for(i = 0; i <= n; i++){ var t = -Math.PI/2+i/n*Math.PI; l.push([Math.cos(t)*R*s, Math.sin(t)*R]); } for(i = n; i >= 0; i--){ t = -Math.PI/2+i/n*Math.PI; l.push([Math.cos(t)*R*c*s, Math.sin(t)*R]); }
      if(a > .02 && a < .98){ trace(g, l, 5, 1.1); g.fillStyle = '#eadfca'; g.fill(); g.save(); g.clip();
        // seas, printed in a second ink a little out of line
        g.fillStyle = '#c9bfb4'; [[-18,-20,17,13],[6,-26,11,8],[18,-8,12,15],[-26,6,13,17],[-4,-4,9,7],[24,16,7,6],[2,30,8,5]].forEach(function(m, k){ var o = []; for(var j = 0; j < 16; j++){ var u = j/16*6.2832, r = 1+wob(j*.9, k+40)*.55; o.push([m[0]+Math.cos(u)*m[2]*r, m[1]+Math.sin(u)*m[3]*r]); } trace(g, soft(o), k+60, .8); g.fill(); });
        // chisel lines that follow the round of it
        g.strokeStyle = '#0c0d11'; g.lineCap = 'round'; for(i = 0; i < 26; i++){ var y = -R+8+i*4.2, half = Math.sqrt(Math.max(0, R*R-y*y)), x = (hash(i+4)*1.5-.75)*half, w = 5+hash(i+90)*15; g.globalAlpha = .75; g.lineWidth = .5+hash(i+30)*.9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x+w/2, y+2.2, x+w, y+.6); g.stroke(); } g.restore(); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'destination-out'; for(i = 0; i < 130; i++){ g.globalAlpha = .3+hash(i+7)*.5; g.beginPath(); g.arc((hash(i+.5)-.5)*2*R, (hash(i+300)-.5)*2*R, .3+hash(i+40)*.9, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    draw(); setInterval(draw, 36e5);
  })();

  // ---- paw prints at the end of a case study
  (function(){
    var view = document.getElementById('case-view'), NS = 'http://www.w3.org/2000/svg'; if(!view) return;
    function blot(cx, cy, a, b, turn, s){ var o = [], c = Math.cos(turn), n = Math.sin(turn); for(var i = 0; i < 14; i++){ var t = i/14*6.2832, r = 1+wob(i*.8, s)*.24, x = Math.cos(t)*a*r, y = Math.sin(t)*b*r; o.push((cx+x*c-y*n).toFixed(1)+' '+(cy+x*n+y*c).toFixed(1)); } return 'M'+o.join('L')+'Z'; }
    function paw(s){ return blot(0, 4.6, 8, 6.2, 0, s)+blot(-4.4, 7.6, 4, 3.6, .3, s+1)+blot(4.4, 7.6, 4, 3.6, -.3, s+2)+blot(-9.6, -3, 3, 4.3, -.5, s+3)+blot(-3.7, -8.2, 3.1, 4.6, -.14, s+4)+blot(3.7, -8.2, 3.1, 4.6, .14, s+5)+blot(9.6, -3, 3, 4.3, .5, s+6); }
    function lay(box){ var next = view.querySelector('.ce-next'); if(!next) return; var r = box.getBoundingClientRect(), n = next.getBoundingClientRect(), W = r.width, H = box.offsetHeight, phone = W < 600, tx = Math.max(60, Math.min(W-10, n.left+n.width/2-r.left)), k = phone ? .8 : 1.05, pts = [], i, len = 0;
      function at(t){ var u = 1-t; return [u*u*u*(-6)+3*u*u*t*W*.30+3*u*t*t*tx*1.02+t*t*t*tx, u*u*u*H*.50+3*u*u*t*H*.02+3*u*t*t*H*.18+t*t*t*(H-22)]; }
      var prev = at(0), step = phone ? 27 : 44, svg = document.createElementNS(NS, 'svg'), j = 0; svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 '+W+' '+H);
      for(i = 1; i <= 400; i++){ var p = at(i/400), d = Math.hypot(p[0]-prev[0], p[1]-prev[1]); len += d; if(len > step){ len = 0; pts.push([p[0], p[1], Math.atan2(p[1]-prev[1], p[0]-prev[0])]); } prev = p; }
      pts.forEach(function(p, i){ var s = i%2 ? 1 : -1, off = (phone ? 8 : 12)*s, g = document.createElementNS(NS, 'path'), jog = (hash(i+5)-.5)*4; g.setAttribute('d', paw(i*9)); g.setAttribute('transform', 'translate('+(p[0]-Math.sin(p[2])*off+jog).toFixed(1)+' '+(p[1]+Math.cos(p[2])*off).toFixed(1)+') rotate('+(p[2]*57.3+90+s*6).toFixed(1)+') scale('+k+')'); g.style.setProperty('--i', i); g.style.setProperty('--o', (.28+.6*i/pts.length).toFixed(2)); svg.appendChild(g); });
      box.textContent = ''; box.appendChild(svg); box.dataset.w = Math.round(W); }
    var eye = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); eye.unobserve(e.target); } }); }, { threshold:.55 });
    function add(){ var end = view.querySelector('.case-end'), bar = view.querySelector('.read-progress'); if(!end || !bar || view.querySelector('.paws')) return; var box = document.createElement('div'); box.className = 'paws'; box.setAttribute('aria-hidden', 'true'); view.insertBefore(box, bar);
      setTimeout(function(){ if(!box.isConnected) return; lay(box); eye.observe(box); if(document.fonts) document.fonts.ready.then(function(){ if(box.isConnected) lay(box); }); }, 60); }
    new MutationObserver(add).observe(view, { childList:true }); add();
    addEventListener('resize', function(){ var b = view.querySelector('.paws'); if(b && b.offsetWidth && Math.abs(b.offsetWidth-b.dataset.w) > 2) lay(b); });
  })();
})();
