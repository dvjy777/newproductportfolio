// The mascot as someone to talk to. Tap it in the header and it opens; see mascot.css for how it looks and api/ask.js for live answers.
(function(){
  var NAME = 'Desmond';   // also in api/ask.js
  // he's a baby, and he really does get older: his age, size and eyes all follow from this date (also in api/ask.js)
  var BORN = new Date(2026, 11, 23), DAYS = Math.max(0, Math.floor((Date.now() - BORN) / 864e5));
  function n(x, unit){ return x + ' ' + unit + (x === 1 ? '' : 's') + ' old'; }
  var AGE = DAYS < 1 ? 'a few hours old' : DAYS < 14 ? n(DAYS, 'day') : DAYS < 61 ? n(Math.floor(DAYS / 7), 'week') : DAYS < 730 ? n(Math.floor(DAYS / 30.44), 'month') : n(Math.floor(DAYS / 365.25), 'year');
  var RIDES = false;                     // the stroller, put away for now: true brings it and the strolls back
  var GROWN = Math.min(1, DAYS / 180);   // 0 newborn, 1 full size at six months
  var P = {
    'claude':{ n:'Claude', full:'Side Quests', c:'#C15F3C', re:/side quests/i, a:'Side Quests is a concept for Claude. A side question usually buries your main thread, or starts a new chat that forgets everything.\n\nSo David designed a way to highlight a phrase, ask about it in a mini chat, and keep only what’s useful. Long chats fold into one card per question.' },
    'chance-ai':{ n:'Chance AI', full:'Chance AI', c:'#1d5fff', re:/chance ai/i, a:'Chance AI is a visual AI agent. It’s good at reading images, but skills were hard to find or make.\n\nWith the AStudio team, David swapped the empty chat for a guided flow: pick a topic, choose a skill, check it, done. He also worked on the home screen and the community tab.' },
    'netflix':{ n:'Netflix', full:'Watch Together', c:'#E50914', re:/watch together/i, a:'Watch Together is a concept that helps a group pick what to watch. Everyone swipes 10 titles on their phone, the TV shortlists three, and the group votes.\n\nDavid led the prototype on a team of three. His lesson from testing: the best fix was often taking something away.' },
    'apple-watch-consent':{ n:'Apple Watch', full:'Consent on the wrist', c:'#5E5CE6', re:/consent on the wrist/i, a:'What if a watch asked for your consent again and again, about one specific thing at a time, instead of a single checkbox?\n\nThat’s Consent on the wrist, a speculative concept David built in a week from media law research.' },
    'inyun':{ n:'INYUN', full:'INYUN', c:'#d23c68', re:/inyun/i, a:'INYUN matches strangers by having them sketch together, not by swiping through profiles.\n\nDavid made it solo: 16 versions in 8 weeks, tested by more than 10 people.' },
    'ekpyrosis':{ n:'Ekpyrosis', full:'Ekpyrosis', c:'#0b7f94', re:/ekpyrosis/i, a:'You name a feeling on your phone, and the room answers in light. Ekpyrosis is an installation with three zones, ending inside a tent.\n\nBetween 50 and 60 people took part. After testing, David added “in between” feelings so nobody was pushed toward a negative one.' },
    'animi':{ n:'ANIMI', full:'ANIMI', c:'#00838f', re:/\banimi\b/i, a:'ANIMI is a breathing break in your browser. A glass lotus opens and closes with every breath.\n\nDavid built it solo in web AR so nobody needs a headset. It took five versions in six weeks, and more than 10 NYU researchers tried it.' }
  };
  var RANDOM = [
    'I’m ' + AGE + ' and I already have a favorite shape. It’s circles.',
    RIDES ? 'I can’t walk yet. No legs. But I do have a stroller, and it has four wheels. I can only ever see two of them.' : 'I can’t walk. No legs. I roll, though, and I’m getting pretty good at it.',
    'David walks the aisles of Trader Joe’s looking for new recipes. The aisles are the inspiration, apparently.',
    'He knows how to calm down a risograph machine. He helped students fix theirs at NYU’s Experimental Print Studio.',
    'I’m not the first mascot he’s been around. At his 2021 internship at IGOTIN, his team helped design theirs too.',
    'When he’s not designing, there’s a good chance he’s meditating in a New York park.',
    'You can pick me up. Close this, drag me out of the header and drop me on a project.'
  ];
  var OWN = RANDOM.slice(0, 2);   // about himself, so they stay here
  // the answers above and below are only a backup: the current ones come from desmond.md (through api/ask)
  var TOPICS = [
    { q:'Summarize case studies', a:'Ooh, I know these! Which one?', projects:true },
    { q:'Learn about his experience', a:'Most recently he was Design Lead in the AStudio mentorship at NYU, redesigning Chance AI with a team.\n\nBefore that: web and creative design at Point Off View, print projects at NYU’s Experimental Print Studio, and a product design internship at IGOTIN, back when it was called Bondit.', links:[['See the timeline','#experience'],['Open his resume','files/David-Yang-Resume.pdf']] },
    { q:'What is he working on now?', a:'His thesis, for his master’s in Integrated Design & Media at NYU. He’s been getting into affective computing: how emotion can shape interactive experiences and wearables.\n\nHe graduates in May 2027 and is looking for a full-time product design role after that.' },
    { q:'Tell me something random', random:true }
  ];

  var btn = document.getElementById('menuBtn'), dot = btn && btn.querySelector('.dot');
  if(!btn) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var el, scroll, inner, orb, form, input, send, log = [], open = false, busy = null, started = false, facts = [], spot = null, still, raf = 0, last = 0, mouse = null, timers = [], awake = 0, prams = [], wheels = [], cart = { x:0, y:0, vx:0, vy:0, spin:0 }, away = 0, held = '';
  var body = { x:0, y:0, s:1, vx:0, vy:0, vs:0 }, goal = { x:0, y:0, s:1 }, look = { x:0, y:0 }, lid = 1;

  function make(tag, cls, text){ var n = document.createElement(tag); if(cls) n.className = cls; if(text != null) n.textContent = text; return n; }
  function build(){
    el = make('div', 'mq'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ask ' + NAME + ' about David');
    el.innerHTML = '<button type="button" class="mq-x">Close</button><div class="mq-scroll"><div class="mq-in">' + (RIDES ? '<svg class="mq-pram back" viewBox="-40 -30 180 190" aria-hidden="true"><path class="p3" d="M-9 92 L-27 46 L-36 46"/><path class="p2" d="M50 90 L-15 90 A65 65 0 0 1 82 33.700 Z"/><path class="p1" d="M50 90 L-15 90 A65 65 0 0 1 4 44 Z"/><path class="p1" d="M50 90 L36 26.500 A65 65 0 0 1 82 33.700 Z"/></svg>' : '') + '<div class="mq-orb" aria-hidden="true"><i></i><i></i><b></b></div>' + (RIDES ? '<svg class="mq-pram front" viewBox="-40 -30 180 190" aria-hidden="true"><path class="p1" d="M-15 88 H115 C113 118 90 136 50 136 C10 136 -13 118 -15 88 Z"/><path class="p2" d="M-19 84 H119 A5 5 0 0 1 119 96 H-19 A5 5 0 0 1 -19 84 Z"/><g class="w" style="transform-origin:14px 142px"><circle cx="14" cy="142" r="16"/><path d="M14 131 V153 M3 142 H25"/></g><g class="w" style="transform-origin:86px 142px"><circle cx="86" cy="142" r="16"/><path d="M86 131 V153 M75 142 H97"/></g></svg>' : '') + '<div class="mq-log" role="log"></div></div></div>' +
      '<div class="mq-foot"><form class="mq-form"><textarea rows="1" maxlength="500" enterkeyhint="send" aria-label="Your question" placeholder="Ask me something"></textarea><button class="mq-send" aria-label="Send" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button></form></div>';
    size(); el.style.setProperty('--eyes', (21 - 6 * GROWN).toFixed(1) + '%'); el.style.setProperty('--apart', (88 + 30 * GROWN).toFixed(0) + '%'); el.style.setProperty('--eyeline', (55 - 9 * GROWN).toFixed(1) + '%');
    document.body.appendChild(el);
    scroll = el.querySelector('.mq-scroll'); inner = el.querySelector('.mq-log'); orb = el.querySelector('.mq-orb'); prams = [].slice.call(el.querySelectorAll('.mq-pram')); wheels = [].slice.call(el.querySelectorAll('.mq-pram .w')); form = el.querySelector('form'); input = el.querySelector('textarea'); send = el.querySelector('.mq-send');
    el.querySelector('.mq-x').addEventListener('click', close);
    form.addEventListener('submit', function(e){ e.preventDefault(); var q = input.value.trim(); if(!q || busy) return; input.value = ''; fit(); if(!own(q)) ask(q); });
    input.addEventListener('input', fit);
    input.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); form.requestSubmit(); } });
    el.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ e.stopPropagation(); close(); return; }
      if(e.key !== 'Tab') return;
      var f = [].filter.call(el.querySelectorAll('button:not(:disabled), a, textarea'), function(n){ return n.offsetParent; }), a = f[0], z = f[f.length - 1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
    });
    addEventListener('pointermove', function(e){ if(open) mouse = { x:e.clientX, y:e.clientY, t:performance.now() }; }, { passive:true });
    ['pointermove','pointerdown','keydown','wheel','touchmove'].forEach(function(t){ addEventListener(t, function(){ awake = performance.now(); }, { passive:true }); });
    addEventListener('resize', function(){ if(open) sit(); });
    fetch('api/ask').then(function(r){ return r.ok ? r.json() : null; }).then(function(d){
      if(!d) return;
      TOPICS.forEach(function(t){ if(d.answers[t.q]) t.a = d.answers[t.q]; });
      Object.keys(P).forEach(function(k){ if(d.answers[P[k].n]) P[k].a = d.answers[P[k].n]; });
      Object.keys(HEART).forEach(function(k){ if(d.answers[k]) HEART[k] = d.answers[k]; });
      if(d.random.length){ RANDOM = OWN.concat(d.random); facts = []; }
    }).catch(function(){});
    new ResizeObserver(function(){ if(open) sit(); }).observe(inner);
  }
  function fit(){ send.disabled = !input.value.trim() || !!busy; input.style.height = '48px'; input.style.height = Math.min(132, input.scrollHeight) + 'px'; }
  function later(f, ms){ timers.push(setTimeout(f, calm.matches ? Math.min(ms, 60) : ms)); }

  // ── the body: a spring, so it has some weight when it moves between bubbles
  function sit(){
    if(!spot) return;
    goal.x = away; goal.s = 1; goal.y = spot.offsetTop + 45 - orb.offsetWidth / 2;
    if(innerWidth <= 700) goal.y = spot.offsetTop + 31 - orb.offsetWidth / 2;
    if(calm.matches){ body.x = 0; body.y = cart.y = goal.y; body.s = 1; cart.x = 0; }
  }
  function offstage(){ return -(inner.parentNode.getBoundingClientRect().left + orb.offsetLeft + orb.offsetWidth * 1.6); }   // just past the left edge of the screen
  function fromHeader(){   // where the header's mascot is, in the conversation's own coordinates
    var h = dot.getBoundingClientRect(), o = orb.offsetWidth, home = inner.parentNode.getBoundingClientRect(), s = 26 / o;
    return { x:h.left + h.width / 2 - home.left - orb.offsetLeft - o / 2, y:h.top + h.height / 2 - home.top - o / 2, s:s };
  }
  function tick(now){
    if(!raf) return;
    var k = Math.min(2, (now - last) / 16.7 || 1); last = now;
    ['x','y','s'].forEach(function(a){ var v = 'v' + a; body[v] = (body[v] + (goal[a] - body[a]) * .055 * k) * Math.pow(.79, k); body[a] += body[v] * k; });
    var sp = Math.min(.16, Math.hypot(body.vx, body.vy) / 190), ang = Math.atan2(body.vy, body.vx);
    orb.style.transform = 'translate(' + body.x.toFixed(2) + 'px,' + body.y.toFixed(2) + 'px) scale(' + (body.s * (asleep && !calm.matches ? 1 + Math.sin(now / 900) * .022 : 1)).toFixed(4) + ') rotate(' + ang.toFixed(3) + 'rad) scale(' + (1 + sp).toFixed(3) + ',' + (1 - sp).toFixed(3) + ') rotate(' + (-ang).toFixed(3) + 'rad)';
    if(prams.length){   // the stroller has its own, heavier spring, so he bounces a little in the seat
      var tox = open ? away : offstage(), px = cart.x, py = cart.y;
      if(calm.matches){ cart.x = tox; if(open) cart.y = goal.y; }
      else { cart.vx = (cart.vx + (tox - cart.x) * .045 * k) * Math.pow(.78, k); cart.x += cart.vx * k; if(open){ cart.vy = (cart.vy + (goal.y - cart.y) * .06 * k) * Math.pow(.74, k); cart.y += cart.vy * k; } }
      cart.spin += ((cart.x - px) + Math.abs(cart.y - py) * .7) / (orb.offsetWidth * .16);
      var rock = asleep && !calm.matches ? Math.sin(now / 900) * 2.4 : Math.max(-7, Math.min(7, cart.vx * .5));
      prams.forEach(function(p){ p.style.transform = 'translate(' + cart.x.toFixed(2) + 'px,' + cart.y.toFixed(2) + 'px) rotate(' + rock.toFixed(2) + 'deg)'; });
      wheels.forEach(function(w){ w.style.transform = 'rotate(' + cart.spin.toFixed(3) + 'rad)'; });
    }
    // eyes: up and around while it thinks, down at the box while you type, at the cursor when it moves, otherwise at its own words
    var r = orb.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, tx = .55, ty = .05;
    function at(x, y){ var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, t = Math.min(1, d / 240); tx = dx / d * t; ty = dy / d * t; }
    if(busy && !busy.talking){ tx = Math.sin(now / 420) * .6; ty = -.7 + Math.cos(now / 420) * .12; }
    else if(document.activeElement === input && input.value){ var b = input.getBoundingClientRect(); at(b.left + Math.min(b.width, input.value.length * 9), b.top + 20); }
    else if(mouse && now - mouse.t < 2600) at(mouse.x, mouse.y);
    look.x += (tx - look.x) * .16 * k; look.y += (ty - look.y) * .16 * k;
    var nap = asleep || !busy && now - awake > 20000;   // left alone, he dozes off; anything wakes him
    var shut = nap || now % 4700 < 130 ? .12 : 1; lid += (shut - lid) * (nap ? .03 : .5) * k;
    var w = orb.offsetWidth;
    orb.style.setProperty('--ex', (look.x * w * (.1 + .05 * GROWN)).toFixed(2) + 'px'); orb.style.setProperty('--ey', (look.y * w * (.1 + .05 * GROWN)).toFixed(2) + 'px'); orb.style.setProperty('--lid', lid.toFixed(2));
    orb.style.setProperty('--lx', (36 + look.x * 22).toFixed(1) + '%'); orb.style.setProperty('--ly', (30 + look.y * 22).toFixed(1) + '%');
    raf = requestAnimationFrame(tick);
  }
  function tint(c){ if(c){ orb.style.setProperty('--orb', c); orb.style.setProperty('--eye', '#fff'); } else { orb.style.removeProperty('--orb'); orb.style.removeProperty('--eye'); } }

  // ── the conversation
  function pop(n, i){
    if(calm.matches || !n.animate) return;
    n.animate([{ opacity:0, transform:'translate(-14px,10px) scale(.9)' }, { opacity:1, transform:'none' }], { duration:520, delay:(i || 0) * 55, easing:'cubic-bezier(.22,1.25,.36,1)', fill:'backwards' });
  }
  function show(n){ requestAnimationFrame(function(){
    var top = n.offsetTop, h = scroll.clientHeight, end = scroll.scrollHeight - h;
    scroll.scrollTo({ top:Math.min(end, Math.max(0, top - 110)), behavior:calm.matches ? 'auto' : 'smooth' });
  }); }
  function say(text, cls){
    var old = inner.querySelector('.mq-say.now'); if(old) old.classList.remove('now');
    var row = make('div', 'mq-row'), b = make('div', 'mq-say now' + (cls ? ' ' + cls : ''), text);
    row.appendChild(b); inner.appendChild(row); spot = b; sit(); pop(b);
    return b;
  }
  function you(text){
    inner.querySelectorAll('.mq-asks').forEach(function(a){ a.classList.add('used'); });
    var n = make('div', 'mq-you', text); inner.appendChild(n); pop(n); show(n); return n;
  }
  function asks(list, row){
    var box = make('div', 'mq-asks' + (row ? ' row' : ''));
    list.forEach(function(a, i){
      var n = make(a.href ? 'a' : 'button', 'mq-ask' + (a.go ? ' go' : '') + (a.food ? ' food' : '')); if(a.label) n.setAttribute('aria-label', a.label);
      if(a.href){ n.href = a.href; if(/pdf$|^http/.test(a.href)){ n.target = '_blank'; n.rel = 'noopener'; } else n.addEventListener('click', function(){ close(true); }); }
      else { n.type = 'button'; n.addEventListener('click', function(){ if(!busy) a.f(); }); }
      if(a.c){ var d = make('i'); d.style.setProperty('--c', a.c); n.appendChild(d); n.addEventListener('pointerenter', function(){ tint(a.c); }); n.addEventListener('pointerleave', function(){ tint(still); }); }
      n.appendChild(document.createTextNode(a.t)); box.appendChild(n); pop(n, i + 1);
    });
    inner.appendChild(box); return box;
  }
  function topics(skip){ return TOPICS.filter(function(t){ return t !== skip; }).map(function(t){ return { t:t.q, f:function(){ pick(t); } }; }); }
  function projects(skip){ return Object.keys(P).filter(function(k){ return k !== skip; }).map(function(k){ return { t:P[k].n, c:P[k].c, f:function(){ project(k); } }; }); }
  function think(ms, then){ busy = {}; fit(); var b = say(''); if(asleep){ wake(); b.textContent = 'Huh? I’m up! I’m up.'; if(ms) ms += 500; } else b.innerHTML = '<span class="mq-dots" aria-label="Thinking"><b></b><b></b><b></b></span>'; if(ms) later(function(){ busy = null; fit(); then(b); }, ms); return b; }
  function reply(q, a, after, c){   // a written answer
    you(q); log.push({ role:'user', content:q }, { role:'assistant', content:a });
    think(620, function(b){ still = c; tint(c); b.textContent = a; pop(b); after(); show(b.parentNode.previousElementSibling || b); mood(); });
  }
  function pick(t){
    var a = t.a;
    if(t.random){ if(!facts.length) facts = RANDOM.slice().sort(function(){ return Math.random() - .5; }); a = facts.pop(); }
    reply(t.q, a, function(){
      if(t.projects) asks(projects(), true);
      else { if(t.links) asks(t.links.map(function(l){ return { t:l[0], href:l[1], go:true }; }), true); if(t.random) asks([{ t:'Another one', f:function(){ pick(t); } }].concat(topics(t).slice(0, 2)), true); else asks(topics(t), true); }
    });
  }
  function project(k){ var p = P[k]; reply(p.n, p.a, function(){ asks([{ t:'Open the case study', href:'#work/' + k, go:true }], true); asks(projects(k), true); }, p.c); }
  // what he can answer by heart when Claude can't be reached: short questions about things that are written down
  var HEART = { 'Hello':'Hi! I’m so happy you’re here. What do you want to know about David?', 'Tools':'Figma, Claude Code, Python, HTML and CSS, the Adobe Suite, Gemini, Flora, Maya and Blender. I only know how to use a spoon, and not very well.',
    'Contact':'His email, LinkedIn, GitHub and resume are all at the bottom of the page.', 'How he works':'He goes from nothing to a working prototype quickly, tests what he assumed, and keeps changing it with what people tell him.\n\nSometimes that means helping people decide faster. Other times it’s just enough friction to make them pause.',
    'For fun':'Travel, photography and cooking. He also meditates in New York’s parks.', 'Who is David?':'David is a product designer in New York who makes complex systems simple, across AI, health and entertainment.', 'Who are you?':'I’m Desmond! I’m a baby and I’m David’s AI agent. I know about his work, and I’m very good at circles.' };
  var KNOWS = [
    [/^(hi+|hello|hey+|yo|hiya|good (morning|afternoon|evening))\b[\s!.,a-z]{0,14}$/i, 'Hello'], [/\b(who|what) are you\b|your name|how old/i, 'Who are you?'],
    [/\b(tools?|software|figma|claude code|python|blender|adobe|can he code|does he code)\b/i, 'Tools'], [/\b(contact|e-?mail|reach (him|out|david)|linkedin|get in touch|github)\b/i, 'Contact'],
    [/\b(for fun|hobb(y|ies)|free time|outside (of )?work)\b/i, 'For fun'], [/\b(process|how does (he|david) (work|design)|approach|methods?)\b/i, 'How he works'],
    [/\b(experience|background|intern(ship)?s?|resume|cv|where has (he|david) worked|past jobs?)\b/i, 1], [/\b(working on|thesis|graduat\w*|availab\w*|hir(e|ing)|looking for|right now|currently|stud(y|ies|ying)|school|nyu|full.?time)\b/i, 2],
    [/\b(projects?|case stud(y|ies)|portfolio|his work|best work)\b/i, 0], [/\bwho(’|')?s? (is )?(david|he|jinho)\b|about (david|him)\b/i, 'Who is David?']
  ];
  function byHeart(q){
    if(q.length > 90) return null;
    if(!/claude code/i.test(q)) for(var k in P) if(P[k].re.test(q) || new RegExp('\\b' + P[k].n + '\\b', 'i').test(q)) return { a:P[k].a, k:k };
    for(var i = 0; i < KNOWS.length; i++) if(KNOWS[i][0].test(q)){ var t = KNOWS[i][1]; return typeof t === 'number' ? { a:TOPICS[t].a, t:TOPICS[t] } : { a:HEART[t] }; }
    return null;
  }
  // typed questions go to the server; the answer is written out as it arrives
  function ask(q){
    you(q); log.push({ role:'user', content:q });
    var b = think(), me = busy, text = '', ctl = me.ctl = new AbortController();
    function done(){ if(busy === me) busy = null; awake = performance.now(); fit(); }
    fetch('api/ask', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ messages:log.slice(-11) }), signal:ctl.signal }).then(function(r){
      if(!r.ok) throw { status:r.status };
      var rd = r.body.getReader(), dec = new TextDecoder();
      return (function next(){ return rd.read().then(function(x){
        if(x.done) return;
        text += dec.decode(x.value, { stream:true }); me.talking = true; b.textContent = text; 
        if(!me.c) for(var k in P) if(P[k].re.test(text)){ me.c = P[k].c; still = me.c; tint(me.c); break; }
        return next();
      }); })();
    }).then(function(){
      log.push({ role:'assistant', content:text }); done();
      var m = Object.keys(P).filter(function(k){ return P[k].re.test(text); }).slice(0, 3);
      if(m.length) asks(m.map(function(k){ return { t:'Open ' + P[k].full, href:'#work/' + k, c:P[k].c }; }), true);
      show(b.parentNode); mood();
    }).catch(function(e){
      if(ctl.signal.aborted){ log.pop(); return; }
      done(); log.pop();
      if(text){ b.textContent = text + '…\n\nSorry, I dozed off mid-sentence. Ask me again?'; return; }
      var h = byHeart(q);
      if(h){
        b.textContent = h.a; pop(b); log.push({ role:'user', content:q }, { role:'assistant', content:h.a });
        if(h.k){ still = P[h.k].c; tint(still); asks([{ t:'Open the case study', href:'#work/' + h.k, go:true }], true); }
        else if(h.t && h.t.projects) asks(projects(), true);
        else { if(h.t && h.t.links) asks(h.t.links.map(function(l){ return { t:l[0], href:l[1], go:true }; }), true); asks(topics(h.t).slice(0, 3), true); }
        show(b.parentNode); mood(); return;
      }
      b.textContent = e && e.status === 429 ? 'That’s a lot of questions for someone who’s ' + AGE + '. I need a few minutes’ nap. These I can do in my sleep:' : 'Hmm, I don’t know that one yet. I’m only ' + AGE + '! These I know by heart, though:';
      asks(topics(), true); show(b.parentNode);
    });
  }

  // ── looking after him. Now and then he wants a snack, his teddy or a nap; any food emoji in the chat feeds him.
  // It never gets in the way: questions always work, he waits until you've had time to read, and "Later" means he stops asking.
  // What he's eaten is remembered in this browser only, and each meal makes him a little bigger.
  var SNACKS = { '🍌':'a banana', '🍼':'some milk', '🍓':'a strawberry', '🥑':'an avocado', '🍪':'a cookie', '🍠':'a sweet potato', '🍙':'a rice ball', '🥞':'a pancake' };
  var EDIBLE = /[\u{1F32D}-\u{1F330}\u{1F33D}\u{1F336}\u{1F345}-\u{1F37F}\u{1F382}\u{1F950}-\u{1F96F}\u{1F99E}\u{1F9AA}\u{1F9C0}-\u{1F9CB}\u{1FAD0}-\u{1FADB}\u2615]/u;
  var GROWNUP = /[\u{1F376}-\u{1F37B}\u{1F37E}\u{1F942}\u{1F943}\u2615]/u, NOTFOOD = /[\u{1F374}\u{1F37D}\u{1F962}\u{1F944}]/u;
  var TOY = /[\u{1F9F8}\u{1F388}\u{1FA80}\u{1F9E9}\u26BD]/u, NIGHT = /^(good\s?night|night night|sleep (well|tight)|sweet dreams|go to sleep|nap time)\b[^?]{0,20}$/i, MOON = /^[\s\u{1F634}\u{1F319}\u{1F31B}\u{1F4A4}\u{1F6CC}\uFE0F]+$/u, ONLYEMOJI = /^[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200D\uFE0F\s]+$/u;
  var life = { meals:0 }, asleep = false, craving = null, full = 0, shy = false, turns = 0, due = 2, wants = RIDES ? ['snack', 'stroll', 'nap', 'teddy', 'nap'] : ['snack', 'nap', 'teddy', 'nap'], waiting = 0;
  try { life = Object.assign(life, JSON.parse(localStorage.getItem('desmond') || '{}')); } catch(e){}
  function remember(){ try { localStorage.setItem('desmond', JSON.stringify(life)); } catch(e){} }
  function any(list){ return list[Math.floor(Math.random() * list.length)]; }
  function size(){ el.style.setProperty('--grow', Math.min(1.12, .76 + .24 * GROWN + Math.min(.2, life.meals * .025)).toFixed(3)); }
  function hop(v){ if(!calm.matches) body.vs += v || .05; }
  function peek(n){ requestAnimationFrame(function(){ var under = n.getBoundingClientRect().bottom - scroll.getBoundingClientRect().bottom + 36; if(under > 0) scroll.scrollBy({ top:under, behavior:calm.matches ? 'auto' : 'smooth' }); }); }
  function mood(){   // called after every answer
    turns++; craving = null; clearTimeout(waiting);
    if(shy || turns < due) return;
    var at = turns;
    waiting = setTimeout(function again(){
      if(!open || asleep || at !== turns) return;
      if(busy || input.value.trim() || document.hidden){ waiting = setTimeout(again, 3000); return; }
      due = turns + 3; want(wants[0]); wants.push(wants.shift());
    }, 6000);
  }
  function later_(){ you('Later'); shy = true; log.push({ role:'user', content:'Later' }); say(any(['Okay. I can wait. I’m very patient, for a baby.', 'That’s okay! You go ahead.'])); peek(asks(topics().slice(0, 2), true)); }
  function want(what){
    if(what === 'stroll'){
      say(any(['Can we go for a stroll? Just a little one. I’ve got wheels.', 'I’ve been sitting very nicely. Could you push me around a bit?']));
      peek(asks([{ t:'Push the stroller', f:function(){ stroll('Push the stroller'); } }, { t:'Later', f:later_ }], true));
    } else if(what === 'snack'){
      craving = any(Object.keys(SNACKS));
      var plate = [craving].concat(Object.keys(SNACKS).filter(function(f){ return f !== craving; }).sort(function(){ return Math.random() - .5; }).slice(0, 2)).sort();
      say(any(['Um, is it snack time? I’d love ' + SNACKS[craving] + '.', 'My tummy just made a noise. Could I have ' + SNACKS[craving] + '?', 'I can’t stop thinking about ' + SNACKS[craving] + '.']));
      peek(asks(plate.map(function(f){ return { t:f, food:true, label:'Give him ' + SNACKS[f], f:function(){ feed(f); } }; }).concat({ t:'Later', f:later_ }), true));
    } else if(what === 'teddy'){
      say(any(['Have you seen my teddy? I think better when I’m holding him.', 'Could I have my teddy for the next question?']));
      peek(asks([{ t:'🧸', food:true, label:'Give him his teddy', f:function(){ toy('🧸'); } }, { t:'Later', f:later_ }], true));
    } else {
      say(any(['That was a lot of thinking. My eyes are getting heavy… can I nap?', 'I’m not tired. I’m just… resting my eyes. Okay, maybe a tiny nap?']));
      peek(asks([{ t:'Good night 🌙', f:function(){ tuck('Good night 🌙'); } }, { t:'Stay up a bit', f:function(){ you('Stay up a bit'); say('Yes! Best day ever. What’s next?'); hop(); peek(asks(topics().slice(0, 3), true)); } }], true));
    }
  }
  function fly(food, from, then){   // from your bubble into his mouth
    var a = from.getBoundingClientRect(), b = orb.getBoundingClientRect(), n = make('span', 'mq-bite', food), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height * .76 - a.top - a.height / 2;
    if(calm.matches || !n.animate) return then();
    n.style.left = a.left + a.width / 2 + 'px'; n.style.top = a.top + a.height / 2 + 'px'; el.appendChild(n); if(from.classList.contains('emoji')) from.style.visibility = 'hidden';
    n.animate([{ transform:'translate(-50%,-50%)' }, { transform:'translate(calc(-50% + ' + x * .5 + 'px), calc(-50% + ' + (Math.min(0, y) - 70) + 'px)) scale(1.25) rotate(-14deg)', offset:.5 }, { transform:'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(.3) rotate(10deg)' }], { duration:760, easing:'cubic-bezier(.45,.05,.4,1)' }).onfinish = function(){ n.remove(); from.style.visibility = ''; then(); };
  }
  function feed(food, words){
    var b = you(words || food), wanted = craving, a; craving = null; clearTimeout(waiting);
    if(!words || ONLYEMOJI.test(words)) b.classList.add('emoji');
    if(asleep) wake();
    function answer(t){ log.push({ role:'user', content:words || food }, { role:'assistant', content:t }); busy = null; awake = performance.now(); fit(); say(t); peek(asks(topics().slice(0, 3), true)); }
    if(GROWNUP.test(food)) return answer('That’s a grown-up one. I’m ' + AGE + '! Do you have milk?');
    if(full > 3) return answer('I’m so full I might roll away. Can we save it for later?');
    busy = { talking:true }; fit(); orb.classList.add('open');
    later(function(){ fly(food, b, function(){
      orb.classList.remove('open'); orb.classList.add('chew');
      [0, 260, 520].forEach(function(t){ later(function(){ hop(.03); }, t); });
      later(function(){
        orb.classList.remove('chew'); full++; life.meals++; life.last = food; remember(); size(); sit(); hop(.07);
        var first = life.meals === 1;
        if(food === '🌶') a = 'Hot! Hot hot hot. …Can I have another one?';
        else if(wanted === food) a = any(['That’s exactly what I wanted! Thank you.', 'You got it right! That was so good.']) + ' I think I just grew a little.';
        else if(wanted) a = 'That’s not ' + SNACKS[wanted] + '… oh. Oh, this is good too! I think I grew a little.';
        else a = any(['For me? Thank you! ', 'Mmm. That was a good one. ', 'Snack! Thank you. ']) + (first ? 'I grew a little. Did you see?' : 'That’s ' + life.meals + ' snacks from you so far.');
        answer(a);
        if(!shy && full > 1 && wants[0] === 'snack') wants.push(wants.shift());
        due = Math.max(due, turns + 2);
      }, 900);
    }); }, 420);
  }
  function toy(t, words){
    var b = you(words || t); if(!words || ONLYEMOJI.test(words)) b.classList.add('emoji'); if(asleep) wake(); clearTimeout(waiting); hop(.08);
    var a = t === '🧸' ? 'Teddy! Okay. Now I’m ready for anything.' : 'Is that for me? I love it. It’s a circle, isn’t it? I’m going to say it’s a circle.';
    log.push({ role:'user', content:words || t }, { role:'assistant', content:a }); say(a); peek(asks(topics().slice(0, 3), true));
  }
  function stroll(words){   // off the edge of the screen and back again
    you(words); if(asleep) wake(); clearTimeout(waiting); busy = { talking:true }; fit();
    var a = any(['I went all the way over there! I saw the edge of the website. It’s nice.', 'Wheeee! Okay. I’m back. Did you miss me?', 'That was the longest trip of my life. I’m ' + AGE + ', but still.']);
    later(function(){ away = offstage(); sit(); }, 350);
    later(function(){ away = 0; sit(); }, 1500);
    later(function(){ log.push({ role:'user', content:words }, { role:'assistant', content:a }); busy = null; awake = performance.now(); fit(); say(a); hop(.06); peek(asks(topics().slice(0, 3), true)); }, 2500);
  }
  function tuck(words){
    var a = 'Good night… you can still ask me things… I’ll wake up… zzz';
    you(words); clearTimeout(waiting); log.push({ role:'user', content:words }, { role:'assistant', content:a });
    say(a); tint(still = null); asleep = true; orb.classList.add('asleep'); input.placeholder = 'Shh. Ask something to wake him'; peek(asks(topics().slice(0, 3), true));
  }
  function wake(){ asleep = false; full = 0; orb.classList.remove('asleep'); input.placeholder = 'Ask me something'; awake = performance.now(); due = turns + 4; hop(.09); }
  // typed messages he can handle himself, without asking Claude
  function own(q){
    if(/\?/.test(q) || q.length > 60) return false;
    var f = q.match(EDIBLE), t = q.match(TOY);
    if(f && !NOTFOOD.test(f[0])){ feed(f[0], q); return true; }
    if(t){ toy(t[0], q); return true; }
    if(RIDES && /\b(stroll|stroller|pram|push (you|him|desmond)|go for a (walk|ride))\b|🚼/i.test(q)){ stroll(q); return true; }
    if(NIGHT.test(q) || MOON.test(q)){ tuck(q); return true; }
    if(ONLYEMOJI.test(q) && /\p{Extended_Pictographic}/u.test(q)){ var a = 'I looked at that for a while. I don’t think I can eat it.'; you(q).classList.add('emoji'); if(asleep) wake(); log.push({ role:'user', content:q }, { role:'assistant', content:a }); say(a); peek(asks(topics().slice(0, 3), true)); return true; }
    return false;
  }

  function begin(){
    started = true;
    say(life.meals ? 'You’re back! It’s me, ' + NAME + ', David’s AI agent. I’m ' + AGE + ' now.' : 'Hi, I’m ' + NAME + '! I’m David’s AI agent, and I’m ' + AGE + '.', 'big');
    later(function(){ say(life.meals ? 'I still remember that ' + (life.last || '🍌') + ' you gave me. What do you want to know about David?' : 'I’m still learning, but I already know a lot about David. Ask me anything! I also accept snacks 🍌'); asks(topics().concat({ t:'See his creative work', href:'https://davidjinhoyang.cargo.site' })); }, 1150);
  }
  function openIt(){
    if(open) return; if(!el) build(); size();
    timers.forEach(clearTimeout); timers = [];
    open = true; mouse = null; awake = performance.now(); el.classList.add('on'); held = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    var f = fromHeader(); body.x = f.x; body.y = f.y; body.s = f.s; body.vx = body.vy = body.vs = 0; away = 0; cart.x = calm.matches ? 0 : offstage(); cart.vx = cart.vy = 0;
    btn.style.visibility = 'hidden';
    requestAnimationFrame(function(){ el.classList.add('in'); });
    if(!started) begin(); else sit();
    cart.y = goal.y;
    last = performance.now(); raf = requestAnimationFrame(tick);
    el.querySelector('.mq-x').focus({ preventScroll:true });
    if(matchMedia('(hover: hover)').matches) input.focus({ preventScroll:true });
  }
  function close(){
    if(!open) return; open = false; clearTimeout(waiting);
    if(busy && busy.ctl){ busy.ctl.abort(); busy = null; var r = spot && spot.parentNode; if(r){ if(!spot.textContent) spot.textContent = 'Stopped.'; } fit(); }
    el.classList.remove('in'); document.documentElement.style.overflow = held;
    var f = fromHeader(); goal.x = f.x; goal.y = f.y; goal.s = f.s; tint();
    timers.push(setTimeout(function(){ el.classList.remove('on'); cancelAnimationFrame(raf); raf = 0; btn.style.visibility = ''; tint(still); btn.focus({ preventScroll:true }); }, calm.matches ? 0 : 430));
  }
  window.openMascot = openIt;
})();
