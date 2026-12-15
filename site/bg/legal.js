import { PixelBackground } from './pixel-bg.js';
window.bg = new PixelBackground(document.getElementById('bg'), { parallax: 0.5, zone: () => false });   // legal pages: calm, no pointer push or click pulse
window.bg.fade = 0;
// contents list built from the document's own headings
const heads = [...document.querySelectorAll('#doc h2')], toc = document.getElementById('toc');
toc.innerHTML = heads.map((h, i) => { h.id = 'c' + i; return '<a href="#c' + i + '">' + h.textContent + '</a>'; }).join('');
const links = [...toc.querySelectorAll('a')];
const spy = () => { let cur = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.3) cur = i; }); links.forEach((a, i) => a.classList.toggle('is-on', i === cur)); };
addEventListener('scroll', spy, { passive: true }); spy();
