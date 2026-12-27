/* Press the lotus and it comes forward, the page fades, and you can leave a wish for the new year on a slip of paper.
   Pick a color and the lotus takes it. Your wish joins the lotus as a small one of that color.
   "Just me" keeps the wish in this browser. "Everyone" also sends it to David, who reads it before it shows to anyone else;
   that choice only appears when the site has somewhere to keep wishes (api/wishes.js). */
(function(){
  var L = window.lotus, side = document.querySelector('.lotus-side'); if(!L || !side) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = 'lotus-wishes', MAX = 7, now = new Date(), YEAR = now.getMonth() > 5 ? now.getFullYear()+1 : now.getFullYear();
  // where the slips hang round the flower, as parts of the screen from its middle: wide screens, then phones
  var WIDE = [[-.32,-.02],[.35,-.12],[-.39,.15],[.39,.09],[-.27,-.33],[.29,-.32],[-.39,-.18]], SLIM = [[-.25,-.25],[.25,-.23],[-.27,-.12],[.25,-.09],[-.25,.0],[.25,.03],[0,.12]];
  var COLORS = [['pearl','Pearl','#b3a9e0'],['rose','Rose','#e8798f'],['amber','Amber','#eb9a3c'],['leaf','Leaf','#5aa87a'],['sky','Sky','#5b93e6'],['violet','Violet','#8b62cf']], color = 'pearl';
  function shade(c){ return (COLORS.filter(function(q){ return q[0] === c; })[0] || COLORS[0])[2]; }
  function paint(){ L.paint(color === 'pearl' ? 'pearl' : shade(color)); }
  function read(){ try{ var a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(function(q){ return q && typeof q.t === 'string'; }).slice(0, MAX) : []; }catch(e){ return []; } }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(list)); return true; }catch(e){ return false; } }
  var list = read(), open = false, others = [], asked = false, from = null, quiet = [], timer = 0;

  var cue = document.createElement('button'); cue.type = 'button'; cue.className = 'wish-cue'; cue.textContent = 'Make a wish'; side.insertBefore(cue, side.firstChild);
  var veil = document.createElement('div'); veil.className = 'wish-veil'; veil.hidden = true;
  var room = document.createElement('div'); room.className = 'wish'; room.hidden = true; room.setAttribute('role', 'dialog'); room.setAttribute('aria-modal', 'true'); room.setAttribute('aria-labelledby', 'wishTitle');
  room.innerHTML = '<h2 id="wishTitle"></h2><div class="wish-slips"></div><form><fieldset class="wish-colors"><legend class="wish-hide">Lotus color</legend>'+COLORS.map(function(q, i){ return '<label title="'+q[1]+'"><input type="radio" name="color" value="'+q[0]+'"'+(i ? '' : ' checked')+'><i style="--c:'+q[2]+'"></i><span class="wish-hide">'+q[1]+'</span></label>'; }).join('')+'</fieldset><fieldset class="wish-who" hidden><legend class="wish-hide">Who can see it</legend><label><input type="radio" name="who" value="me" checked><span>Just me</span></label><label><input type="radio" name="who" value="all"><span>Everyone</span></label></fieldset><div class="wish-line"><label class="wish-field"><span class="wish-hide">Your wish</span><input type="text" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="I hope…"></label><button type="submit">Add it to the lotus</button></div></form><p class="wish-note" role="status"></p><button type="button" class="wish-back">Back to the work</button>';
  document.body.appendChild(veil); document.body.appendChild(room);
  var title = room.querySelector('h2'), slips = room.querySelector('.wish-slips'), form = room.querySelector('form'), input = room.querySelector('input[type=text]'), who = room.querySelector('.wish-who'), note = room.querySelector('.wish-note'), send = form.querySelector('button');
  function open2all(){ return !who.hidden && form.elements.who.value === 'all'; }
  title.textContent = 'Make a wish for '+YEAR;

  // the small lotus each wish arrives as
  var BLOOM = '<svg class="wish-bloom" viewBox="0 0 60 36" aria-hidden="true">'+[[-64,.8],[64,.8],[-40,.92],[40,.92],[-19,1],[19,1],[0,1.04]].map(function(q){ return '<path transform="translate(30 34) rotate('+q[0]+') scale('+q[1]+')" d="M0 0C-8 -8 -8.5 -20 -.4 -31C8 -21 8.3 -9 0 0Z"/>'; }).join('')+'</svg>';
  function say(t){ note.textContent = t || (list.length >= MAX ? 'The lotus is full. Take one down to add another.' : open2all() ? 'Anyone who visits will be able to read it, once David has.' : 'Only you will see it. It stays in this browser.'); var full = list.length >= MAX; input.disabled = send.disabled = full; }
  function hang(q, fresh, theirs){
    if(!theirs && slips.children.length >= MAX){ var last = slips.querySelector('.theirs'); if(last) last.remove(); }   // your own wishes come first
    var spots = innerWidth < 700 ? SLIM : WIDE, used = [].map.call(slips.children, function(c){ return +c.dataset.at; }), n = 0; while(used.indexOf(n) > -1) n++; n %= MAX;
    var s = document.createElement('div'), p = document.createElement('p'), x = document.createElement('button'); s.className = 'wish-slip'+(theirs ? ' theirs' : ''); s.dataset.at = n; p.textContent = q.t; x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Take down: '+q.t);
    s.style.setProperty('--x', spots[n][0]*100+'vw'); s.style.setProperty('--y', spots[n][1]*100+'vh'); s.style.setProperty('--r', [-4,3,2,-3,4,-2,1.5][n]+'deg'); s.style.setProperty('--d', -n*1.3+'s'); s.style.setProperty('--ink', shade(q.c)); s.insertAdjacentHTML('beforeend', BLOOM);
    x.addEventListener('click', function(){ var i = list.indexOf(q); if(i > -1) list.splice(i, 1); save(); dispatchEvent(new Event('lotus-wish')); s.classList.add('gone'); setTimeout(function(){ s.remove(); }, still ? 0 : 500); say(); if(!input.disabled) input.focus(); });
    s.appendChild(p); if(!theirs) s.appendChild(x); if(fresh && !still) s.classList.add('fresh'); slips.appendChild(s); s.offsetWidth; requestAnimationFrame(function(){ s.classList.remove('fresh'); }); }

  // wishes other people chose to share take the places you haven't used
  function fill(){ others.slice(0, Math.max(0, MAX-slips.children.length)).forEach(function(q){ hang(q, false, true); }); }
  function ask(){ if(asked) return; asked = true; fetch('/api/wishes').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ who.hidden = false; var mine = list.map(function(q){ return q.t; });
    others = (d.wishes || []).filter(function(q){ return q && typeof q.t === 'string' && mine.indexOf(q.t) < 0; }).sort(function(){ return Math.random()-.5; }); if(open) fill(); say(); }).catch(function(){}); }
  function show(){ if(open || document.querySelector('#case-view.active')) return; open = true; clearTimeout(timer); from = document.activeElement; list = read(); slips.textContent = ''; list.forEach(function(q){ hang(q); }); fill(); ask(); say(); paint();
    veil.hidden = room.hidden = false; veil.offsetWidth; document.documentElement.classList.add('wishing');
    quiet = [].filter.call(document.body.children, function(e){ return e !== room && !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName); }); quiet.forEach(function(e){ e.inert = true; });
    L.open(); setTimeout(function(){ if(open) (matchMedia('(hover:hover)').matches && !input.disabled ? input : room.querySelector('.wish-back')).focus({ preventScroll:true }); }, still ? 0 : 700); }
  function hide(){ if(!open) return; open = false; document.documentElement.classList.remove('wishing'); quiet.forEach(function(e){ e.inert = false; }); quiet = []; L.close(); L.paint(null); if(from && from.focus) from.focus({ preventScroll:true });
    timer = setTimeout(function(){ veil.hidden = room.hidden = true; }, still ? 0 : 900); }

  form.addEventListener('submit', function(e){ e.preventDefault(); var t = input.value.replace(/\s+/g, ' ').trim(); if(!t){ input.focus(); return; } if(list.length >= MAX) return;
    var q = { t:t, at:Date.now(), c:color }, all = open2all(); list.push(q); var kept = save(); input.value = ''; hang(q, true); if(window.magpie) magpie.carry(slips.lastElementChild, innerWidth < 700 ? 24 : 32); dispatchEvent(new Event('lotus-wish')); L.bloom(true); setTimeout(function(){ L.bloom(false); }, 4200);
    say(); if(all){ note.textContent = 'Adding it…'; fetch('/api/wishes', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ t:t, c:q.c, consent:true }) }).then(function(r){ if(!r.ok) throw 0; note.textContent = 'Your wish is on the lotus. Everyone will see it once David has read it.'; }).catch(function(){ note.textContent = 'Your wish is on the lotus, but it couldn’t be shared just now. Only you can see it.'; }); return; }
    if(!kept) note.textContent = 'Your wish is on the lotus, but this browser won’t remember it after you leave.'; else note.textContent = 'Your wish is on the lotus. Only you can see it.'; });
  form.addEventListener('change', function(e){ if(e.target.name === 'color'){ color = e.target.value; paint(); } if(e.target.name === 'who') say(); });
  cue.addEventListener('click', show); room.querySelector('.wish-back').addEventListener('click', hide);
  document.addEventListener('keydown', function(e){ if(open && e.key === 'Escape'){ e.stopPropagation(); hide(); } }, true);
  addEventListener('hashchange', hide);
  // the page behind stays where it was
  ['wheel','touchmove'].forEach(function(n){ room.addEventListener(n, function(e){ e.preventDefault(); }, { passive:false }); });
  if(window.visualViewport) visualViewport.addEventListener('resize', function(){ room.style.setProperty('--kb', Math.max(0, innerHeight-visualViewport.height)+'px'); });

  // the flower itself can be pressed, wherever nothing else is on top of it
  function free(e){ return !open && !(e.target.closest && e.target.closest('a,button,input,textarea,select,iframe,video,.card,header,[role=dialog],[role=button]')) && L.at(e.clientX, e.clientY); }
  document.addEventListener('click', function(e){ if(e.defaultPrevented || String(getSelection()) || !free(e)) return; show(); });
  var on = false; document.addEventListener('pointermove', function(e){ if(e.pointerType !== 'mouse') return; var v = scrollY < 1300 && free(e); if(v !== on){ on = v; document.documentElement.classList.toggle('on-lotus', v); } }, { passive:true });
})();
