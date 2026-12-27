/* A young tiger and a black panther, cut and printed like the lotus. They leap between the projects as you move through them and end up sitting in the
   empty space beside ANIMI. The body is a small skeleton (hips, shoulders, head, four paws, tail), so every pose is drawn, not swapped. */
(function(){
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
  function hash(n){ n = Math.sin(n*127.1)*43758.5453; return n-Math.floor(n); }
  function wob(x, s){ var i = Math.floor(x), f = x-i; f = f*f*(3-2*f); return hash(i+s*31)*(1-f)+hash(i+1+s*31)*f-.5; }
  function mix(a, b, t){ return a+(b-a)*t; }
  function ease(t){ return t*t*(3-2*t); }

  // poses, facing right, paws on y = 0
  var P = {
    sit:    { H:[-26,-19], M:[-19,-47], S:[7,-68], C:[21,-99], r:[21,18,18,14.5], f1:[17,0], f2:[27,-1], b1:[2,0], b2:[10,-2], T:[[-44,-8],[-68,-4],[-88,-12],[-93,-31]], thigh:20, up:.1 },
    crouch: { H:[-32,-35], M:[-6,-31], S:[22,-27], C:[46,-41], r:[18,15,16,12], f1:[34,0], f2:[44,-1], b1:[-26,0], b2:[-15,-2], T:[[-50,-32],[-70,-20],[-88,-18],[-101,-29]], thigh:17, up:-1 },
    push:   { H:[-34,-42], M:[-4,-50], S:[25,-64], C:[49,-83], r:[17,14.5,16,12], f1:[48,-46], f2:[55,-54], b1:[-62,-8], b2:[-54,-3], T:[[-50,-42],[-68,-30],[-88,-28],[-104,-38]], thigh:15, up:-1 },
    fly:    { H:[-38,-50], M:[-6,-55], S:[27,-56], C:[52,-77], r:[16.5,14,16,13], f1:[86,-46], f2:[80,-57], b1:[-84,-32], b2:[-76,-42], T:[[-54,-54],[-76,-62],[-98,-60],[-114,-70]], thigh:15, up:-1 },
    reach:  { H:[-32,-60], M:[-3,-58], S:[25,-47], C:[49,-56], r:[17,14.5,16,12], f1:[56,-6], f2:[46,-10], b1:[-40,-26], b2:[-28,-24], T:[[-48,-66],[-66,-82],[-84,-86],[-98,-78]], thigh:16, up:-1 },
    land:   { H:[-32,-46], M:[-4,-38], S:[22,-27], C:[45,-41], r:[18,15,16.5,12], f1:[36,0], f2:[45,-1], b1:[-24,0], b2:[-13,-2], T:[[-49,-50],[-66,-64],[-84,-64],[-96,-54]], thigh:17, up:-1 }
  };
  function blend(a, b, t){ var o = {}; Object.keys(a).forEach(function(k){ var x = a[k], y = b[k]; o[k] = typeof x === 'number' ? mix(x, y, t) : x.map(function(v, i){ return typeof v === 'number' ? mix(v, y[i], t) : [mix(v[0], y[i][0], t), mix(v[1], y[i][1], t)]; }); }); return o; }

  // the panther uses the same poses, drawn leaner: longer neck and tail, slimmer body, a flatter stretch in the air
  var Q = {}; Object.keys(P).forEach(function(k){ var a = P[k], sit = k === 'sit', o = Q[k] = blend(a, a, 0); o.r = [a.r[0]*.84, a.r[1]*.8, a.r[2]*.82, a.r[3]*.72]; o.thigh = a.thigh*.86; o.C = [a.C[0]+(sit ? 1 : 6), a.C[1]-(sit ? 6 : 2)];
    if(sit){ o.H = [-24,-17]; o.M = [-17,-46]; o.S = [7,-70]; } if(k === 'fly'){ o.M = [-6,-53]; o.f1 = [94,-50]; o.f2 = [88,-60]; o.b1 = [-92,-36]; o.b2 = [-84,-46]; }
    o.T = a.T.map(function(t, i){ return [o.H[0]+(t[0]-a.H[0])*(1.06+i*.05), sit ? [-6,-3,-9,-36][i] : o.H[1]+(t[1]-a.H[1])*1.15]; }); });

  // a smooth line through points, and a ribbon of changing width along it
  function curve(p, n){ var o = [], i, j; for(i = 0; i < p.length-1; i++){ var a = p[Math.max(0, i-1)], b = p[i], c = p[i+1], d = p[Math.min(p.length-1, i+2)]; for(j = 0; j < n; j++){ var t = j/n, t2 = t*t, t3 = t2*t;
      o.push([0,1,2].map(function(q){ return .5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3); })); } } o.push(p[p.length-1].slice()); return o; }
  function normal(l, i){ var a = l[Math.max(0, i-1)], b = l[Math.min(l.length-1, i+1)], x = b[0]-a[0], y = b[1]-a[1], d = Math.hypot(x, y) || 1; return [y/d, -x/d]; }   // points to the back
  function ribbon(l){ var a = [], b = [], n = l.length; l.forEach(function(p, i){ var q = normal(l, i); a.push([p[0]+q[0]*p[2], p[1]+q[1]*p[2]]); b.unshift([p[0]-q[0]*p[2], p[1]-q[1]*p[2]]); });
    function cap(p, q, s){ var o = [], g = Math.atan2(q[1]*s, q[0]*s); for(var k = 1; k < 7; k++) o.push([p[0]+Math.cos(g+k/7*Math.PI)*p[2], p[1]+Math.sin(g+k/7*Math.PI)*p[2]]); return o; }
    return a.concat(cap(l[n-1], normal(l, n-1), 1), b, cap(l[0], normal(l, 0), -1)); }
  function oval(x, y, a, b, g){ var o = [], c = Math.cos(g || 0), s = Math.sin(g || 0); for(var i = 0; i < 22; i++){ var t = i/22*6.2832, u = Math.cos(t)*a, v = Math.sin(t)*b; o.push([x+u*c-v*s, y+u*s+v*c]); } return o; }

  var tooth = null; function grain(){ var c = document.createElement('canvas'), x = c.getContext('2d'), i; c.width = c.height = 256;     // where the block didn't quite touch the paper
    for(i = 0; i < 1500; i++){ var cl = Math.floor(hash(i*3.3)*9), a = hash(i+.5)*256, b = hash(i+900.5)*256; if(i > 420){ a = (hash(cl+50)*256+(hash(i+.5)-.5)*(hash(i+70)*110)+256)%256; b = (hash(cl+80)*256+(hash(i+900.5)-.5)*(hash(i+71)*50)+256)%256; }
      x.globalAlpha = .35+.6*hash(i+7); x.beginPath(); x.ellipse(a, b, .35+1.25*hash(i+40)*hash(i+41), .3+.7*hash(i+42), hash(i)*3, 0, 7); x.fill(); } return c; }

  // draws one frame. o: look [x,y] -1..1, blink 0..1, tail (seconds), boil (frame number), dark
  function draw(g, p, o){
    var seed = o.boil % 40, id = 0, INK = o.dark ? '#d9683c' : '#e2703f', DEEP = o.dark ? '#c25a31' : '#cd5c31', CREAM = o.dark ? '#efe3cf' : '#f8efdf', BLACK = o.dark ? '#101014' : '#1e1a18', cat = !!o.panther, SHEEN = o.dark ? '#77819a' : '#454c5c'; if(cat){ INK = o.dark ? '#4b5468' : '#1b1d24'; DEEP = o.dark ? '#394052' : '#2d313c'; }
    function trace(q, amp, dx, dy){ var n = q.length, run = 0, s = seed+(++id)*7; g.beginPath(); q.forEach(function(a, i){ var b = q[(i+1)%n], L = Math.hypot(b[0]-a[0], b[1]-a[1]), m = Math.max(1, Math.round(L/3.2));
        for(var j = 0; j < m; j++){ var t = j/m, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t), d = run+L*t; x += (wob(d/9, s)*1.1+wob(d/3, s+3)*.6)*amp; y += (wob(d/9, s+11)*1.1+wob(d/3, s+14)*.6)*amp; if(i || j) g.lineTo(x+dx, y+dy); else g.moveTo(x+dx, y+dy); } run += L; }); g.closePath(); }
    function ink(q, c, amp){ trace(q, amp === undefined ? 1 : amp, 0, 0); g.fillStyle = c; g.fill(); }
    function gap(q, w){ g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = w || 2.6; g.lineJoin = 'round'; trace(q, .8, 0, 0); g.stroke(); g.restore(); }            // a carved line round whatever is in front
    // a highlight on a black coat: one long thin cut that follows the body
    function shine(l, a, b, side, at, w){ var q = []; for(var i = a; i <= b; i++){ var n = normal(l, i), k = Math.sin((i-a)/(b-a)*Math.PI); q.push([l[i][0]+n[0]*l[i][2]*at*side, l[i][1]+n[1]*l[i][2]*at*side, w*k+.12]); } ink(ribbon(q), SHEEN, .35); }
    // a stripe: wide at the edge of the body, bending to a point
    function stripe(l, i, side, len, w, lean){ i = Math.max(1, Math.min(l.length-2, Math.round(i))); var c = l[i], n = normal(l, i), t = [-n[1], n[0]], r = c[2]*side, e = [c[0]+n[0]*r*1.02, c[1]+n[1]*r*1.02], f = c[2]*len*side, tip = [e[0]-n[0]*f+t[0]*lean, e[1]-n[1]*f+t[1]*lean], m = [mix(e[0], tip[0], .5)-t[0]*lean*.28, mix(e[1], tip[1], .5)-t[1]*lean*.28];
      ink([[e[0]-t[0]*w, e[1]-t[1]*w], [m[0]-t[0]*w*.72, m[1]-t[1]*w*.72], tip, [m[0]+t[0]*w*.62, m[1]+t[1]*w*.62], [e[0]+t[0]*w, e[1]+t[1]*w]], BLACK, .45); }
    function leg(a, b, w, bend, c, front){ var d = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, L = front ? 62 : 58, h = Math.sqrt(Math.max(0, L*L-d*d))*.42*bend, m = [mix(a[0], b[0], .52)+(b[1]-a[1])/d*h, mix(a[1], b[1], .52)-(b[0]-a[0])/d*h];
      if(cat) w *= .82; var l = curve([[a[0], a[1], w], [m[0], m[1], w*.62], [b[0]-1.5, b[1]-6, w*.5]], 9), dir = Math.min(1, Math.max(0, (-b[1]-4)/16)), q = ribbon(l), paw = oval(b[0]+2.6, b[1]-(cat ? 4 : 4.4), cat ? 7.4 : 7.8, cat ? 4.3 : 4.9, dir*(front ? .35 : 1.9));
      return { l:l, q:q, paw:paw, c:c, at:b, dir:dir, front:front }; }
    function put(q, lines){ if(lines){ gap(q.q); gap(q.paw, 2); } ink(q.q, q.c); ink(q.paw, q.c, .7); var n = q.l.length; if(lines && !cat){ stripe(q.l, n*.22, -1, .8, 1.8, 2); stripe(q.l, n*.38, 1, 1.05, 1.9, 2); stripe(q.l, n*.55, -1, 1.1, 1.7, 2); stripe(q.l, n*.72, 1, 1.15, 1.5, 1); }
      if(q.dir < .4){ g.save(); g.strokeStyle = cat ? SHEEN : BLACK; g.lineWidth = .9; g.lineCap = 'round'; [4.6, 7.6].forEach(function(x){ g.beginPath(); g.moveTo(q.at[0]+x, q.at[1]-1); g.lineTo(q.at[0]+x+.7, q.at[1]-4.2); g.stroke(); }); g.restore(); } }

    // the panther's head: narrow, low small ears, long muzzle, slim pale eyes
    function mask(){ g.save(); g.translate(C[0], C[1]); g.scale(.82, .82); var X = 2+o.look[0]*2.8, Y = o.look[1]*2, EYE = o.dark ? '#dbe58a' : '#cfdc6e';
      [-1, 1].forEach(function(s){ var e = [[s*6,-15],[s*8.4,-22.4],[s*12,-25.4],[s*16,-24],[s*18,-18.4],[s*17,-10],[s*11,-8]]; gap(e, 2.2); ink(e, INK, .5); ink([[s*10.4,-16],[s*11.6,-20.6],[s*13.6,-21.8],[s*15.2,-18.6],[s*14.6,-14]], SHEEN, .3); });
      var hd = [[0,-19.4],[7,-18.4],[13,-14.6],[16.8,-8],[17.8,-.6],[17,6],[13.8,12],[11,18],[7,22.6],[3,24.4],[0,24.8]]; hd = hd.concat(hd.slice(1,-1).reverse().map(function(q){ return [-q[0], q[1]]; })); gap(hd, 3); ink(hd, INK, .6);
      ink([[X-7.4,12+Y],[X-4,8.6+Y],[X+4,8.6+Y],[X+7.4,12+Y],[X+7,17+Y],[X+3.4,20.6+Y],[X-3.4,20.6+Y],[X-7,17+Y]], DEEP, .4);
      [-1, 1].forEach(function(s){ var x = s*7.8+X, y = -.6+Y*.8, open = 1-o.blink;
        ink([[X+s*2.2,-9.6],[X+s*3.2,-9.2],[X+s*3.6,4+Y],[X+s*2.8,4+Y]], SHEEN, .25); ink([[s*15,4],[s*16,5],[s*12.4,12.6],[s*10.6,15.4],[s*11.6,11.4]], SHEEN, .3); ink([[x-s*2.4,y-5.4],[x+s*2,y-7.2],[x+s*6,y-5.6],[x+s*2,y-6]], SHEEN, .25);
        if(open > .25){ ink([[x-s*4.8,y+2.2],[x-s*1.4,y-1.9*open],[x+s*2.6,y-2.6*open],[x+s*5.4,y-2],[x+s*2.6,y+1.5*open],[x-s*1.2,y+2.4*open]], EYE, .15); g.fillStyle = '#101014'; g.beginPath(); g.ellipse(x+s*.3+o.look[0]*1.1, y-.1+o.look[1]*.4, 1.05, 2*open, 0, 0, 7); g.fill(); }
        else ink([[x-s*4.6,y+1.4],[x,y+1],[x+s*5,y-1],[x+s*.4,y+2.2]], EYE, .2); });
      ink([[X-3.8,7.4+Y],[X,6.6+Y],[X+3.8,7.4+Y],[X+1.4,10.6+Y],[X,11.4+Y],[X-1.4,10.6+Y]], SHEEN, .3);
      g.strokeStyle = SHEEN; g.lineCap = 'round'; g.lineWidth = .9; g.beginPath(); g.moveTo(X, 11.4+Y); g.lineTo(X, 13.8+Y); g.moveTo(X-6, 15.2+Y); g.quadraticCurveTo(X-2.8, 17.6+Y, X, 14+Y); g.quadraticCurveTo(X+2.8, 17.6+Y, X+6, 15.2+Y); g.stroke();
      g.strokeStyle = o.dark ? SHEEN : INK; g.lineWidth = .5; [-1, 1].forEach(function(s){ [[11.6,.2],[13.2,1.6],[14.6,3]].forEach(function(w, i){ g.beginPath(); g.moveTo(X+s*7, w[0]+Y); g.quadraticCurveTo(X+s*16, w[0]-2+i*.8+Y, X+s*(26-i), w[0]+w[1]*1.4+Y+Math.sin(o.tail*2+i)*.5); g.stroke(); }); });
      g.restore(); }

    var br = Math.sin(o.tail*1.7)*.7, H = p.H, S = [p.S[0], p.S[1]-br*.6], C = [p.C[0]+o.look[0]*1.6, p.C[1]-br+o.look[1]*1.2];
    // tail, always a little behind the rest of the body
    var T = [[H[0]-8, H[1]+2, cat ? 5.2 : 6.4]].concat(p.T.map(function(a, i){ var k = (i+1)/4; return [a[0]+Math.sin(o.tail*1.5-i*.8)*5*k*k, a[1]+Math.cos(o.tail*1.5-i*.9)*7*k*k, (cat ? 4.3 : 5.4)-i*.35]; })), tl = curve(T, 8);
    var far2 = leg([S[0]+3, S[1]+7], p.f2, 9, .9, DEEP, true), farB = leg([H[0]+4, H[1]+1], p.b2, 11, p.up, DEEP, false);
    put(farB); put(far2);
    var tq = ribbon(tl); ink(tq, INK); if(cat) shine(tl, 6, 25, 1, .35, .55); else { [.3,.43,.55,.66,.76].forEach(function(k){ var a = Math.round(k*(tl.length-1)), c = tl[a], n = normal(tl, a), t = [-n[1], n[0]], R = c[2]*1.06; ink([[c[0]+n[0]*R-t[0]*1.5, c[1]+n[1]*R-t[1]*1.5], [c[0]+n[0]*R+t[0]*1.5, c[1]+n[1]*R+t[1]*1.5], [c[0]-n[0]*R+t[0]*.7, c[1]-n[1]*R+t[1]*.7], [c[0]-n[0]*R-t[0]*.7, c[1]-n[1]*R-t[1]*.7]], BLACK, .4); }); ink(ribbon(tl.slice(-3)), BLACK, .5); }
    
    // body: hips to neck
    var nk = [mix(S[0], C[0], .55), mix(S[1], C[1], .55)], B = curve([[H[0]-3, H[1]+1, p.r[0]*.86], [H[0], H[1], p.r[0]], [p.M[0], p.M[1], p.r[1]+br*.3], [S[0], S[1], p.r[2]+br*.4], [nk[0], nk[1], p.r[3]]], 12), bq = ribbon(B); gap(bq); ink(bq, INK, 1.2);
    // paler belly, printed a touch out of line
    if(cat){ shine(B, 7, 27, 1, .62, .95); shine(B, 20, 42, 1, .3, .7); shine(B, 13, 24, 1, .12, .5); shine(B, 24, 40, -1, .5, .55); } else {
    var bl = []; B.forEach(function(q, i){ if(i > 17 && i < 44){ var n = normal(B, i), k = Math.sin((i-17)/27*Math.PI); bl.push([q[0]-n[0]*q[2]*(1-.13*k), q[1]-n[1]*q[2]*(1-.13*k), q[2]*.24*k+.2]); } }); ink(ribbon(bl), CREAM, .6);
    [[13,.95,2.3,5],[17,.72,1.7,4],[21,1.02,2.5,5],[25,.66,1.7,3],[29,.98,2.4,3],[33,.7,1.8,2],[37,1,2.3,0],[41,.7,1.7,-1]].forEach(function(q){ stripe(B, q[0], 1, q[1], q[2], q[3]); });
    [[23,.4,1.2,2],[27,.5,1.3,2],[31,.4,1.2,2]].forEach(function(q){ stripe(B, q[0], -1, q[1], q[2], q[3]); }); }
    // near legs
    var nb = leg([H[0]+2, H[1]+3], p.b1, 12.5, p.up, INK, false), th = oval(H[0]+2, H[1]+1, p.thigh*.94, p.thigh, -.35); put(nb, true); gap(th, 2.4); ink(th, INK); ink(ribbon(nb.l.slice(4)), INK, .5);
    if(cat){ var hq = []; for(var z = 0; z < 15; z++){ var za = -2.5+z*.13; hq.push([H[0]+2+Math.cos(za)*p.thigh*.66, H[1]+1+Math.sin(za)*p.thigh*.7, .9*Math.sin(z/14*Math.PI)+.12]); } ink(ribbon(hq), SHEEN, .3); }
    else [[-.95,1],[-.45,.86],[.05,.9]].forEach(function(q, i){ var a = -2.5+q[0]*.9+i*.35, R = p.thigh, x = H[0]+2, y = H[1]+1, e = [x+Math.cos(a)*R, y+Math.sin(a)*R], tip = [x+Math.cos(a+.5)*R*.1, y+Math.sin(a+.5)*R*.28+i*3], u = [-Math.sin(a), Math.cos(a)], m = [mix(e[0], tip[0], .5)+u[0]*-2, mix(e[1], tip[1], .5)+u[1]*-2];
      ink([[e[0]-u[0]*2, e[1]-u[1]*2], [m[0]-u[0]*1.5, m[1]-u[1]*1.5], tip, [m[0]+u[0]*1.4, m[1]+u[1]*1.4], [e[0]+u[0]*2, e[1]+u[1]*2]], BLACK, .45); });
    var nf = leg([S[0]-1, S[1]+6], p.f1, 10.5, .7, INK, true); put(nf, true); if(cat) shine(nf.l, 2, 14, 1, .4, .65);

    // head, turned to you the way tigers are in old prints
    if(cat) mask(); else {
    g.save(); g.translate(C[0], C[1]); g.rotate((o.tilt || 0)); g.scale(.9, .9); var X = 2+o.look[0]*2.6, Y = o.look[1]*2;
    [-1, 1].forEach(function(s){ var e = [[s*8,-15],[s*10.5,-24],[s*16,-26.5],[s*20.5,-22],[s*20,-13],[s*14,-9]]; gap(e, 2.2); ink(e, INK, .7); ink([[s*12,-16.5],[s*13.2,-22],[s*16.4,-23],[s*18,-19.5],[s*17.2,-14.5]], BLACK, .4); ink(oval(s*15.4, -17.4, 1.7, 2.2), CREAM, .3); });
    var hd = [[0,-20.5],[8,-19.6],[15,-15.5],[19.4,-8],[21,0],[24.6,6],[22.4,9.6],[23.4,14.4],[18.6,16],[16.4,20.4],[9.4,20.8],[4.6,24],[0,24.6]]; hd = hd.concat(hd.slice(1,-1).reverse().map(function(q){ return [-q[0], q[1]]; })); gap(hd, 3); ink(hd, INK, .9);
    [-1, 1].forEach(function(s){ var q = function(x, y){ return [s*x+X*.6, y+Y*.6]; };
      ink([q(12.5,3),q(18,4),q(22,8.4),q(20.4,14),q(15.4,18.4),q(9,19.6),q(8,12)], CREAM, .6);                                   // cheek
      ink([q(4.2,-6.6),q(8.6,-10.4),q(13.2,-8.6),q(14,-5.4),q(9,-6.8)].map(function(a){ return [a[0]+X*.3, a[1]]; }), CREAM, .5);   // brow
      [[[21,-3],[15.6,-3.4],[12.6,-1.6],[15.8,-1],[21.4,.6]],[[23.4,5.4],[17,5],[13.6,7.6],[17,7.6],[23,8.4]],[[21.6,12.6],[16,12.4],[13.4,15],[16.4,14.8],[20.4,15.6]],[[14.6,-15.6],[10.4,-13],[8.2,-9.6],[11.6,-11.4],[17,-12.6]]].forEach(function(z){ ink(z.map(function(a){ return [s*a[0]+X*.25, a[1]]; }), BLACK, .4); }); });
    // the marks on the forehead
    var fx = X*.8; ink([[fx-6,-15.6],[fx,-17],[fx+6,-15.6],[fx,-14.4]], BLACK, .4); ink([[fx-4.8,-11.6],[fx,-12.8],[fx+4.8,-11.6],[fx,-10.4]], BLACK, .4); ink([[fx-1.1,-18.4],[fx+1.1,-18.4],[fx+.7,-6.4],[fx-.7,-6.4]], BLACK, .3);
    ink(oval(X, 16.6+Y, 6.6, 5), CREAM, .5); ink(oval(X-5, 11.6+Y, 7, 5.6, .15), CREAM, .5); ink(oval(X+5, 11.6+Y, 7, 5.6, -.15), CREAM, .5);
    // eyes follow you
    [-1, 1].forEach(function(s){ var x = s*8.6+X, y = -1.6+Y*.8, open = 1-o.blink; if(open > .25){ ink([[x-s*4.6,y+1.8],[x-s*1.4,y-2.9*open],[x+s*2.8,y-3.1*open],[x+s*5.2,y-1.2],[x+s*2,y+2.4*open],[x-s*1.6,y+2.6*open]], BLACK, .25); ink([[x-s*3.3,y+1.1],[x-s*1,y-1.9*open],[x+s*2.4,y-2*open],[x+s*3.9,y-.8],[x+s*1.6,y+1.5*open],[x-s*1.2,y+1.7*open]], '#f0c75a', .15); g.fillStyle = BLACK; g.beginPath(); g.ellipse(x+s*.4+o.look[0]*1.1, y-.2+o.look[1]*.6, 1.45, 1.75*open, 0, 0, 7); g.fill(); }
      else ink([[x-s*4.6,y+1.4],[x,y+.9],[x+s*5,y-.6],[x+s*.4,y+2.6]], BLACK, .25); });
    ink([[X-4.2,5.4+Y],[X,4.4+Y],[X+4.2,5.4+Y],[X+1.6,9+Y],[X,9.8+Y],[X-1.6,9+Y]], o.dark ? '#b7635c' : '#c4685f', .35);
    g.strokeStyle = BLACK; g.lineCap = 'round'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X, 9.6+Y); g.lineTo(X, 12.4+Y); g.moveTo(X-7.4, 14+Y); g.quadraticCurveTo(X-3.4, 17.4+Y, X, 12.6+Y); g.quadraticCurveTo(X+3.4, 17.4+Y, X+7.4, 13.6+Y); g.stroke();
    g.lineWidth = .55; [-1, 1].forEach(function(s){ [[9.4,.4],[11.4,1.6],[13.2,3]].forEach(function(w, i){ g.beginPath(); g.moveTo(X+s*7.6, w[0]+Y); g.quadraticCurveTo(X+s*17, w[0]-2+i*.8+Y, X+s*(27-i), w[0]+w[1]*1.4+Y+Math.sin(o.tail*2+i)*.5); g.stroke(); }); [[4.4,10.6],[6.4,12.4],[7.4,10.2]].forEach(function(d){ g.beginPath(); g.arc(X+s*d[0], d[1]+Y, .5, 0, 7); g.fillStyle = BLACK; g.fill(); }); });
    g.restore(); }
    // paper tooth, the same on every frame of a pose so it doesn't crawl
    if(!tooth) tooth = grain(); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = cat ? .5 : .8; g.scale(.62, .62); for(var gx = -1; gx < 1; gx++) g.drawImage(tooth, gx*256+30, -240); g.restore();
  }
  if(window.tigerPoses){ window.tigerPrint = { P:P, Q:Q, blend:blend, draw:draw }; return; }

  // ---- where they go. They land on the tops of the project blocks, never both on one; home is the empty space beside ANIMI
  var cards = [].slice.call(document.querySelectorAll('.work-grid .card')), last = cards.filter(function(c){ return /^\s*ANIMI/.test((c.querySelector('.card-cap') || c).textContent); })[0]; if(!cards.length) return;
  var aim = null, over = null, cats = [];
  function cat(panther){ var K0 = panther ? Q : P, me = { place:function(){ return jump ? jump.to : at ? at.id : null; } };
  var bed = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'); bed.className = 'tiger'; bed.setAttribute('aria-hidden', 'true'); bed.appendChild(cv); document.body.appendChild(bed);
  var at = null, face = 1, jump = null, pose = K0.sit, look = [0,0], boil = panther ? 17 : 0, boilAt = 0, blinkAt = panther ? 4.3 : 3, T = panther ? -1.3 : 0, prev = 0, raf = 0, timer = 0, size = 0, box = 0, hopAt = panther ? 9 : 15, gone = false;
  function home(){ if(!last) return null; var r = last.getBoundingClientRect(), grid = last.closest('.work-grid'), c = [].filter.call(grid.children, function(q){ return !q.contains(last); })[0]; if(!c || !c.lastElementChild) return null;
    var q = c.lastElementChild.getBoundingClientRect(), space = r.bottom-q.bottom; if(q.left < r.right || space < 150) return null; var s = Math.min((space-46)/134, q.width/292, 3); return { id:'home', x:q.left+(panther ? q.width-108*s : 98*s), y:r.bottom-2, s:s, face:panther ? -1 : 1 }; }      // the two sit facing each other, tails out
  function top(c, i){ var r = c.getBoundingClientRect(), s = innerWidth < 900 ? .56 : innerWidth < 1200 ? .74 : .92; var x = r.left+r.width*(i%2 ? .7 : .76), y = r.top-(innerWidth < 900 ? 17 : 30);
    var sky = document.querySelector('.lotus-side'), w = sky && sky.getBoundingClientRect(); if(w && w.width && innerWidth > 700 && w.bottom > y-155*s && w.top < y && w.left < x+100*s && w.right > x-100*s) x = w.left-110*s > r.left+30*s ? w.left-110*s : x;      // keep off the weather line
    return { id:i, x:x, y:y, s:s }; }
  function spot(id){ return id === 'home' ? home() : top(cards[id], id); }
  function seen(p, m){ return p && p.y > 96 && p.y < innerHeight-(m || 10); }
  function taken(id){ return cats.some(function(c){ return c !== me && c.place() === id; }); }
  function choose(hop){
    var h = home(); if(h && h.y > innerHeight*.3 && h.y < innerHeight+h.s*34) return 'home';
    if(!panther && over !== null && !taken(over) && seen(spot(over))) return over;
    if(!hop && at && at.id !== 'home' && seen(spot(at.id))) return at.id;
    var list = cards.map(top).filter(function(p){ return seen(p, 60) && !taken(p.id) && !(hop && at && p.id === at.id); }); if(!list.length) return at ? at.id : null;
    if(hop) return list[Math.floor(Math.random()*list.length)].id;
    return list.sort(function(a, b){ return Math.abs(a.y-innerHeight*.5)-Math.abs(b.y-innerHeight*.5); })[0].id; }
  function go(id, now){ var b = spot(id), a = at && spot(at.id); if(!b) return;
    if(!a || a.y < -60 || a.y > innerHeight+160){ var side = b.x > innerWidth/2 ? 1 : -1; a = { x:side > 0 ? innerWidth+110*b.s : -110*b.s, y:b.y+20, s:b.s }; jump = { a:a, from:null }; } else jump = { a:null, from:at.id };
    var d = Math.hypot(b.x-a.x, b.y-a.y); jump.to = id; jump.t0 = now; jump.wait = jump.from === null ? 0 : .3; jump.air = Math.max(.5, Math.min(1, .42+d/1700)); jump.high = (46+Math.min(150, d*.17))*(panther ? .72 : 1); jump.scroll = scrollY; jump.pose = pose; if(Math.abs(b.x-a.x) > 8) face = b.x > a.x ? 1 : -1; hopAt = T+(panther ? 12 : 9)+Math.random()*6; }
  function track(k){ var K = [[0,'push'],[.16,'push'],[.48,'fly'],[.62,'fly'],[.9,'reach'],[1,'land']]; for(var i = 1; i < K.length; i++) if(k <= K[i][0]) return blend(K0[K[i-1][1]], K0[K[i][1]], ease((k-K[i-1][0])/(K[i][0]-K[i-1][0]))); return K0.land; }
  function frame(now){ raf = timer = 0; now /= 1000; var dt = Math.min(.12, prev ? now-prev : .016); prev = now; T += dt;
    if(document.hidden || document.querySelector('#case-view.active')){ bed.style.display = 'none'; gone = true; return; } if(gone){ gone = false; bed.style.display = ''; at = jump = null; }
    if(still){ var hs = home(); if(!hs){ bed.style.display = 'none'; return; } bed.style.display = ''; show(hs.x, hs.y, hs.s, K0.sit, 0, hs.face, 0); return; }
    if(!jump && T > 0){ var c = choose(false); if(c !== null && (!at || c !== at.id)) go(c, now); else if(at && at.id !== 'home' && T > hopAt){ hopAt = T+(panther ? 12 : 9)+Math.random()*6; c = choose(true); if(c !== null && c !== at.id) go(c, now); } }
    var p, x, y, s, turn = 0, far = false;
    if(jump){ var e = now-jump.t0, b = spot(jump.to), a = jump.from === null ? { x:jump.a.x, y:jump.a.y-(scrollY-jump.scroll), s:jump.a.s } : spot(jump.from); if(!a || !b){ jump = null; return next(); }
      if(e < jump.wait){ p = blend(jump.pose, K0.crouch, ease(Math.min(1, e/(jump.wait*.7)))); x = a.x; y = a.y; s = a.s; }
      else if(e < jump.wait+jump.air){ var k = (e-jump.wait)/jump.air, q = k-.0, vy = (b.y-a.y)-jump.high*4*(1-2*k); x = mix(a.x, b.x, q); y = mix(a.y, b.y, q)-jump.high*4*k*(1-k); s = mix(a.s, b.s, ease(k)); p = track(k); turn = Math.max(-.6, Math.min(.6, Math.atan2(vy, Math.abs(b.x-a.x)+140)*.55))*Math.sin(Math.min(1, k*1.15)*Math.PI); }
      else { var l = (e-jump.wait-jump.air)/.62; x = b.x; y = b.y; s = b.s; if(l > .3 && b.face) face = b.face; p = l < .25 ? blend(K0.land, K0.crouch, ease(l/.25)) : blend(K0.crouch, K0.sit, ease(Math.min(1, (l-.25)/.75))); if(l >= 1){ at = { id:jump.to }; jump = null; p = K0.sit; } }
    } else { var o = at && spot(at.id); if(!o){ at = null; bed.style.display = 'none'; return next(); } x = o.x; y = o.y; s = o.s; p = K0.sit; if(y < -20 || y-130*s > innerHeight) far = true; }
    pose = p; bed.style.display = far ? 'none' : ''; if(!far){ var want = aim && !jump ? [Math.max(-1, Math.min(1, (aim[0]-x)/420))*face, Math.max(-1, Math.min(1, (aim[1]-y+95*s)/420))] : [.2,0]; look = [mix(look[0], want[0], 1-Math.exp(-dt*6)), mix(look[1], want[1], 1-Math.exp(-dt*6))];
      if(T > blinkAt+.26) blinkAt = T+2.4+Math.random()*4; show(x, y, s, p, turn, face, T > blinkAt ? Math.sin((T-blinkAt)/.26*Math.PI) : 0); }
    next(); }
  function next(){ if(jump) raf = requestAnimationFrame(frame); else timer = setTimeout(function(){ raf = requestAnimationFrame(frame); }, 125); }       // printed frames: it only runs smoothly in the air
  function show(x, y, s, p, turn, f, blink){
    var big = jump ? Math.max(s, spot(jump.to).s) : s; if(Math.abs(big-size) > .01){ size = big; var d = Math.min(devicePixelRatio || 1, 2); box = d; cv.width = Math.ceil(290*size*d); cv.height = Math.ceil(210*size*d); cv.style.width = 290*size+'px'; cv.style.height = 210*size+'px'; }
    if(T-boilAt > .16){ boilAt = T; boil++; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(cv.width/2, 165*size*box); g.scale(s*box*f, s*box); g.translate(0, -50); g.rotate(turn); g.translate(0, 50);
    draw(g, p, { look:look, blink:blink, tail:still ? 1 : T, boil:still ? 1 : boil, dark:!root.classList.contains('light'), tilt:0, panther:panther });
    cv.style.transform = 'translate('+(x+scrollX-145*size).toFixed(1)+'px,'+(y+scrollY-165*size).toFixed(1)+'px)'; }
  function wake(){ if(!raf && !timer){ prev = 0; raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', wake); addEventListener('hashchange', function(){ setTimeout(wake, 400); }); if(still) addEventListener('scroll', wake, { passive:true });
  addEventListener('load', function(){ setTimeout(wake, 2400); }); cats.push(me); }
  addEventListener('pointermove', function(e){ if(e.pointerType === 'mouse') aim = [e.clientX, e.clientY]; }, { passive:true });
  document.addEventListener('pointerover', function(e){ if(e.pointerType !== 'mouse') return; var c = e.target.closest && e.target.closest('.work-grid .card'), i = c ? cards.indexOf(c) : -1; over = i < 0 ? null : i; });
  cat(false); cat(true);
})();
