// The touches every page shares: note of the day, letters that jump, the pencil, buttons that sound, and a clock for moving pictures.
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches
/** runs draw(seconds, step) only while el is on the screen; once when motion is off */
function moving(el, draw) {
  let on = false, last = 0
  const loop = (ms) => { if (!on) return; const t = ms / 1000; draw(t, Math.min(0.05, t - last)); last = t; requestAnimationFrame(loop) }
  if (CALM) { draw(3, 0.016); addEventListener('resize', () => draw(3, 0.016)); return }
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop) }).observe(el)
}
/** a canvas kept as sharp as the screen; returns its pen, width and height */
function pen(c) {
  const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
  const x = c.getContext('2d')
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h)
  return [x, w, h]
}
/** everyone gets the same note on the same day */
function daily(el) {
  const d = new Date(), n = 30 + (Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * 5) % 9
  el.innerHTML = `<summary aria-label="Note of the day"><svg viewBox="0 20 150 158" aria-hidden="true"><path stroke="currentColor" stroke-width="2.6" d="${[60, 80, 100, 120, 140].map((y) => `M0 ${y}H150`).join('')}"/><path fill="currentColor" transform="translate(8 120)" d="${CLEF.treble}"/><path class="dot" transform="translate(88 ${140 - 10 * (n - 30)})" d="${HEAD}"/></svg></summary><div class="today"><p role="status">Note of the day. Which one is it?</p><div>${[...LETTERS].map((l) => `<button type="button">${l}</button>`).join('')}</div></div>`
  el.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    const ok = b.textContent === letter(n)
    if (ok) play(midi(n))
    b.className = ok ? 'right' : 'wrong'
    el.querySelector('p').textContent = ok ? `Yes, ${letter(n)}. New note tomorrow.` : `Not ${b.textContent}. Try again.`
  }
  addEventListener('click', (e) => { if (!el.contains(e.target)) el.open = false })
  el.onkeydown = (e) => { if (e.key === 'Escape') { el.open = false; el.firstChild.focus() } }
}
/** each letter of a headline jumps like a piano hammer */
function hammers(h) {
  const text = h.textContent
  h.setAttribute('aria-label', text)
  h.innerHTML = text.split(' ').map((w) => `<span aria-hidden="true">${[...w].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ')
  const all = [...h.querySelectorAll('i')]
  let last
  h.onpointermove = h.onpointerdown = (e) => {
    const c = document.elementFromPoint(e.clientX, e.clientY), i = all.indexOf(c)
    if (i < 0 || c === last) return
    last = c
    play(midi(28 + (i % 15)), 0.3)
    if (!CALM) c.animate([{ transform: 'none' }, { transform: 'translateY(-.28em)', color: h.dataset.hit || '#9A6B00', offset: 0.3 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })
  }
  h.onpointerleave = () => { last = null }
}
/** a pencil line over the music that rubs itself out; computers only */
function pencil(box) {
  const c = document.createElement('canvas'); let P = [], busy = false
  c.className = 'pencil'; c.setAttribute('aria-hidden', 'true'); box.append(c)
  const draw = () => {
    const [x] = pen(c), now = performance.now()
    P = P.filter((p) => now - p.t < 1800); x.lineCap = 'round'
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (b.up) continue; x.strokeStyle = `rgba(70,80,100,${0.7 * (1 - (now - b.t) / 1800)})`; x.lineWidth = 2.2 + Math.sin(i) * 0.6; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke() }
    busy = P.length > 0
    if (busy) requestAnimationFrame(draw)
  }
  let off = true
  box.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !e.target.closest('.music,.lines,.ode')) { off = true; return }
    const r = box.getBoundingClientRect()
    P.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), up: off }); off = false
    if (!busy) { busy = true; requestAnimationFrame(draw) }
  })
}
addEventListener('DOMContentLoaded', () => {
  if (!CALM && matchMedia('(hover:hover)').matches) document.querySelectorAll('.play,.margin').forEach(pencil)
  // buttons sound like the keys they look like
  document.addEventListener('pointerdown', (e) => { const b = e.target.closest('.button,.pianokeys a'); if (b) play(midi(28 + 2 * (b.parentNode.className === 'pianokeys' ? [...b.parentNode.children].indexOf(b) : 0)), 0.6) })
})
