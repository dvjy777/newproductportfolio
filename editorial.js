// EDITORIAL LOOK: loaded only when the editorial look is on
(function(){
  var name = document.querySelector('.brand .name'); if(name){ name.textContent = 'David Jinho Yang'; new MutationObserver(function(){ if(name.textContent === 'DAVID JINHO YANG') name.textContent = 'David Jinho Yang'; }).observe(name, { childList:true, characterData:true, subtree:true }); }
  // who I am right now: one grouped list between the work and the house
  var work = document.getElementById('work');
  if(work){ var f = document.createElement('section'); f.className = 'section ed-now'; f.setAttribute('aria-label', 'Right now');
    f.innerHTML = '<div class="section-head"><h2 class="serif">Right now</h2></div><dl>' + [['Looking for','Full-time product design roles after I graduate in May 2027'],['Based in','New York'],['Studying','M.S. Candidate, NYU IDM'],['Leading','Design at Chance AI x AStudio'],['Using','Figma, Claude Code, Python, HTML, CSS, Blender, Maya']].map(function(r){ return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>';
    work.after(f); }
  // in a case study the facts come before the big image, and the section list waits until you are past it
  var cv = document.getElementById('case-view'), root = document.documentElement;
  function order(){ var h = cv.querySelector(':scope > .case-hero'), i = cv.querySelector(':scope > .case-intro'); if(h && i && (h.compareDocumentPosition(i) & 4)) cv.insertBefore(i, h); past(); }
  function past(){ var h = cv.querySelector(':scope > .case-hero'); root.classList.toggle('ed-past', !!h && h.getBoundingClientRect().bottom < 110); }
  new MutationObserver(order).observe(cv, { childList:true }); addEventListener('scroll', past, { passive:true }); order();
})();

// the menu plate: the edge facing the way it travels leaves first and the other catches up, so it stretches, then settles.
// The springs are worked out up front and played as transforms, which stay smooth while the 3D house is drawing.
// It runs on the top menu and on the phone bar. `moved` hears where the plate is headed; `signal` takes it all down again.
function edPlate(nav, links, moved, signal){
  if(!nav || !links.length || !nav.animate || !('ResizeObserver' in window)) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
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
    var s = now(); stop(); goal = { L:L, R:R }; rest(L, R); if(moved) moved(link, jump);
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
  addEventListener('scroll', function(){ if(held){ clearTimeout(holdT); holdT = setTimeout(release, 160); } }, { passive:true, signal:signal });
  ['wheel','touchmove'].forEach(function(e){ addEventListener(e, release, { passive:true, signal:signal }); });
  var mo = new MutationObserver(follow); links.forEach(function(l){ mo.observe(l, { attributes:true, attributeFilter:['class'] }); });
  var ro = new ResizeObserver(function(){ W = nav.clientWidth; if(W) go(held || current(), true); }); ro.observe(nav);
  if(signal) signal.addEventListener('abort', function(){ mo.disconnect(); ro.disconnect(); clearTimeout(holdT); stop(); });
  W = nav.clientWidth; go(current(), true); nav.classList.add('sliding');
}
(function(){ var nav = document.getElementById('sideNav'); if(nav) edPlate(nav, [].slice.call(nav.querySelectorAll('a[data-sec]'))); })();

// phones: one bar at the bottom that follows you. At home it holds the sections of the page, inside a case study the
// sections of that project with a way back. It swipes sideways and keeps the section you are in, in view.
(function(){
  var phone = matchMedia('(max-width:1023px)'), still = matchMedia('(prefers-reduced-motion: reduce)'), cv = document.getElementById('case-view'); if(!cv || !('AbortController' in window)) return;
  var bar = document.createElement('nav'); bar.className = 'ed-bar'; bar.setAttribute('aria-label', 'Sections');
  bar.innerHTML = '<button type="button" class="eb-back" aria-label="Back to all work">\u2190</button><div class="eb-view"><div class="eb-rail"></div></div>';
  document.body.appendChild(bar);
  var back = bar.firstChild, view = bar.lastChild, rail = view.firstChild, items = [], life = null, shape = '', touched = 0, tick = false, trip = null, pin = null, later;
  function inCase(){ return cv.classList.contains('active'); }
  function list(){
    if(inCase()) return [].map.call(cv.querySelectorAll('.case-nav-list a'), function(a){ return { label:a.textContent.trim(), el:document.getElementById('sec-' + a.dataset.i) }; });
    return [['Work','#work'],['Now','.ed-now'],['House','.ed-home'],['Experience','#experience'],['About','#about'],['Fun','#fun']].map(function(x){ return { label:x[0], el:document.querySelector(x[1]) }; }).concat({ label:'Resume', href:'files/David-Yang-Resume.pdf' });
  }
  // the browser's own smooth scroll stalls on case studies. This one aims at where the section is now, not where it was
  // when you tapped, so images loading on the way don't throw it off. Touching the page stops it.
  function glide(el){
    var id = trip = {}, from = scrollY, t0 = 0, ms = Math.min(900, 420 + Math.abs(el.getBoundingClientRect().top) / 14);
    function to(){ return Math.max(0, Math.min(scrollY + el.getBoundingClientRect().top, document.documentElement.scrollHeight - innerHeight)); }
    if(still.matches){ scrollTo({ top:to(), behavior:'instant' }); if(pin) pin.y = scrollY; return; }
    requestAnimationFrame(function step(t){
      if(trip !== id) return; t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2;
      scrollTo({ top:from + (to() - from) * e, behavior:'instant' }); if(k < 1) requestAnimationFrame(step); else { trip = null; if(pin) pin.y = scrollY; }
    });
  }
  ['wheel','touchstart'].forEach(function(e){ addEventListener(e, function(){ if(trip){ trip = null; pin = null; } }, { passive:true }); });
  function edges(){ var max = view.scrollWidth - view.clientWidth; view.classList.toggle('more-l', view.scrollLeft > 4); view.classList.toggle('more-r', view.scrollLeft < max - 4); }
  function centre(a, jump){ if(Date.now() < touched) return; view.scrollTo({ left:a.offsetLeft - (view.clientWidth - a.offsetWidth) / 2, behavior:jump || still.matches ? 'auto' : 'smooth' }); }
  function build(){
    var next = phone.matches ? list().filter(function(x){ return x.el || x.href; }) : [], key = inCase() + next.map(function(x){ return x.label; }).join('|') + location.hash;
    if(key === shape && items.every(function(x){ return x.href || x.el.isConnected; })) return;
    shape = key; if(life) life.abort(); life = new AbortController(); items = next; rail.textContent = ''; rail.classList.remove('sliding'); touched = 0; pin = trip = null; view.scrollLeft = 0;
    back.hidden = !inCase(); bar.hidden = items.length < 2; if(bar.hidden) return;
    items.forEach(function(x){
      var a = x.a = document.createElement('a'); a.textContent = x.label; rail.appendChild(a);
      if(x.href){ a.href = x.href; a.target = '_blank'; a.rel = 'noopener'; return; }
      a.href = '#' + (x.el.id || ''); a.addEventListener('click', function(e){ e.preventDefault(); touched = 0; pin = { x:x, y:null }; spy(); glide(x.el); });
    });
    spy(); edPlate(rail, items.filter(function(x){ return x.el; }).map(function(x){ return x.a; }), centre, life.signal); edges();
  }
  function spy(){
    tick = false; var secs = items.filter(function(x){ return x.el; }), cur = secs[0], line = innerHeight * .35; if(!cur) return;
    secs.forEach(function(x){ if(x.el.getBoundingClientRect().top <= line) cur = x; });
    if(scrollY > 200 && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1];
    // a tapped section stays lit, even a short one, until you scroll on from it
    if(pin && pin.y !== null && Math.abs(scrollY - pin.y) > 60) pin = null;
    if(pin) cur = pin.x;
    secs.forEach(function(x){ var on = x === cur; if(x.a.classList.contains('on') !== on) x.a.classList.toggle('on', on); if(on) x.a.setAttribute('aria-current', 'location'); else x.a.removeAttribute('aria-current'); });
    var end = cv.querySelector('.case-end'); bar.classList.toggle('away', inCase() && !!end && end.classList.contains('on'));   // the back, top, next buttons take this spot at the end
  }
  function soon(){ clearTimeout(later); later = setTimeout(function(){ build(); spy(); }, 60); }
  back.addEventListener('click', function(){ location.hash = ''; });
  view.addEventListener('scroll', edges, { passive:true });
  // swiping the bar by hand wins over keeping the current section centred, for a moment
  ['touchstart','touchmove','wheel'].forEach(function(e){ view.addEventListener(e, function(ev){ touched = Date.now() + 2500; ev.stopPropagation(); }, { passive:true }); });
  addEventListener('scroll', function(){ if(!tick){ tick = true; requestAnimationFrame(spy); } }, { passive:true });
  addEventListener('hashchange', soon); addEventListener('resize', soon); phone.addEventListener('change', soon);
  new MutationObserver(soon).observe(cv, { childList:true, attributes:true, attributeFilter:['class'] });
  addEventListener('load', soon); soon();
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
