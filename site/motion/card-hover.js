/* Big-card hover: tracks the cursor so the pixel grid (card-hover.css) lights up under it. */
(() => {
  document.querySelectorAll('.panel, .rfq-card').forEach((c) => {
    c.classList.add('hv-card');
    const layer = document.createElement('i'); layer.className = 'hv-layer'; layer.setAttribute('aria-hidden', 'true'); c.prepend(layer);
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });
})();
