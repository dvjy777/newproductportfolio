// V4 solid: one eye for the whole page. It rests above the middle of the screen, so you look down onto the tops of things, leans towards the pointer and travels as you scroll;
// every block works out from it which sides you can see. Fronts never tilt, so the type stays sharp.
(function(){
  var root = document.documentElement; if(!root.classList.contains('ed')) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, EYE = 1100, NS = 'http://www.w3.org/2000/svg', blocks = [], keys = [], eye = null, UP = -.22, aim = { x:innerWidth / 2, y:innerHeight * UP }, raf = 0, last = 0;
  // each block is one drawing behind its front: the darker sides, then the lit top
  function shape(el){ var g = document.createElementNS(NS, 'svg'); g.setAttribute('class', 'lay'); g.setAttribute('aria-hidden', 'true'); ['side', 'top'].forEach(function(c){ var p = document.createElementNS(NS, 'path'); p.setAttribute('class', c); g.appendChild(p); }); el.insertBefore(g, el.firstChild); el.classList.add('solid'); return g.children; }
  // points round a rounded box, from angle a to b in quarter turns
  function arc(w, h, r, a, b){ var o = [], n = 6; for(var i = a * n; i <= b * n; i++){ var t = i / n * Math.PI / 2, q = Math.floor(i / n) % 4; [i % n ? q : null, i % n ? null : (q + 3) % 4, i % n ? null : q].forEach(function(k){ if(k === null) return; if(i === a * n && b - a < 4 && i % n === 0 && k !== q) return; o.push([(k === 0 || k === 3 ? w - r : r) + Math.cos(t) * r, (k < 2 ? h - r : r) + Math.sin(t) * r]); }); } return o; }
  // a pixel and a half inside the front, so no colour leaks round its edge
  function box(w, h, a, b){ return arc(w - 3, h - 3, 15, a, b).map(function(p){ return [p[0] + 1.5, p[1] + 1.5]; }); }
  function hull(p){ p.sort(function(a, b){ return a[0] - b[0] || a[1] - b[1]; }); function half(q){ var o = []; q.forEach(function(c){ while(o.length > 1){ var a = o[o.length - 2], b = o[o.length - 1]; if((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break; o.pop(); } o.push(c); }); o.pop(); return o; } return half(p).concat(half(p.slice().reverse())); }
  function path(front, ex, ey, k){ return 'M' + hull(front.concat(front.map(function(p){ return [ex + (p[0] - ex) * k, ey + (p[1] - ey) * k]; }))).map(function(p){ return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z'; }
  function depth(name){ return parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0; }
  function add(el, z){ var b = { el:el, z:z, p:shape(el), key:'', t:0, over:0, down:0 }; blocks.push(b);
    el.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse'){ b.over = 1; wake(); } }); el.addEventListener('pointerleave', function(){ b.over = b.down = 0; wake(); });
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
      if(b.w0 !== w || b.h0 !== h){ b.w0 = w; b.h0 = h; b.all = box(w, h, 0, 4); b.lids = [2, 2.5].map(function(a){ return [box(w, h, a, 4), box(w, h, a, 3.5)]; }); }
      var k = EYE / (EYE + b.t); b.p[0].setAttribute('d', path(b.all, q[1], q[2], k)); b.p[1].setAttribute('d', path(b.lids[q[1] < 0 ? 1 : 0][q[1] > w ? 1 : 0], q[1], q[2], k)); });
    ks.forEach(function(s){ if(!s) return; s[0].style.setProperty('--kx', still ? 0 : s[1].toFixed(3)); s[0].style.setProperty('--ky', still ? -1 : s[2].toFixed(3)); });
    if(moving && !still) wake(); else last = 0; }
  addEventListener('pointermove', function(e){ if(e.pointerType !== 'mouse' || still) return; aim.x = innerWidth / 2 + (e.clientX - innerWidth / 2) * 1.15; aim.y = innerHeight * (UP + (e.clientY / innerHeight - .5) * .3); wake(); }, { passive:true });
  addEventListener('scroll', wake, { passive:true }); addEventListener('resize', function(){ aim = { x:innerWidth / 2, y:innerHeight * UP }; scan(); });
  addEventListener('hashchange', function(){ setTimeout(scan, 60); setTimeout(scan, 600); }); addEventListener('load', scan); new ResizeObserver(wake).observe(document.body); scan();
})();
