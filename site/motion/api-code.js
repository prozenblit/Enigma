/* API code card: FIX / REST / WebSocket tabs. Each tab plays its messages one after another (request → response(s)), each fading out for the next.
   The samples are illustrative: placeholder keys and values only. */
(() => {
  const root = document.querySelector('.code[data-live]'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sp = (c, s) => `<span class="tok-${c}">${esc(s)}</span>`;

  /* --- colouring --------------------------------------------------------------------------- */
  const json = (t) => t.replace(/("(?:\\.|[^"\\])*")(\s*:)?|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b|([{}\[\],:])|([^"\d{}\[\],:tfn-]+|[tfn-])/g,
    (m, str, colon, num, lit, pun, other) => str ? (colon ? sp('key nw', str) + sp('pun', colon) : sp('str nw', str)) : num ? sp('num nw', num) : lit ? sp('num', lit) : pun ? sp('pun', pun) : esc(m));
  const curl = (t) => {
    const i = t.indexOf("--data '"); const head = i < 0 ? t : t.slice(0, i), tail = i < 0 ? '' : t.slice(i);
    let out = head.replace(/(\bcurl\b)|(--[a-z-]+)|('[^']*')|([^'-]+|-)/g, (m, c, f, q, o) => c ? sp('kw', c) : f ? sp('kw', f) : q ? sp('str', q) : esc(m));
    if (tail) { const a = tail.indexOf("'"), b = tail.lastIndexOf("'"); out += sp('kw', tail.slice(0, a)) + sp('pun', "'") + json(tail.slice(a + 1, b)) + sp('pun', "'"); }
    return out;
  };
  const fix = (t) => t.split('|').map((f) => {
    if (!f) return '';
    const k = f.indexOf('='), tag = f.slice(0, k), val = f.slice(k + 1);
    const vc = tag === '35' ? 'num' : (tag === '39' || tag === '150') ? 'ok' : 'str';
    return sp('key', tag) + sp('pun', '=') + sp(vc, val);
  }).join(sp('pun', '|') + '<wbr>');

  /* --- samples (verbatim from the product team) ---------------------------------------------- */
  const FIX = [
    ['Order sent by the client', '8=FIX.4.4|9=150|35=D|49=ACMECO|56=EXTP_PROD_ORDER|34=2|52=20261217-14:30:05.123|11=ORD-000123|55=BTC-USD|54=1|60=20261217-14:30:05.120|38=0.5|40=2|44=98500.00|59=4|10=120|'],
    ['Enigma response 1: order acknowledged', '8=FIX.4.4|9=217|35=8|49=EXTP_PROD_ORDER|56=YOURFIRM|34=2|52=20261217-14:30:05.140|37=EXTP-7700123|17=EXTP-7700123|150=0|39=0|55=BTC-USD|54=1|151=0.5|14=0|6=0|11=ORD-000123|38=0.5|40=2|60=20261217-14:30:05.138|15=BTC|44=98500.00|59=4|10=164|'],
    ['Enigma response 2: order filled', '8=FIX.4.4|9=256|35=8|49=EXTP_PROD_ORDER|56=YOURFIRM|34=3|52=20261217-14:30:05.162|37=EXTP-7700123|17=EXTP-7700123|150=F|39=2|55=BTC-USD|54=1|151=0|14=0.5|6=98412.50|11=ORD-000123|38=0.5|40=2|60=20261217-14:30:05.160|15=BTC|31=98412.50|32=0.5|381=49206.25|44=98500.00|59=4|10=017|'],
  ];
  const REST = [
    ['Request', `curl --location 'https://staging-extp.enigma-securities.io/api/v1/rfq' \\
  --header 'X-API-KEY: <YOUR_API_KEY>' \\
  --header 'Content-Type: application/json' \\
  --data '{
    "side": "buy",
    "instrument": "BTC-USD",
    "quantity": 2
  }'`],
    ['Response', `{
  "request": {
    "instrument": "BTC-USD",
    "quantity": 2,
    "side": "buy"
  },
  "response": {
    "instrument": "BTC-USD",
    "side": "buy",
    "quantity": 2,
    "quote_price": 64250.12345678,
    "nominal": 128500.25
  }
}`],
  ];
  const WS = [
    ['Request', `{
  "type": 3,
  "data": {
    "order": {
      "instrument": "BTC-USD",
      "side": 1,
      "type": 1,
      "size": 0.001,
      "client_order_id": "my-order-0001"
    }
  }
}`],
    ['Response 1: acknowledgement', `{
  "type": "order-dispatch-ack",
  "client_order_id": "my-order-0001",
  "status": 0,
  "message": "ok"
}`],
    ['Response 2: order filled', `{
  "type": "order-updates",
  "data": {
    "id": "EX12345678910MK",
    "status": "filled",
    "instrument": "BTC-USD",
    "side": "buy",
    "client_order_id": "my-order-0001",
    "order_type": "market",
    "executed_at": 1681919506834,
    "executed_price": 29296.73196368,
    "filled_quantity": 0.001,
    "nominal": 29.3
  }
}`],
  ];
  const TABS = { fix: { s: FIX, c: fix, label: 'FIX' }, rest: { s: REST, c: (t) => (t.startsWith('curl') ? curl(t) : json(t)), label: 'REST' }, ws: { s: WS, c: json, label: 'WebSocket' } };

  /* --- widget -------------------------------------------------------------------------------- */
  // Request on the left, response(s) on the right, a thin line between. Only the response side changes (acknowledgement, then filled order).
  const tabs = [...root.querySelectorAll('.code__tab')], stage = root.querySelector('.code__stage');
  stage.innerHTML = '<div class="code__col" data-c="req"></div><div class="code__col code__col--res" data-c="res"></div>';
  const reqEl = stage.querySelector('[data-c=req]'), resEl = stage.querySelector('[data-c=res]');
  let cur = 'fix', tl = null, shown = false, picked = false;
  // Phones (≤700px): one message at a time. A Sent / Received switch sits under the tabs; the card shows one block, so nothing wraps in a narrow column or stacks into a tall card.
  const phone = matchMedia('(max-width: 700px)');
  const sw = document.createElement('div'); sw.className = 'code__view'; sw.setAttribute('role', 'tablist'); sw.setAttribute('aria-label', 'Message');
  sw.innerHTML = '<button type="button" role="tab" class="code__vtab" data-v="req" aria-selected="true">Sent</button><button type="button" role="tab" class="code__vtab" data-v="res" aria-selected="false">Received</button>';
  root.querySelector('.code__tabs').after(sw);
  const vtabs = [...sw.querySelectorAll('.code__vtab')];
  const setView = (v) => { stage.dataset.view = v; vtabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === v))); };
  setView('req');
  const col = (tab, i) => { const T = TABS[tab], [cap, txt] = T.s[i]; return `<div class="code__cap">${esc(cap)}</div><pre>${T.c(txt).split('\n').map((l) => `<span class="cl">${l || ' '}</span>`).join('')}</pre>`; };
  const fill = (tab, r) => { reqEl.innerHTML = col(tab, 0); resEl.innerHTML = r ? col(tab, r) : ''; };
  const parts = (el) => el.querySelectorAll('.code__cap, .cl');
  const hide = () => { if (window.gsap) { gsap.set(parts(reqEl), { autoAlpha: 0 }); gsap.set(resEl, { autoAlpha: 1 }); } };
  const show = (el, delay) => { if (!window.gsap) return; const els = parts(el); gsap.set(els, { autoAlpha: 0 }); gsap.to(els, { autoAlpha: 1, duration: 0.2, delay: delay || 0, stagger: 0.04, ease: 'none', overwrite: 'auto' }); };

  // The card keeps one height (the tallest pairing on any tab), so switching tabs or changing the response never moves the page.
  const fit = () => {
    stage.style.minHeight = '0px'; let m = 0; const v0 = stage.dataset.view;
    if (phone.matches) { for (const k in TABS) for (let r = 1; r < TABS[k].s.length; r++) { fill(k, r); setView('req'); m = Math.max(m, stage.offsetHeight); setView('res'); m = Math.max(m, stage.offsetHeight); } }
    else for (const k in TABS) for (let r = 1; r < TABS[k].s.length; r++) { fill(k, r); m = Math.max(m, stage.offsetHeight); }
    stage.style.minHeight = m + 'px'; setView(v0); fill(cur, 0); if (!shown) hide();
  };

  const play = () => {
    if (tl) tl.kill();
    const n = TABS[cur].s.length;
    if (reduce || !window.gsap) { fill(cur, n - 1); return; }
    fill(cur, 0); hide(); tl = gsap.timeline(); picked = false; setView('req');
    tl.add(() => show(reqEl)).to({}, { duration: 1.2 });
    if (phone.matches) tl.add(() => { if (!picked) setView('res'); });   // on phones the card turns to the response by itself (a tap on Sent / Received takes over)
    for (let r = 1; r < n; r++) {
      tl.add(() => { resEl.innerHTML = col(cur, r); gsap.set(resEl, { autoAlpha: 1 }); show(resEl); });
      if (r < n - 1) { tl.to({}, { duration: 2.6 }); tl.to(resEl, { autoAlpha: 0, duration: 0.3 }); }
    }
  };
  vtabs.forEach((b) => b.addEventListener('click', () => {
    picked = true; if (tl) tl.kill(); const v = b.dataset.v, n = TABS[cur].s.length;
    fill(cur, v === 'res' ? n - 1 : 0); gsap.set([...parts(reqEl), ...parts(resEl)], { autoAlpha: 1 }); gsap.set(resEl, { autoAlpha: 1 }); setView(v);
  }));
  const select = (k) => { cur = k; tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === k))); if (tl) tl.kill(); play(); };
  tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.tab)));

  fit(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 200); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !shown) { shown = true; play(); }
    else if (!e.isIntersecting && shown && e.boundingClientRect.top > 0) { shown = false; if (tl) tl.kill(); fill(cur, 0); hide(); }   // scrolled back above it: ready to play again
  }), { threshold: 0.6 }).observe(root);
})();
