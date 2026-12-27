// V4 solid: one eye for the whole page. It rests above the middle of the screen, so you look down onto the tops of things, leans towards the pointer and travels as you scroll;
// every block works out from it which sides you can see. Fronts never tilt, so the type stays sharp.
(function(){
  var root = document.documentElement; if(!root.classList.contains('ed')) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, EYE = 1100, NS = 'http://www.w3.org/2000/svg', blocks = [], keys = [], eye = null, UP = -.22, aim = { x:innerWidth / 2, y:innerHeight * UP }, raf = 0, last = 0;
  // each block is one drawing behind its front: the darker sides, then the lit top
  function shape(el){ var g = document.createElementNS(NS, 'svg'); g.setAttribute('class', 'lay'); g.setAttribute('aria-hidden', 'true'); ['side', 'cut b', 'top', 'cut a'].forEach(function(c){ var p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); if(c[0] === 'c') p.setAttribute('fill', 'url(#carve-' + c.slice(-1) + ')'); g.appendChild(p); }); el.insertBefore(g, el.firstChild); el.classList.add('solid'); return g.children; }
  // points round a rounded box, from angle a to b in quarter turns
  function arc(w, h, r, a, b){ var o = [], n = 6; for(var i = a * n; i <= b * n; i++){ var t = i / n * Math.PI / 2, q = Math.floor(i / n) % 4; [i % n ? q : null, i % n ? null : (q + 3) % 4, i % n ? null : q].forEach(function(k){ if(k === null) return; if(i === a * n && b - a < 4 && i % n === 0 && k !== q) return; o.push([(k === 0 || k === 3 ? w - r : r) + Math.cos(t) * r, (k < 2 ? h - r : r) + Math.sin(t) * r]); }); } return o; }
  // a pixel and a half inside the front, so no colour leaks round its edge
  function box(w, h, a, b){ return arc(w - 3, h - 3, 15, a, b).map(function(p){ return [p[0] + 1.5, p[1] + 1.5]; }); }
  function hull(p){ p.sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; }); function half(q){ var o = []; q.forEach(function(c){ while(o.length > 1){ var a = o[o.length - 2], b = o[o.length - 1]; if((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break; o.pop(); } o.push(c); }); o.pop(); return o; } return half(p).concat(half(p.slice().reverse())); }
  // printed by hand: edges wander a little, always inwards so no colour leaks past the front, and the coloured faces show the lines a chisel leaves
  function hash(n){ n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); }
  function wob(x, s){ var i = Math.floor(x), f = x - i; f = f * f * (3 - 2 * f); return hash(i + s * 31) * (1 - f) + hash(i + 1 + s * 31) * f; }
  function rough(p, s, amt){ var cx = 0, cy = 0, o = [], run = 0; p.forEach(function(q){ cx += q[0] / p.length; cy += q[1] / p.length; });
    p.forEach(function(a, i){ var b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 9));
      for(var j = 0; j < n; j++){ var x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n, d = Math.hypot(cx - x, cy - y) || 1, m = (wob((run + L * j / n) / 34, s) * .7 + wob((run + L * j / n) / 9, s + 5) * .3) * amt; o.push([x + (cx - x) / d * m, y + (cy - y) / d * m]); } run += L; }); return o; }
  function str(p){ return 'M' + p.map(function(q){ return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; }
  // the front of a card, cut along the same kind of edge: the picture gets the top of the outline, the caption the bottom
  function front(b, w, h){ var th = b.el.querySelector(':scope > .thumb'), cap = b.el.querySelector(':scope > .card-cap'); if(!th || !cap) return; var o = rough(arc(w, h, 17, 0, 4), b.seed, 4.5), y = cap.offsetTop;
    th.style.clipPath = 'path("' + str(o) + '")'; cap.style.clipPath = 'path("' + str(o.map(function(p){ return [p[0], p[1] - y]; })) + '")'; }
  function carve(){ var g = document.createElementNS(NS, 'svg'), s = '', n; g.setAttribute('width', 0); g.setAttribute('height', 0); g.setAttribute('aria-hidden', 'true'); g.style.position = 'absolute';
    // long tapering cuts that lean and bend together, like the lines in the petals
    for(n = 0; n < 40; n++){ var x = 4 + (n % 20) * 12.6 + hash(n) * 5, y = (n < 20 ? -10 : 102) + hash(n + 40) * 34, l = 74 + hash(n + 80) * 44, t = 1.1 + hash(n + 9) * 1.9, k = Math.sin(x / 41) * 9 + (hash(n + 3) - .5) * 5; s += 'M' + x + ' ' + y + 'C' + (x + k + t) + ' ' + (y + l * .3) + ' ' + (x + k + t) + ' ' + (y + l * .7) + ' ' + (x + k * .4) + ' ' + (y + l) + 'C' + (x + k - t * .4) + ' ' + (y + l * .7) + ' ' + (x + k - t * .4) + ' ' + (y + l * .3) + ' ' + x + ' ' + y + 'z'; }
    for(n = 0; n < 60; n++){ var a = hash(n + 200) * 250, c = hash(n + 300) * 210, d = .5 + hash(n + 400) * 1.3; s += 'M' + a + ' ' + c + 'l' + d + ' ' + -d * .6 + 'l' + d * .7 + ' ' + d + 'l' + -d + ' ' + d * .5 + 'z'; }
    g.innerHTML = '<defs>' + ['a', 'b'].map(function(id){ return '<pattern id="carve-' + id + '" width="256" height="224" patternUnits="userSpaceOnUse"' + (id === 'b' ? ' patternTransform="rotate(90)"' : '') + '><path d="' + s + '" style="fill:var(--bg)"/></pattern>'; }).join('') + '</defs>'; document.body.appendChild(g); }
  function path(front, ex, ey, k, s){ return str(rough(hull(front.concat(front.map(function(p){ return [ex + (p[0] - ex) * k, ey + (p[1] - ey) * k]; }))), s, 2.6)); }
  function depth(name){ return parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0; }
  function add(el, z){ var b = { el:el, z:z, p:shape(el), key:'', t:0, over:0, down:0, seed:blocks.length + 1 }; blocks.push(b);
    el.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ b.over = 1; wake(); clearInterval(b.boil); if(!still) b.boil = setInterval(function(){ if(!el.isConnected) return clearInterval(b.boil); b.seed = b.seed % 90 + 7; b.w0 = 0; b.key = ''; wake(); }, 150); } }); el.addEventListener('pointerleave', function(){ clearInterval(b.boil); b.over = b.down = 0; wake(); });
    el.addEventListener('pointerdown', function(){ b.down = 1; wake(); }); addEventListener('pointerup', function(){ if(b.down){ b.down = 0; wake(); } }); el.addEventListener('focus', function(){ if(el.matches(':focus-visible')){ b.over = 1; wake(); } }); el.addEventListener('blur', function(){ b.over = 0; wake(); }); return b; }
  function scan(){
    var phone = innerWidth < 900;
    document.querySelectorAll('.work-grid .card:not(.solid)').forEach(function(c){ add(c, '--z-slab'); var a = c.style.getPropertyValue('--card-accent'); if(a) c.style.setProperty('--side', a); });
    var hero = document.querySelector('#case-view.active .case-hero');
    if(hero && !hero.previousElementSibling?.classList.contains('bed')){ var bed = document.createElement('div'); bed.className = 'bed'; hero.before(bed); if(getComputedStyle(hero.parentNode).position === 'static') hero.parentNode.style.position = 'relative'; var b = add(bed, '--z-hero'); b.hero = hero; var p = location.hash.replace('#work/', ''), c = document.querySelector('.card[data-slug="' + p + '"]'); if(c) bed.style.setProperty('--side', c.style.getPropertyValue('--card-accent') || ''); }
    // the Claude prototype paints the page's own beige, which would leave its block without a front
    var fr = hero && hero.querySelector('iframe'); if(fr && !fr.dataset.front){ fr.dataset.front = 1; var white = function(){ try{ var d = fr.contentDocument; if(d.body && getComputedStyle(d.body).backgroundColor === 'rgb(244, 241, 234)') d.documentElement.style.background = d.body.style.background = '#fff'; }catch(e){} }; fr.addEventListener('load', white); white(); }
    keys = Array.from(document.querySelectorAll('.side-nav,.ed-bar,.step-in,#case-view .link-card,.footer-mail')); keys.forEach(function(k){ k.classList.add('key'); });
    blocks = blocks.filter(function(b){ return b.el.isConnected; }); blocks.forEach(function(b){ b.d = depth(b.z) * (phone ? .8 : 1); b.key = ''; }); wake();
  }
  // looking almost straight at a side shows a hair of it, which reads as an outline: a side only opens once you are clearly past the edge
  function side(x, w){ var g = 34; return x < g ? Math.min(g, x + 110) : x > w - g ? Math.max(w - g, x - 110) : x; }
  function wake(){ if(!raf) raf = requestAnimationFrame(frame); }
  function frame(now){ raf = 0; var dt = last ? Math.max(0, Math.min(.05, (now - last) / 1000)) : .016, moving = false; last = now;
    if(!eye) eye = { x:aim.x, y:aim.y }; var k = 1 - Math.exp(-dt * 5.5); eye.x += (aim.x - eye.x) * k; eye.y += (aim.y - eye.y) * k; if(Math.abs(aim.x - eye.x) + Math.abs(aim.y - eye.y) > .4) moving = true;
    // read everything, then write everything
    var H = innerHeight, set = [];
    blocks.forEach(function(b){ if(b.hero){ var h = b.hero; if(b.w !== h.offsetWidth || b.h !== h.offsetHeight || b.top !== h.offsetTop){ b.w = h.offsetWidth; b.h = h.offsetHeight; b.top = h.offsetTop; b.el.style.cssText += ';left:' + h.offsetLeft + 'px;top:' + b.top + 'px;width:' + b.w + 'px;height:' + b.h + 'px'; } }
      var r = b.el.getBoundingClientRect(), on = r.bottom > -80 && r.top < H + 80 && r.width; if(!on){ if(!still && b.t && r.top > H) b.t = 0; return; }
      var goal = r.top < H * .86 ? b.d * (b.down ? .3 : b.over ? 1.4 : 1) : 0; if(still) b.t = b.d; else { b.t += (goal - b.t) * (1 - Math.exp(-dt * (b.down ? 14 : 5))); if(Math.abs(goal - b.t) > .3) moving = true; else b.t = goal; }
      set.push([b, still ? r.width * .5 : side(eye.x - r.left, r.width), still ? -420 : Math.min(eye.y - r.top, -60), b.el.offsetWidth, b.el.offsetHeight]); });
    var ks = keys.map(function(q){ var r = q.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < H ? [q, Math.max(-1, Math.min(1, (eye.x - r.left - r.width / 2) / (innerWidth * .6))), Math.max(-1, Math.min(1, (eye.y - r.top - r.height / 2) / (H * .3)))] : null; });
    set.forEach(function(q){ var b = q[0], w = q[3], h = q[4], key = [q[1] | 0, q[2] | 0, b.t.toFixed(1), w, h].join(); if(key === b.key) return; b.key = key;
      if(b.w0 !== w || b.h0 !== h){ b.w0 = w; b.h0 = h; b.all = box(w, h, 0, 4); front(b, w, h); b.lids = [2, 2.5].map(function(a){ return [box(w, h, a, 4), box(w, h, a, 3.5)]; }); }
      var k = EYE / (EYE + b.t), s = path(b.all, q[1], q[2], k, b.seed), t = path(b.lids[q[1] < 0 ? 1 : 0][q[1] > w ? 1 : 0], q[1], q[2], k, b.seed + 2); b.p[0].setAttribute('d', s); b.p[1].setAttribute('d', s); b.p[2].setAttribute('d', t); b.p[3].setAttribute('d', t); });
    ks.forEach(function(s){ if(!s) return; s[0].style.setProperty('--kx', still ? 0 : s[1].toFixed(3)); s[0].style.setProperty('--ky', still ? -1 : s[2].toFixed(3)); });
    if(moving && !still) wake(); else last = 0; }
  addEventListener('pointermove', function(e){ if(e.pointerType !== 'mouse' || still) return; aim.x = innerWidth / 2 + (e.clientX - innerWidth / 2) * 1.15; aim.y = innerHeight * (UP + (e.clientY / innerHeight - .5) * .3); wake(); }, { passive:true });
  addEventListener('scroll', wake, { passive:true }); addEventListener('resize', function(){ aim = { x:innerWidth / 2, y:innerHeight * UP }; scan(); });
  addEventListener('hashchange', function(){ setTimeout(scan, 60); setTimeout(scan, 600); }); addEventListener('load', scan); carve(); new ResizeObserver(wake).observe(document.body); scan();
})();
