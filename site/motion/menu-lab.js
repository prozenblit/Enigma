/* PREVIEW ONLY — builds the menu-style switch and the Trade preview card. Remove before launch. */
(function () {
  var menu = document.querySelector('.menu'); if (!menu) return;
  var OPTS = [['', 'Current'], ['mv-1', '1 Motion'], ['mv-2', '2 Hover'], ['mv-3', '3 Colours'], ['mv-1 mv-2 mv-3', '1+2+3'], ['mv-4', '4 Wide + hover'], ['mv-1 mv-2 mv-3 mv-4', 'All + motion']];
  var CH = {
    otc:  ['OTC Desk', 'var(--c-purple)', 'Talk to a Trader, Day or Night', 'Ask for a two-way price by voice or chat and our traders execute for you. Built for institutional size.'],
    extp: ['Enigma X Trading Pro (EXTP)', 'var(--c-blue-2)', 'Execution Software for Complex Orders', 'Our order and execution management system (OEMS) for digital assets. Route across venues, run execution algorithms and build multi-leg orders from one screen.'],
    api:  ['API', 'var(--c-blue-1)', 'Plug our Liquidity Into your Systems', 'Stream prices, request quotes and place orders over FIX, REST or WebSocket. You get keys and documentation once your account is approved.'],
    security: ['Infrastructure', 'var(--c-main)', 'What sits behind every trade', 'Global liquidity aggregated into a single feed. Every order finds the best available price. Quant-built execution for institutional size.'],
    clients:  ['Clients', 'var(--c-main)', 'Who we work with', 'Hedge funds, asset managers, ETP issuers, banks and brokers, exchanges and market makers, and payment firms.'],
    team:     ['Team', 'var(--c-main)', 'Run by a team from traditional markets', 'Backed by Makor Group. Serving institutions since 2011. An FCA-registered cryptoasset business, reference 930442.'],
    rfq:  ['OTC Desk', 'var(--c-purple)', 'Built for block trades', 'Our smart order router aggregates liquidity from exchanges and liquidity providers worldwide into a single price. The desk quotes you for the full size, and we settle instantly on a T+0 basis.']
  };
  var KEY = 'enigma:preview:menu', store = null; try { sessionStorage.setItem('t', '1'); sessionStorage.removeItem('t'); store = sessionStorage; } catch (e) { try { store = localStorage; } catch (e2) {} }
  var cur = 'mv-4'; try { var sv = store && store.getItem(KEY); if (sv !== null && sv !== undefined) cur = sv; } catch (e) {}
  var root = document.documentElement;
  function apply(v) { ['mv-1', 'mv-2', 'mv-3', 'mv-4'].forEach(function (c) { root.classList.remove(c); }); v.split(' ').filter(Boolean).forEach(function (c) { root.classList.add(c); }); cur = v; try { store && store.setItem(KEY, v); } catch (e) {} sync(); }

  // wrap each panel's links in a list; stagger index; Trade panel gets the preview card
  menu.querySelectorAll('.menu__dd').forEach(function (dd, k) {
    var list = document.createElement('div'); list.className = 'menu__list';
    Array.prototype.slice.call(dd.querySelectorAll(':scope > a')).forEach(function (a, i) { a.style.setProperty('--i', i); list.appendChild(a); });
    dd.appendChild(list);
    {
      dd.classList.add('menu__dd--wide');
      var prev = document.createElement('div'); prev.className = 'menu__prev'; prev.setAttribute('aria-hidden', 'true');
      prev.innerHTML = '<span class="menu__prev__ch"></span><h3></h3><p></p>'; dd.appendChild(prev);
      var show = function (key) { var d = CH[key]; if (!d) return; prev.querySelector('.menu__prev__ch').textContent = d[0]; prev.querySelector('.menu__prev__ch').style.color = d[1]; prev.querySelector('h3').textContent = d[2]; prev.querySelector('p').textContent = d[3]; };
      var links = list.querySelectorAll('a');
      links.forEach(function (a) { var key = (a.getAttribute('href').split('#')[1] || ''); a.addEventListener('mouseenter', function () { show(key); }); a.addEventListener('focus', function () { show(key); }); });
      show((links[0].getAttribute('href').split('#')[1] || ''));
    }
  });

  // keep the wide panel inside the page margins: tell CSS where the Trade button starts
  var grps = Array.prototype.slice.call(menu.querySelectorAll('.menu__grp'));
  function place() { grps.forEach(function (g) { g.style.setProperty('--dd-left', g.getBoundingClientRect().left + 'px'); }); }
  place(); addEventListener('resize', place); grps.forEach(function (g) { g.addEventListener('mouseenter', place); });

  // the switch (the site's own tab buttons)
  var box = document.createElement('div'); box.className = 'mlab'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Menu style (preview)');
  box.innerHTML = '<span class="mlab__t">Menu style · preview</span><div class="tabs"></div>';
  var tabs = box.querySelector('.tabs');
  OPTS.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'tab'; b.textContent = o[1]; b.dataset.v = o[0]; b.addEventListener('click', function () { apply(o[0]); }); tabs.appendChild(b); });
  document.body.appendChild(box);
  function sync() { tabs.querySelectorAll('.tab').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.v === cur ? 'true' : 'false'); }); }
  apply(cur);
})();
