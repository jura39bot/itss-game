// Touch controls shared by the games, and the few habits of iPhone Safari that get in the way of a game.
export const TOUCH = matchMedia('(pointer: coarse)').matches;
if (TOUCH) {
  document.body.classList.add('touch'); for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.target.closest?.('#hud, #c')) e.preventDefault(); }, { passive: false });
  addEventListener('orientationchange', () => { for (const d of [120, 450]) setTimeout(() => dispatchEvent(new Event('resize')), d); }); // Safari gives the new size late
}
const drag = (el, move, end) => { let id = null; const stop = e => { if (e.pointerId !== id) return; id = null; end(); }; el.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; el.setPointerCapture(id); move(e); }); el.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, stop); };
// f(x, z, far): x to the right, z down, both -1..1; far when the thumb goes past the ring
export function stick(el, f, run = false) { const k = el.firstElementChild; drag(el, e => { const q = el.getBoundingClientRect(), r = q.width / 2, x = (e.clientX - q.left - r) / r, y = (e.clientY - q.top - r) / r, d = Math.hypot(x, y), m = Math.max(1, d), far = run && d > 1.15; k.style.transform = `translate(${x / m * r * .72}px,${y / m * r * .72}px)`; el.classList.toggle('far', far); d < .2 ? f(0, 0, false) : f(x / m, y / m, far); }, () => { k.style.transform = ''; el.classList.remove('far'); f(0, 0, false); }); }
// f(-1 | 0 | 1): one bar, the thumb slides from one side to the other without lifting
export function steer(el, f) { const set = v => { el.children[0].classList.toggle('on', v < 0); el.children[1].classList.toggle('on', v > 0); f(v); }; drag(el, e => { const q = el.getBoundingClientRect(); set(e.clientX < q.left + q.width / 2 ? -1 : 1); }, () => set(0)); }
