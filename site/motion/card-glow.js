/* Card hover light follows the cursor: sets --mx / --my (px, relative to the card) while the pointer moves over a glass card. */
(() => {
  const SEL = '.panel, .rfq-card, .card-tile, .contact-card, .facts .trade, .facts__stats .stat, .mtable, .trust .card-tile, .who__item, .leader, .entity, .hero__side .stat';
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const c = e.target.closest && e.target.closest(SEL);
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
  }, { passive: true });
})();
