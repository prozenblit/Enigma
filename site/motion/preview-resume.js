/* PREVIEW ONLY — remove before launch (and the <script> tags that load it).
   The review viewer always reloads the entry page (index.html). This remembers which page was open and
   sends a reload / fresh open of index.html back to it. Clicking a link inside the site (referrer on the same origin) is never redirected. */
(function () {
  var KEY = 'enigma:preview:last', page = (location.pathname.match(/([^\/]+\.html)$/) || [0, 'index.html'])[1];
  var store = function () { try { sessionStorage.setItem('t', '1'); sessionStorage.removeItem('t'); return sessionStorage; } catch (e) { try { return localStorage; } catch (e2) { return null; } } };
  var s = store(); if (!s) return;
  var SKIP = 'enigma:preview:skip', NAV = 'enigma:preview:from';
  // The viewer hides document.referrer, which the pages use to honour a #section only when it comes from another page of the site.
  // Remember where an in-site link was clicked and hand that back as the referrer on the next load.
  try {
    var from = s.getItem(NAV); s.removeItem(NAV);
    var nt = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (from && !(nt && nt.type === 'reload')) Object.defineProperty(document, 'referrer', { configurable: true, get: function () { return from; } });
  } catch (x) {}
  // A click on a link to the home page is deliberate (the viewer may hide the referrer, so don't rely on it).
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    try { var u0 = new URL(a.href, location.href); if (u0.origin === location.origin && u0.pathname !== location.pathname) s.setItem(NAV, location.href.split('#')[0]); } catch (x) {}
    try { var u = new URL(a.href, location.href); if (page !== 'index.html' && u.origin === location.origin && /(^|\/)(index\.html)?$/.test(u.pathname)) s.setItem(SKIP, '1'); } catch (x) {}
  }, true);
  if (page === 'index.html') {
    var skip = null; try { skip = s.getItem(SKIP); s.removeItem(SKIP); } catch (e) {}
    if (skip) { try { s.setItem(KEY, page); } catch (e) {} return; }
    var last = null; try { last = s.getItem(KEY); } catch (e) {}
    var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var internal = false; try { internal = new URL(document.referrer).origin === location.origin; } catch (e) {}
    var ok = /^(about|privacy|terms-enigma-securities-ltd|terms-enigma-overseas-sa)\.html$/.test(last || '');
    if (ok && !location.hash && (!internal || (n && n.type === 'reload'))) { location.replace(last); return; }
  }
  try { s.setItem(KEY, page); } catch (e) {}
})();

/* PREVIEW ONLY — shows any script error as a red strip at the bottom of the screen, so a problem on a phone can be photographed and sent. Remove with the rest of this file. */
(function () {
  var bar;
  function show(msg) {
    if (!bar) { bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;max-height:40vh;overflow:auto;padding:8px 12px;background:#7a1020;color:#fff;font:12px/16px monospace;white-space:pre-wrap'; (document.body || document.documentElement).appendChild(bar); }
    bar.textContent += msg + '\n';
  }
  addEventListener('error', function (e) { show((e.message || 'error') + ' — ' + String(e.filename || '').split('/').slice(-2).join('/') + ':' + e.lineno); });
  addEventListener('unhandledrejection', function (e) { show('promise: ' + (e.reason && e.reason.message || e.reason)); });
})();
