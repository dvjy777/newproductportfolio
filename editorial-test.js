// EDITORIAL LOOK: loaded only when the editorial look is on
(function(){
  var name = document.querySelector('.brand .name'); if(name){ name.textContent = 'David Jinho Yang'; new MutationObserver(function(){ if(name.textContent === 'DAVID JINHO YANG') name.textContent = 'David Jinho Yang'; }).observe(name, { childList:true, characterData:true, subtree:true }); }
  // facts already on the page, set in four columns under the headline
  var row = document.querySelector('.hero-row'), bricks = document.getElementById('heroBricks');
  if(row){ var f = document.createElement('div'); f.className = 'ed-facts';
    f.innerHTML = '<div><b>Role</b><span>Product designer</span><span>Prototyper</span></div><div><b>Based in</b><span>New York</span></div><div><b>Now</b><span>M.S. Candidate, NYU IDM</span><span>Design Lead, Chance AI x AStudio</span></div><div><b>Tools</b><span>Figma</span><span>Claude Code</span><span>Python, HTML, CSS</span><span>Blender, Maya</span></div>';
    row.insertBefore(f, bricks); }
  // in a case study the facts come before the big image, and the section list waits until you are past it
  var cv = document.getElementById('case-view'), root = document.documentElement;
  function order(){ var h = cv.querySelector(':scope > .case-hero'), i = cv.querySelector(':scope > .case-intro'); if(h && i && (h.compareDocumentPosition(i) & 4)) cv.insertBefore(i, h); past(); }
  function past(){ var h = cv.querySelector(':scope > .case-hero'); root.classList.toggle('ed-past', !!h && h.getBoundingClientRect().bottom < 110); }
  new MutationObserver(order).observe(cv, { childList:true }); addEventListener('scroll', past, { passive:true }); order();
  var s = document.createElement('div'); s.className = 'ed-switch'; s.innerHTML = '<a href="#">Original</a><a class="on" href="#">Editorial</a>';
  s.firstChild.onclick = function(e){ e.preventDefault(); location.href = location.pathname + '?look=original' + location.hash; }; s.lastChild.onclick = function(e){ e.preventDefault(); }; document.body.appendChild(s);
})();
