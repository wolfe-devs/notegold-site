// Sight reading trainer: four fresh bars, played in order. Uses the helpers and the piano in practice.js.
{
  const QUARTER = 'M7.8 10C14.9 10 23.6 3.4 23.6 -3.4C23.6 -7.4 20.4 -10 15.8 -10C7 -10 0 -3.5 0 3.4C0 7.5 3.4 10 7.8 10Z'
  const HALF = 'M7.8 10C21 10 23.6 -0.7 23.6 -3.4C23.6 -7.4 20.3 -10 15.7 -10C3.8 -10 0 -0.8 0 3.4C0 7.6 3.4 10 7.8 10ZM13.8 3.7C10.2 6.1 7.8 7 6 7C4.3 7 3.4 6.1 2.8 5.1C2.6 4.6 2.3 4.1 2.3 3.5C2.3 1.8 4.1 -0.4 9.6 -3.6C13.6 -5.9 16.1 -6.7 17.7 -6.7C19.2 -6.7 20.1 -6 20.6 -5C20.9 -4.6 21.1 -4.1 21.1 -3.5C21.1 -1.9 19.4 0 13.8 3.7Z'
  const FOUR = 'M29 5.9V-11.2C29 -11.8 28.9 -12.6 28 -12.6C27.3 -12.6 26.9 -12.4 26.4 -11.8L18.8 -2.6C18.5 -2.2 18.1 -1.8 18.1 -0.8V5.9H7.3C13.7 0.5 26.5 -17.7 26.7 -18.6C26.7 -18.7 26.8 -18.8 26.8 -19C26.8 -19.6 26.2 -20.1 25.6 -20.1C24.9 -20.1 21.6 -19.9 20.2 -19.9C18.7 -19.9 15.1 -20.1 14.5 -20.1C13.8 -20.1 12.6 -19.8 12.6 -18.6C12.6 -8.6 4.8 2.5 2.4 5.8L1.9 6.5C1.9 6.6 1.8 6.6 1.8 6.7C1.7 7 1.6 7.4 1.6 7.6C1.6 8.4 2.2 9 3.2 9H18.1V14C18.1 16.2 16.3 16.8 14.9 16.8C13.6 16.8 13 17.5 13 18.3C13 19.1 13.4 20 14.6 20H31.6C32.4 20 33.2 19.4 33.2 18.3C33.2 17.2 32.2 16.7 31.4 16.7C30.6 16.7 29 16.2 29 13.7V9H34.8C35.6 9 36 8.4 36 7.4C36 6.5 35.7 5.9 34.8 5.9Z'
  const el = document.querySelector('.reading')
  // lowest and highest note of each range, in white keys from C0
  const RANGE = { five: { treble: [28, 32], bass: [21, 25] }, octave: { treble: [28, 35], bass: [21, 28] }, staff: { treble: [30, 38], bass: [18, 26] } }
  const pick = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  el.innerHTML = `<div class="play"><div class="count"></div><div class="lines"></div><p class="say" role="status"></p><div class="keys" role="group" aria-label="Piano keys">${KEYS}</div></div><div class="done" hidden></div>
<div class="extras"><button type="button" class="again new">New music</button><button type="button" class="again hear">Hear it</button><label><input type="checkbox" class="names" checked> Letters on the keys</label><label><input type="checkbox" class="sound" checked> Sound</label></div>
<div class="choices">${pick('rclef', 'Clef', [['treble', 'Treble'], ['bass', 'Bass']], 'treble')}${pick('rrange', 'Notes', [['five', 'Five notes'], ['octave', 'One octave'], ['staff', 'Whole staff']], 'five')}${pick('rhythm', 'Rhythm', [['quarter', 'Quarter notes'], ['half', 'Quarters and halves']], 'quarter')}</div>`
  const $ = (s) => el.querySelector(s), val = (n) => el.querySelector(`[name=${n}]:checked`).value
  let music, at, missed, miss, started, clef, timers = []

  /** mostly steps and small skips, home to C at the end, so it sounds like a tune */
  function compose() {
    const [lo, hi] = RANGE[val('rrange')][clef], home = [...Array(hi - lo + 1)].map((_, i) => lo + i).filter((n) => n % 7 === 0)[0]
    const list = []
    let n = home
    for (let bar = 0; bar < 4; bar++) for (let beat = 0; beat < 4;) {
      const last = bar === 3 && beat === 2, len = last || (val('rhythm') === 'half' && beat % 2 === 0 && Math.random() < 0.35) ? 2 : 1
      if (last) n = home
      else if (list.length) {
        const by = [1, 1, 1, 2, 2, 3, 4][Math.floor(Math.random() * 7)], up = Math.random() < 0.5 ? by : -by
        n = n + up >= lo && n + up <= hi ? n + up : n - up >= lo && n - up <= hi ? n - up : n + 1 <= hi ? n + 1 : n - 1
      }
      list.push({ n, len, bar, beat })
      beat += len
    }
    return list
  }
  function draw() {
    const X = (q) => 142 + (q.bar % 2) * 226 + q.beat * 52, low = clef === 'treble' ? 30 : 18
    $('.lines').innerHTML = [0, 1].map((row) => {
      const part = music.map((q, i) => ({ ...q, i })).filter((q) => q.bar >> 1 === row)
      return `<svg viewBox="0 30 600 150" role="img" aria-label="Line ${row + 1}, two bars in 4/4"><path stroke="#14141A" stroke-width="1.8" d="${[60, 80, 100, 120, 140].map((y) => `M0 ${y}H598`).join('')}M348 60v80${row ? 'M586 60v80' : 'M597 60v80'}"/>${row ? '<path fill="#14141A" d="M591 59h7v82h-7z"/>' : ''}<path fill="#14141A" transform="translate(12 ${clef === 'treble' ? 120 : 80})" d="${CLEF[clef]}"/>${row ? '' : `<path fill="#14141A" transform="translate(78 80)" d="${FOUR}"/><path fill="#14141A" transform="translate(78 120)" d="${FOUR}"/>`}${part.map((q) => {
        const y = 140 - 10 * (q.n - low), x = X(q), up = y > 100, color = q.i < at ? '#2F7D4A' : q.i === at ? '#9A6B00' : '#14141A'
        return `<g>${q.i === at ? `<path fill="#FFEDB3" d="M${x - 23} 34h46v142h-46z"/><path stroke="#14141A" stroke-width="1.8" d="${[60, 80, 100, 120, 140].map((l) => `M${x - 23} ${l}h46`).join('')}"/>` : ''}${y >= 160 ? `<path stroke="#14141A" stroke-width="2.4" d="M${x - 20} 160h40"/>` : ''}<path stroke="${color}" stroke-width="2.4" d="M${up ? x + 10.6 : x - 10.6} ${y}v${up ? -62 : 62}"/><path fill="${color}" transform="translate(${x - 11.8} ${y})" d="${q.len === 2 ? HALF : QUARTER}"/></g>`
      }).join('')}</svg>`
    }).join('')
    $('.count').textContent = at < music.length ? `Note ${at + 1} of ${music.length}` : ''
  }
  function start() {
    timers.forEach(clearTimeout)
    clef = val('rclef'); music = compose(); at = 0; missed = new Set(); miss = 0; started = 0
    $('.play').hidden = false; $('.done').hidden = true
    $('.say').textContent = 'Play the gold note. The music waits for you.'
    clear(); draw()
  }
  const clear = () => el.querySelectorAll('.keys button').forEach((b) => b.classList.remove('right', 'wrong', 'help'))
  function answer(key) {
    if ($('.play').hidden || at >= music.length) return
    timers.forEach(clearTimeout)
    started ||= Date.now()
    const q = music[at], want = letter(q.n), b = $(`[data-key="${key}"]`)
    if ($('.sound').checked) press(q.n, key)
    clear()
    if (key === want) {
      at++; miss = 0
      b.classList.add('right'); timers = [setTimeout(clear, 250)]
      $('.say').textContent = ''
      draw()
      if (at === music.length) timers.push(setTimeout(finish, 700))
      return
    }
    missed.add(at); miss++
    b.classList.add('wrong')
    if (miss > 1) $(`[data-key="${want}"]`).classList.add('help')
    $('.say').textContent = miss > 1 ? `This one is ${want}. Press the gold key.` : `Not ${key.replace('#', ' sharp')}. Try again.`
  }
  function finish() {
    const secs = Math.max(1, Math.round((Date.now() - started) / 1000)), clean = music.length - missed.size
    $('.play').hidden = true; $('.done').hidden = false
    $('.done').innerHTML = `<h3 tabindex="-1">${clean} of ${music.length} on the first try</h3><p>Four bars in ${secs} seconds. ${clean === music.length ? 'Every note right. Try a wider range or the other clef.' : 'Read something new each time, a little slower, and look one note ahead.'}</p><button type="button" class="again">Read new music</button><p class="pitch">In NoteGold you read whole songs, and the music waits for you.</p><a class="button" href="${el.dataset.app}">Get NoteGold for iPhone and iPad</a>`
    $('.done .again').onclick = () => { start(); $('.keys button').focus() }
    $('.done h3').focus()
  }
  $('.keys').onclick = (e) => { const b = e.target.closest('button'); if (b) answer(b.dataset.key) }
  $('.new').onclick = start
  $('.hear').onclick = () => { if ($('.play').hidden) return; timers.forEach(clearTimeout); let t = 0; timers = music.map((q) => { const id = setTimeout(() => play(midi(q.n)), t); t += q.len * 600; return id }) }
  el.onchange = (e) => { if (e.target.type === 'radio') start(); else if (e.target.className === 'names') $('.keys').classList.toggle('bare', !e.target.checked) }
  addEventListener('keydown', (e) => { const k = e.key.toUpperCase(); if (k.length === 1 && LETTERS.includes(k) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) answer(k) })
  start()
}
