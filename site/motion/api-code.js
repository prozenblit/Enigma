/* API code card: FIX / REST / WebSocket tabs. Each tab plays its messages one after another (request → response(s)), each fading out for the next.
   The samples are illustrative: placeholder keys and values only. */
(() => {
  const root = document.querySelector('.code[data-live]'); if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sp = (c, s) => `<span class="tok-${c}">${esc(s)}</span>`;

  /* --- colouring --------------------------------------------------------------------------- */
  const json = (t) => t.replace(/("(?:\\.|[^"\\])*")(\s*:)?|(-?\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b|([{}\[\],:])|([^"\d{}\[\],:tfn-]+|[tfn-])/g,
    (m, str, colon, num, lit, pun, other) => str ? (colon ? sp('key', str) + sp('pun', colon) : sp('str', str)) : num ? sp('num', num) : lit ? sp('num', lit) : pun ? sp('pun', pun) : esc(m));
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
  const tabs = [...root.querySelectorAll('.code__tab')], stage = root.querySelector('.code__stage');
  let cur = 'fix', tl = null, shown = false;
  const html = (tab, i) => { const T = TABS[tab], [cap, txt] = T.s[i]; return `<div class="code__cap">${esc(cap)}</div><pre>${T.c(txt).split('\n').map((l) => `<span class="cl">${l || ' '}</span>`).join('')}</pre>`; };

  // The card keeps one height (the tallest message of any tab), so switching tabs or fading to the next message never moves the page.
  const fit = () => { stage.style.minHeight = '0px'; let m = 0; for (const k in TABS) TABS[k].s.forEach((_, i) => { stage.innerHTML = html(k, i); m = Math.max(m, stage.offsetHeight); }); stage.style.minHeight = m + 'px'; stage.innerHTML = html(cur, 0); };

  const play = () => {
    if (tl) tl.kill();
    const n = TABS[cur].s.length;
    if (reduce || !window.gsap) { stage.innerHTML = html(cur, n - 1); return; }
    tl = gsap.timeline();
    for (let i = 0; i < n; i++) {
      tl.add(() => { stage.innerHTML = html(cur, i); const els = stage.querySelectorAll('.code__cap, .cl'); gsap.set(els, { autoAlpha: 0 }); gsap.to(els, { autoAlpha: 1, duration: 0.2, stagger: 0.04, ease: 'none', overwrite: 'auto' }); });
      if (i < n - 1) { tl.to({}, { duration: 2.4 }); tl.to(stage, { autoAlpha: 0, duration: 0.3 }); tl.set(stage, { autoAlpha: 1 }); }
    }
  };
  const select = (k) => { cur = k; tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === k))); if (tl) tl.kill(); window.gsap && gsap.set(stage, { autoAlpha: 1 }); play(); };
  tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.tab)));

  fit(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 200); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  stage.innerHTML = html(cur, 0); if (window.gsap) gsap.set(stage.querySelectorAll('.code__cap, .cl'), { autoAlpha: 0 });
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !shown) { shown = true; play(); }
    else if (!e.isIntersecting && shown && e.boundingClientRect.top > 0) { shown = false; if (tl) tl.kill(); stage.innerHTML = html(cur, 0); window.gsap && gsap.set(stage.querySelectorAll('.code__cap, .cl'), { autoAlpha: 0 }); }   // scrolled back above it: ready to play again
  }), { threshold: 0.6 }).observe(root);
})();
