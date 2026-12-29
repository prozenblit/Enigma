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
  let cur = 'fix', tl = null, shown = false;
  const col = (tab, i) => { const T = TABS[tab], [cap, txt] = T.s[i]; return `<div class="code__cap">${esc(cap)}</div><pre>${T.c(txt).split('\n').map((l) => `<span class="cl">${l || ' '}</span>`).join('')}</pre>`; };
  const fill = (tab, r) => { reqEl.innerHTML = col(tab, 0); resEl.innerHTML = r ? col(tab, r) : ''; };
  const parts = (el) => el.querySelectorAll('.code__cap, .cl');
  const hide = () => { if (window.gsap) { gsap.set(parts(reqEl), { autoAlpha: 0 }); gsap.set(resEl, { autoAlpha: 1 }); } };
  const show = (el, delay) => { if (!window.gsap) return; const els = parts(el); gsap.set(els, { autoAlpha: 0 }); gsap.to(els, { autoAlpha: 1, duration: 0.2, delay: delay || 0, stagger: 0.04, ease: 'none', overwrite: 'auto' }); };

  // The card keeps one height (the tallest pairing on any tab), so switching tabs or changing the response never moves the page.
  const fit = () => { stage.style.minHeight = '0px'; let m = 0; for (const k in TABS) for (let r = 1; r < TABS[k].s.length; r++) { fill(k, r); m = Math.max(m, stage.offsetHeight); } stage.style.minHeight = m + 'px'; fill(cur, 0); if (!shown) hide(); };

  const play = () => {
    if (tl) tl.kill();
    const n = TABS[cur].s.length;
    if (reduce || !window.gsap) { fill(cur, n - 1); return; }
    fill(cur, 0); hide(); tl = gsap.timeline();
    tl.add(() => show(reqEl)).to({}, { duration: 1.2 });
    for (let r = 1; r < n; r++) {
      tl.add(() => { resEl.innerHTML = col(cur, r); gsap.set(resEl, { autoAlpha: 1 }); show(resEl); });
      if (r < n - 1) { tl.to({}, { duration: 2.6 }); tl.to(resEl, { autoAlpha: 0, duration: 0.3 }); }
    }
  };
  const select = (k) => { cur = k; tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === k))); if (tl) tl.kill(); play(); };
  tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.tab)));

  /* --- phones (≤700px): three swipeable mini cards (FIX, REST, WebSocket), each with Sent / Received tabs. Built from the same samples; CSS shows it only on phones. --- */
  const keys = Object.keys(TABS);
  const swipe = document.createElement('div'); swipe.className = 'code__swipe'; swipe.setAttribute('aria-label', 'Example messages: swipe sideways for FIX, REST and WebSocket');
  swipe.innerHTML = keys.map((k, i) => {
    const T = TABS[k]; let res = ''; for (let r = 1; r < T.s.length; r++) res += col(k, r);
    return `<section class="mcard" data-k="${k}" aria-label="${T.label}"><div class="mcard__head"><b>${T.label}</b><span>${i + 1} / ${keys.length}</span></div>` +
      `<div class="mcard__tabs" role="tablist"><button type="button" role="tab" data-p="req" aria-selected="true">Sent</button><button type="button" role="tab" data-p="res" aria-selected="false">Received</button></div>` +
      `<div class="mcard__body" data-p="req">${col(k, 0)}</div><div class="mcard__body" data-p="res" hidden>${res}</div></section>`;
  }).join('');
  const dots = document.createElement('div'); dots.className = 'code__dots';
  dots.innerHTML = keys.map((k, i) => `<button type="button" aria-label="${TABS[k].label}" aria-current="${i === 0}"></button>`).join('');
  stage.after(swipe); swipe.after(dots);
  swipe.querySelectorAll('.mcard').forEach((c) => c.querySelectorAll('.mcard__tabs button').forEach((b) => b.addEventListener('click', () => {
    c.querySelectorAll('.mcard__tabs button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    c.querySelectorAll('.mcard__body').forEach((x) => { x.hidden = x.dataset.p !== b.dataset.p; });
  })));
  let sf = 0; const sync = () => { sf = 0; const i = Math.round(swipe.scrollLeft / (swipe.scrollWidth / keys.length)); dots.querySelectorAll('button').forEach((d, j) => d.setAttribute('aria-current', String(i === j))); };
  swipe.addEventListener('scroll', () => { if (!sf) sf = requestAnimationFrame(sync); }, { passive: true });
  dots.querySelectorAll('button').forEach((d, i) => d.addEventListener('click', () => swipe.scrollTo({ left: i * (swipe.scrollWidth / keys.length), behavior: reduce ? 'auto' : 'smooth' })));

  fit(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 200); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !shown) { shown = true; play(); }
    else if (!e.isIntersecting && shown && e.boundingClientRect.top > 0) { shown = false; if (tl) tl.kill(); fill(cur, 0); hide(); }   // scrolled back above it: ready to play again
  }), { threshold: 0.6 }).observe(root);
})();
