/* Mobile menu (≤1100px): a menu button in the header opens a full-screen panel built from the desktop menu's own links, so the two never drift apart. */
(function () {
  var nav = document.querySelector('.site-header .menu'), bar = document.querySelector('.site-header .container');
  if (!nav || !bar) return;
  var contact = bar.querySelector('.btn');
  var px = function (cells, size) { return cells.map(function (c) { return '<rect x="' + c[0] * 4 + '" y="' + c[1] * 4 + '" width="3" height="3"/>'; }).join(''); };
  var burger = px([[0,0],[1,0],[2,0],[3,0],[4,0],[0,2],[1,2],[2,2],[3,2],[4,2],[0,4],[1,4],[2,4],[3,4],[4,4]]);
  var cross = px([[0,0],[1,1],[2,2],[3,3],[4,4],[4,0],[3,1],[1,3],[0,4]]);
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mm-btn'; btn.setAttribute('aria-label', 'Open menu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mm');
  var ico = function (inner) { return '<svg width="19" height="19" viewBox="0 0 19 19" fill="currentColor" aria-hidden="true">' + inner + '</svg>'; };
  btn.innerHTML = ico(burger);
  bar.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'mm'; panel.className = 'mm'; panel.setAttribute('data-lenis-prevent', ''); panel.hidden = true;
  var html = '<nav class="mm__nav" aria-label="Main">';
  Array.prototype.forEach.call(nav.children, function (el, i) {
    if (el.matches('a')) {
      html += '<a class="mm__link" href="' + el.getAttribute('href') + '"' + (el.getAttribute('aria-current') ? ' aria-current="page"' : '') + '>' + el.textContent + '</a>';
    } else if (el.matches('.menu__grp')) {
      var b = el.querySelector('.menu__btn'), label = b.textContent.trim(), id = 'mmg' + i;
      html += '<div class="mm__grp"><button type="button" class="mm__link mm__toggle" aria-expanded="false" aria-controls="' + id + '">' + label + '<i class="menu__caret"></i></button><div class="mm__sub" id="' + id + '" hidden>';
      Array.prototype.forEach.call(el.querySelectorAll('.menu__dd a'), function (a) { html += '<a href="' + a.getAttribute('href') + '">' + a.innerHTML + '</a>'; });
      html += '</div></div>';
    }
  });
  html += '</nav>';
  if (contact) html += '<a class="btn btn--secondary mm__contact" href="' + contact.getAttribute('href') + '">' + contact.textContent + '</a>';
  panel.innerHTML = html;
  document.body.appendChild(panel);

  var root = document.documentElement, open = false;
  function set(v) {
    open = v; panel.hidden = !v; btn.setAttribute('aria-expanded', String(v)); btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    btn.innerHTML = ico(v ? cross : burger); root.classList.toggle('mm-open', v);
    if (v) { var f = panel.querySelector('a, button'); if (f) f.focus({ preventScroll: true }); } else { btn.focus({ preventScroll: true }); }
  }
  btn.addEventListener('click', function () { set(!open); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) set(false); });
  panel.addEventListener('click', function (e) {
    var t = e.target.closest('.mm__toggle');
    if (t) { var sub = document.getElementById(t.getAttribute('aria-controls')), ex = t.getAttribute('aria-expanded') === 'true'; t.setAttribute('aria-expanded', String(!ex)); sub.hidden = ex; return; }
    if (e.target.closest('a')) { open = false; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); btn.innerHTML = ico(burger); root.classList.remove('mm-open'); }
  });
  var mq = window.matchMedia('(min-width: 1101px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (e) { if (e.matches && open) set(false); });
})();
