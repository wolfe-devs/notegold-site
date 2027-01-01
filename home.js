// The moving parts of the home page. Uses practice.js and effects.js.
{
  const $ = (s) => document.querySelector(s)
  // a wave across all 88 keys
  {
    const c = $('.wave'), v = new Float32Array(52), u = new Float32Array(52); let last = null, rest = 0
    const go = (e, pressed) => { const r = c.getBoundingClientRect(), i = Math.min(51, Math.max(0, Math.floor((e.clientX - r.left) / r.width * 52))); rest = 3; if (i === last && !pressed) return; last = i; v[i] = 1; if (pressed || e.buttons) play(midi(i + 5)) }
    c.onpointermove = (e) => go(e); c.onpointerdown = (e) => go(e, true); c.onpointerleave = () => { last = null }
    moving(c, (t, dt) => {
      rest -= dt
      if (rest < 0 && !CALM) { const i = Math.floor((t * 14) % 90); if (i < 52) v[i] = 0.8 }
      const [x, w, h] = pen(c), k = w / 52, top = h * 0.36
      for (let i = 0; i < 52; i++) { const a = u[i - 1] ?? 0, b = u[i + 1] ?? 0; v[i] += ((a + b) / 2 - u[i]) * dt * 60 - u[i] * dt * 26; v[i] *= Math.exp(-dt * 5); u[i] = Math.max(-1, Math.min(1.2, u[i] + v[i] * dt * 9)) }
      for (let i = 0; i < 52; i++) { const d = Math.max(0, u[i]) * h * 0.11; x.fillStyle = '#C9A05C'; x.fillRect(i * k + k * 0.38, top - 30 - d * 2.2, k * 0.24, 40 + d * 2.2); x.fillStyle = '#F4EBDD'; x.beginPath(); x.roundRect(i * k + k * 0.12, top - 46 - d * 2.2, k * 0.76, 20, Math.min(5, k * 0.3)); x.fill(); x.fillStyle = (i + 5) % 7 === 0 ? '#F5C94E' : '#FFFDF8'; x.fillRect(i * k + 0.6, top + d * 0.5, k - 1.2, h) }
      for (let i = 0; i < 51; i++) if (![2, 6].includes((i + 5) % 7)) { x.fillStyle = '#14141A'; x.fillRect(i * k + k * 0.69, top + Math.max(0, u[i]) * 14, k * 0.62, (h - top) * 0.6) }
    })
  }
  // the old rhyme, crossed out when it comes into view
  {
    const box = $('.rhyme'), part = (s, frames, duration, delay) => box.querySelector(s).animate(frames, { duration, delay, easing: 'ease-in-out', fill: 'both' })
    const go = () => { if (CALM) return; part('s path', [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 700, 500); part('h2 span', [{ opacity: 0 }, { opacity: 1 }], 400, 1200); part('.note', [{ opacity: 0 }, { opacity: 1 }], 300, 1500) }
    box.querySelector('.again').onclick = go
    box.querySelector('.g').onclick = () => play(midi(32))
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go() } }, { threshold: 0.5 })
    io.observe(box)
  }
  // falling notes on one side, the same song as sheet music on the other
  {
    const box = $('.sides'), c = box.querySelector('canvas'), r = box.querySelector('input'), set = () => box.style.setProperty('--at', r.value + '%')
    r.oninput = set; set()
    const SONG = [30, 30, 31, 32, 32, 31, 30, 29, 28, 28, 29, 30, 30, 29, 29].map((n, i) => [n, [1.5, 0.5, 2][i - 12] || 1]), B = 62
    let at = 0; const song = SONG.map(([n, l]) => { const q = [n, l, at]; at += l; return q })
    moving(c, (t) => {
      const [x, w, h] = pen(c), k = w / 12, floor = h - 54, run = at * B + h
      for (const [n, l, s] of song) { const y = ((t + 6) * 65) % run - s * B; x.fillStyle = '#F5C94E'; x.beginPath(); x.roundRect((n - 27) * k + 4, y - l * B + 4, k - 8, l * B - 8, 8); x.fill() }
      x.fillStyle = '#14141A'; x.fillRect(0, floor, w, 54)
      for (let i = 0; i < 12; i++) { x.fillStyle = '#fff'; x.fillRect(i * k + 1, floor, k - 2, 54) }
      for (let i = 0; i < 11; i++) if (![2, 6].includes((i + 27) % 7)) { x.fillStyle = '#14141A'; x.fillRect((i + 0.7) * k, floor, k * 0.6, 32) }
    })
  }
  // words that get louder as the page scrolls
  {
    const box = $('.louder'), words = [...box.querySelectorAll('span')], line = box.querySelector('path')
    const f = () => { const r = box.getBoundingClientRect(), q = CALM ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.25))); words.forEach((e, i) => { const on = Math.max(0, Math.min(1, q * 1.3 * words.length - i)); e.style.transform = `scale(${0.72 + 0.28 * on})`; e.style.opacity = 0.62 + 0.38 * on }); line.style.clipPath = `inset(-4px ${100 - q * 100}% -4px 0)` }
    addEventListener('scroll', f, { passive: true }); f()
  }
  // Free and Premium, each with its own chord
  document.querySelectorAll('.book>div').forEach((b, i) => { b.onclick = () => (i ? [28, 30, 32, 34] : [28, 30, 32]).forEach((n) => play(midi(n), 0.45)) })
  // the app's themes and piano keys
  {
    const box = $('.looks'), keys = [...box.querySelectorAll('.mkeys>svg')]
    box.onchange = ({ target: r }) => {
      if (r.name === 'theme') { box.style.cssText = r.value; play(midi(32), 0.4); return }
      const [white, black, edge, label, paint, dark] = KEYLOOKS[r.value]
      for (const s of keys) {
        const b = s.classList.contains('b'), key = s.querySelector('rect')
        key.style.fill = b ? black : white
        if (!b) { key.style.stroke = edge; s.querySelector('text').style.fill = label }
        s.querySelector('.p').innerHTML = b ? dark : paint[s.dataset.i]
      }
      play(midi(28), 0.4)
    }
    // a page kept by the browser comes back with the old choice still pressed
    box.querySelectorAll('input').forEach((r) => { r.checked = r.defaultChecked })
  }
  // gold leaf: the light follows the pointer, or the phone
  {
    const g = $('.leaf'), box = g.closest('section'); let x = 0.3, to = 0.3, hold = 0
    box.addEventListener('pointermove', (e) => { const r = g.getBoundingClientRect(); to = Math.max(-0.2, Math.min(1.2, (e.clientX - r.left) / r.width)); hold = 3 })
    addEventListener('deviceorientation', (e) => { if (e.gamma) { to = 0.5 + e.gamma / 60; hold = 1 } })
    moving(g, (t, dt) => { hold -= dt; if (hold < 0) to = CALM ? 0.4 : 0.5 + Math.sin(t * 0.6) * 0.45; x += (to - x) * (CALM ? 1 : Math.min(1, dt * 5)); g.style.setProperty('--x', x * 100 + '%') })
  }
  // hold the fermata to open the App Store
  {
    const b = $('.fermata'), fill = b.querySelector('.fill'), text = b.querySelector('span'); let v = 0, on = false, last = 0
    const loop = (ms) => {
      const dt = Math.min(0.05, (ms - last) / 1000); last = ms
      v = Math.max(0, Math.min(1, v + (on ? dt / 1.3 : -dt * 2)))
      fill.style.strokeDasharray = `${v * 100} 200`; fill.style.opacity = v ? 1 : 0
      if (v === 1) { on = false; v = 0; text.textContent = 'Opening the App Store'; play(midi(35)); location.href = b.dataset.app; setTimeout(() => { text.textContent = 'Or hold the fermata'; fill.style.opacity = 0 }, 2500); return }
      if (on || v) requestAnimationFrame(loop)
    }
    const down = () => { if (on) return; on = true; play(midi(28)); play(midi(32), 0.5); last = performance.now(); if (!v) requestAnimationFrame(loop) }, up = () => { on = false }
    b.onpointerdown = down; b.onpointerup = b.onpointerleave = b.onpointercancel = b.onblur = up; b.oncontextmenu = (e) => e.preventDefault()
    b.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down() } }; b.onkeyup = up
  }
  // the app videos load as they come near; a slow one gets a count-in
  {
    const count = (fig) => { const n = document.createElement('b'); let i = 0; n.className = 'countin'; n.setAttribute('aria-hidden', 'true'); fig.append(n); const beat = () => { n.textContent = (i++ % 4) + 1; if (!CALM) n.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }) }; beat(); const id = setInterval(beat, 480); return () => { clearInterval(id); n.remove() } }
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
      if (on) v.poster = v.dataset.poster
      if (CALM) { v.controls = true; return }
      if (!on) { v.pause(); return }
      v.play().catch(() => {})
      if (v.readyState < 3 && !v.waiting) v.waiting = setTimeout(() => { if (v.readyState < 3) { const stop = count(v.parentNode); v.addEventListener('playing', stop, { once: true }); v.addEventListener('error', stop, { once: true, capture: true }) } }, 1000)
    }), { rootMargin: '200px' })
    document.querySelectorAll('video').forEach((v) => io.observe(v))
  }
}
