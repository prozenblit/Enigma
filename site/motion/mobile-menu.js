/* Mobile menu (≤1100px): a menu button in the header opens a full-screen panel built from the desktop menu's own links, so the two never drift apart. */
(function () {
  var nav = document.querySelector('.site-header .menu'), bar = document.querySelector('.site-header .container');
  if (!nav || !bar) return;
  var contact = bar.querySelector('.btn');
  var PH = matchMedia('(max-width: 700px)').matches, P = PH ? 3 : 4, S = PH ? 2 : 3, K = PH ? 7 : 5, KW = PH ? 8 : 5, NW = (KW - 1) * P + S, NH = (K - 1) * P + S;   // phones: 8 pixels wide, 7 tall   // phones: finer pixels (2px squares on a 3px pitch)
  var px = function (cells) { return cells.map(function (c) { return '<rect x="' + c[0] * P + '" y="' + c[1] * P + '" width="' + S + '" height="' + S + '"/>'; }).join(''); };
  var rng = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; };
  var rng = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; };
  var burger = px([].concat.apply([], [0, (K - 1) / 2, K - 1].map(function (y) { return rng(KW).map(function (x) { return [x, y]; }); })));   // three bars
  // the X is drawn on a square grid (K x K) so it has one pixel in the middle, and sits in the middle of the button's 8-wide box
  var ox = Math.floor((KW - K) * P / 2);
  var cross = rng(K).reduce(function (a, y) { a.push([y, y]); if (K - 1 - y !== y) a.push([K - 1 - y, y]); return a; }, []).map(function (c) { return '<rect x="' + (c[0] * P + ox) + '" y="' + c[1] * P + '" width="' + S + '" height="' + S + '"/>'; }).join('');
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mm-btn'; btn.setAttribute('aria-label', 'Open menu'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mm');
  var ico = function (inner) { return '<svg width="' + NW + '" height="' + NH + '" viewBox="0 0 ' + NW + ' ' + NH + '" fill="currentColor" aria-hidden="true">' + inner + '</svg>'; };
  btn.innerHTML = ico(burger);
  bar.appendChild(btn);

  var panel = document.createElement('div');
  panel.id = 'mm'; panel.className = 'mm'; panel.setAttribute('data-lenis-prevent', ''); panel.hidden = true;
  // small pixel arrow (the site's own arrow: a stem with a head), 3 px pitch / 2 px squares, drawn in the text colour
  var caret = (function () { var c = [[2,0],[2,1],[2,2],[2,3],[2,4],[1,3],[0,2],[3,3],[4,2]], r = ''; c.forEach(function (q) { r += '<rect x="' + q[0] * 3 + '" y="' + q[1] * 3 + '" width="2" height="2"/>'; }); return '<svg class="mm__caret" width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">' + r + '</svg>'; })();
  var html = '<nav class="mm__nav" aria-label="Main">';
  Array.prototype.forEach.call(nav.children, function (el, i) {
    if (el.matches('a')) {
      html += '<a class="mm__link" href="' + el.getAttribute('href') + '"' + (el.getAttribute('aria-current') ? ' aria-current="page"' : '') + '>' + el.textContent + '</a>';
    } else if (el.matches('.menu__grp')) {
      var b = el.querySelector('.menu__btn'), label = b.textContent.trim(), id = 'mmg' + i;
      html += '<div class="mm__grp"><button type="button" class="mm__link mm__toggle" aria-expanded="false" aria-controls="' + id + '">' + label + '' + caret + '</button><div class="mm__sub" id="' + id + '" hidden>';
      Array.prototype.forEach.call(el.querySelectorAll('.menu__dd a'), function (a) { html += '<a href="' + a.getAttribute('href') + '">' + a.innerHTML + '</a>'; });
      html += '</div></div>';
    }
  });
  html += '</nav>';
  if (contact) html += '<a class="btn btn--secondary mm__contact" href="' + contact.getAttribute('href') + '">' + contact.textContent + '</a>';
  panel.innerHTML = html;
  Array.prototype.forEach.call(panel.querySelectorAll('.mm__nav > .mm__link, .mm__nav > .mm__grp, .mm__contact'), function (el, i) { el.style.setProperty('--i', i); });
  document.body.appendChild(panel);

  var root = document.documentElement, open = false;
  var out = 0;
  function finishClose() { out = 0; panel.hidden = true; panel.classList.remove('is-out'); }
  function set(v) {
    open = v; btn.setAttribute('aria-expanded', String(v)); btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    btn.innerHTML = ico(v ? cross : burger); root.classList.toggle('mm-open', v);
    clearTimeout(out);
    if (v) { panel.classList.remove('is-out'); panel.hidden = false; var f = panel.querySelector('a, button'); if (f) f.focus({ preventScroll: true }); }
    else { btn.focus({ preventScroll: true }); closePanel(); }
  }
  // the panel leaves the way it came (quicker), instead of vanishing; no animation when motion is reduced
  function closePanel() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finishClose(); return; }
    panel.classList.add('is-out'); out = setTimeout(finishClose, 260);
  }
  btn.addEventListener('click', function () { set(!open); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) set(false); });
  panel.addEventListener('click', function (e) {
    var t = e.target.closest('.mm__toggle');
    if (t) { var sub = document.getElementById(t.getAttribute('aria-controls')), ex = t.getAttribute('aria-expanded') === 'true'; t.setAttribute('aria-expanded', String(!ex)); sub.hidden = ex; return; }
    if (e.target.closest('a')) { open = false; closePanel(); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu'); btn.innerHTML = ico(burger); root.classList.remove('mm-open'); }
  });
  var mq = window.matchMedia('(min-width: 1101px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function (e) { if (e.matches && open) set(false); });
})();
