/* PREVIEW ONLY — remove before launch (and the <script> tags that load it).
   The review viewer always reloads the entry page (index.html). This remembers which page was open and
   sends a reload / fresh open of index.html back to it. Clicking a link inside the site (referrer on the same origin) is never redirected. */
(function () {
  var KEY = 'enigma:preview:last', page = (location.pathname.match(/([^\/]+\.html)$/) || [0, 'index.html'])[1];
  var store = function () { try { sessionStorage.setItem('t', '1'); sessionStorage.removeItem('t'); return sessionStorage; } catch (e) { try { return localStorage; } catch (e2) { return null; } } };
  var s = store(); if (!s) return;
  if (page === 'index.html') {
    var last = null; try { last = s.getItem(KEY); } catch (e) {}
    var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var internal = false; try { internal = new URL(document.referrer).origin === location.origin; } catch (e) {}
    var ok = /^(about|privacy|terms-enigma-securities-ltd|terms-enigma-overseas-sa)\.html$/.test(last || '');
    if (ok && !location.hash && (!internal || (n && n.type === 'reload'))) { location.replace(last); return; }
  }
  try { s.setItem(KEY, page); } catch (e) {}
})();
