// EDITORIAL LOOK: loaded only when the editorial look is on
(function(){
  var name = document.querySelector('.brand .name'); if(name){ name.textContent = 'David Jinho Yang'; new MutationObserver(function(){ if(name.textContent === 'DAVID JINHO YANG') name.textContent = 'David Jinho Yang'; }).observe(name, { childList:true, characterData:true, subtree:true }); }
  // who I am right now: one grouped list between the work and the house
  var work = document.getElementById('work');
  if(work){ var f = document.createElement('section'); f.className = 'section ed-now'; f.setAttribute('aria-label', 'Right now');
    f.innerHTML = '<div class="section-head"><h2 class="serif">Right now</h2></div><dl>' + [['Based in','New York'],['Studying','M.S. Candidate, NYU IDM'],['Leading','Design at Chance AI x AStudio'],['Using','Figma, Claude Code, Python, HTML, CSS, Blender, Maya']].map(function(r){ return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';
    work.after(f); }
  // in a case study the facts come before the big image, and the section list waits until you are past it
  var cv = document.getElementById('case-view'), root = document.documentElement;
  function order(){ var h = cv.querySelector(':scope > .case-hero'), i = cv.querySelector(':scope > .case-intro'); if(h && i && (h.compareDocumentPosition(i) & 4)) cv.insertBefore(i, h); past(); }
  function past(){ var h = cv.querySelector(':scope > .case-hero'); root.classList.toggle('ed-past', !!h && h.getBoundingClientRect().bottom < 110); }
  new MutationObserver(order).observe(cv, { childList:true }); addEventListener('scroll', past, { passive:true }); order();
})();

// the menu plate: the edge facing the way it travels leaves first and the other catches up, so it stretches, then settles.
// The springs are worked out up front and played as transforms, which stay smooth while the 3D house is drawing.
(function(){
  var nav = document.getElementById('sideNav'); if(!nav || !nav.animate || !('ResizeObserver' in window)) return;
  var links = [].slice.call(nav.querySelectorAll('a[data-sec]')), still = matchMedia('(prefers-reduced-motion: reduce)');
  var a = document.createElement('span'); a.className = 'np-a'; a.setAttribute('aria-hidden', 'true');
  a.innerHTML = '<span class="np-b"><span class="np-c"></span></span>';
  var b = a.firstChild, c = b.firstChild;
  links.forEach(function(l){ var s = document.createElement('span'); s.textContent = l.textContent; c.appendChild(s); });
  nav.appendChild(a);
  var STEP = 1000/60, W = 0, goal = null, path = null, anims = [], held = null, holdT;
  function tf(L, R){ return ['translateX(' + L + 'px)', 'translateX(' + (R - W - L) + 'px)', 'translateX(' + (W - R) + 'px)']; }
  function rest(L, R){ tf(L, R).forEach(function(t, i){ [a,b,c][i].style.transform = t; }); }
  function stop(){ anims.forEach(function(x){ x.cancel(); }); anims = []; path = null; }
  function now(){   // where each edge is, and how fast it is going
    if(!path) return goal && { L:goal.L, R:goal.R, vL:0, vR:0 };
    var t = (anims[0].currentTime || 0) / STEP, i = Math.min(path.length - 1, Math.floor(t)), p = path[i], q = path[Math.min(path.length - 1, i + 1)], f = Math.min(1, t - i);
    return { L:p.L + (q.L - p.L) * f, R:p.R + (q.R - p.R) * f, vL:p.vL, vR:p.vR };
  }
  function go(link, jump){
    var L = link.offsetLeft, R = L + link.offsetWidth; if(!link.offsetWidth) return;
    if(!jump && goal && goal.L === L && goal.R === R) return;
    var s = now(); stop(); goal = { L:L, R:R }; rest(L, R);
    if(jump || !s || still.matches) return;
    var right = L + R > s.L + s.R, lead = { k:300, d:29 }, trail = { k:130, d:21 }, l = right ? trail : lead, r = right ? lead : trail;
    var x = { L:s.L, R:s.R, vL:s.vL, vR:s.vR }, dt = STEP / 4000; path = [x];
    for(var n = 0; n < 90; n++){
      x = { L:x.L, R:x.R, vL:x.vL, vR:x.vR };
      for(var m = 0; m < 4; m++){
        x.vL += (l.k * (L - x.L) - l.d * x.vL) * dt; x.L += x.vL * dt;
        x.vR += (r.k * (R - x.R) - r.d * x.vR) * dt; x.R += x.vR * dt;
      }
      x.L = Math.max(2, x.L); x.R = Math.min(W - 2, x.R); path.push(x);
      if(Math.abs(x.L - L) + Math.abs(x.R - R) + (Math.abs(x.vL) + Math.abs(x.vR)) / 60 < .12) break;
    }
    path.push({ L:L, R:R, vL:0, vR:0 });
    var fr = path.map(function(p){ return tf(p.L, p.R); });
    anims = [a,b,c].map(function(el, i){ return el.animate(fr.map(function(f){ return { transform:f[i] }; }), { duration:(path.length - 1) * STEP, easing:'linear' }); });
    var mine = anims[0]; mine.onfinish = function(){ if(anims[0] === mine) stop(); };
  }
  function current(){ return links.filter(function(l){ return l.classList.contains('on'); })[0] || links[0]; }
  function follow(){ if(!held) go(current()); }
  function release(){ clearTimeout(holdT); if(held){ held = null; follow(); } }
  // a click sends the plate straight there, instead of stopping at every section the page scrolls past
  links.forEach(function(l){ l.addEventListener('click', function(){ held = l; go(l); clearTimeout(holdT); holdT = setTimeout(release, 2500); }); });
  addEventListener('scroll', function(){ if(held){ clearTimeout(holdT); holdT = setTimeout(release, 160); } }, { passive:true });
  ['wheel','touchmove'].forEach(function(e){ addEventListener(e, release, { passive:true }); });
  var mo = new MutationObserver(follow); links.forEach(function(l){ mo.observe(l, { attributes:true, attributeFilter:['class'] }); });
  new ResizeObserver(function(){ W = nav.clientWidth; if(W) go(held || current(), true); }).observe(nav);
  W = nav.clientWidth; go(current(), true); nav.classList.add('sliding');
})();

// the welcome above the house: one line at a time, each word dropped into place like a brick. It plays once and rests on
// the last line; a click plays it again. The bulletin board is only offered once the photo wall can take pictures.
(function(){
  var row = document.querySelector('.hero-row'), bricks = document.getElementById('heroBricks'), step = document.getElementById('stepIn'); if(!row || !bricks) return;
  var LINES = ["Welcome to David\u2019s house", 'I believe that designing and building a product is like building a house', 'You want to build a house you want to live in, but you also want your friends over', 'Brick by brick', 'Blueprint in hand but constant iteration',
    'Taste never dies', 'I built this house to showcase my latest interests and projects', 'Feel free to look around'], BOARD = 'Feel free to look around and leave your pictures on the bulletin board';
  var box = document.createElement('div'); box.className = 'ed-welcome';
  box.innerHTML = '<p class="ed-full"></p><button type="button" aria-label="Play the welcome again"></button>';
  // the work comes right after the intro, so the house, its welcome and the music bar get their own section after it
  var full = box.firstChild, btn = box.lastChild, home = document.createElement('section'), bar = document.querySelector('.lb-wrap');
  home.className = 'section ed-home'; home.setAttribute('aria-label', 'My house'); (document.querySelector('.ed-now') || document.getElementById('work')).after(home);
  home.appendChild(box); home.appendChild(bricks); if(bar) home.appendChild(bar);
  if(step){   // phones: a picture of the house is the way in, with the button under it
    var pic = document.createElement('img'); pic.className = 'ed-house'; pic.src = 'images/house/house.webp'; pic.width = 900; pic.height = 708; pic.alt = ''; pic.loading = 'lazy';
    pic.addEventListener('click', function(){ step.click(); }); box.appendChild(pic); box.appendChild(step);
  }
  function write(){ full.textContent = LINES.join('. ') + '.'; } write();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) box.classList.add('still');
  var n = -1, seen = false, t = 0, due = 0;
  function show(i){
    n = i; btn.textContent = ''; btn.className = '';
    LINES[i].split(' ').forEach(function(w, k){ var s = document.createElement('span'); s.textContent = w; s.style.setProperty('--k', k); if(k) btn.appendChild(document.createTextNode(' ')); btn.appendChild(s); });
    wait(LINES[i].split(' ').length * 300 + 1500);
  }
  function wait(ms){ clearTimeout(t); due = ms; if(n < LINES.length - 1 && seen && !document.hidden) t = setTimeout(next, ms); }
  function next(){ btn.className = 'out'; clearTimeout(t); t = setTimeout(function(){ show(n + 1); }, 340); }
  fetch('/api/wall').then(function(r){ if(r.ok){ LINES[LINES.length - 1] = BOARD; write(); if(n === LINES.length - 1) show(n); } }).catch(function(){});
  btn.addEventListener('click', function(){ btn.className = 'out'; clearTimeout(t); t = setTimeout(function(){ show(n < LINES.length - 1 ? n + 1 : 0); }, 340); });
  function wake(){ if(n < 0){ if(seen) show(0); } else wait(due); }
  document.addEventListener('visibilitychange', wake);
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ seen = es[es.length - 1].isIntersecting; wake(); }, { threshold:.6 }).observe(btn); else { seen = true; wake(); }
})();
