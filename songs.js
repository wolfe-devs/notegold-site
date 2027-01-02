// Easy songs with letters: pick a song, play it in order, and take the letters away. Uses the helpers and the piano in practice.js.
// SONGS comes from tools/songs.py: beats in a bar, then [note, beats] for every bar.
{
  const el = document.querySelector('.songs'), LETTERED = { all: 'Every note', first: 'First in each bar', none: 'None' }
  const pick = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  el.innerHTML = `<div class="choices">${pick('song', 'Song', SONGS.map((s, i) => [String(i), s.name]), '0')}${pick('lettered', 'Letters over the notes', Object.entries(LETTERED), 'all')}</div>
<section class="sheet"><h3></h3><div class="lines"></div><footer>Free at notegold.app</footer></section><p class="say" role="status"></p><div class="keys" role="group" aria-label="Piano keys">${KEYS}</div>
<div class="extras"><button type="button" class="again hear">Hear it</button><button type="button" class="again over">Start over</button><button type="button" class="again print">Print</button><label><input type="checkbox" class="names" checked> Letters on the keys</label></div>`
  const $ = (s) => el.querySelector(s), val = (n) => el.querySelector(`[name=${n}]:checked`).value
  let song, notes, at, miss, lit, timers = [], across, paper = false

  function open() {
    song = SONGS[val('song')]
    notes = song.bars.flatMap((bar, b) => { let beat = 0; return bar.map(([n, len], i) => { const q = { n, len, bar: b, beat, first: !i }; beat += len; return q }) })
    $('h3').textContent = song.name
    restart()
  }
  function restart() {
    timers.forEach(clearTimeout)
    at = miss = 0
    lit = -1
    $('.say').textContent = 'Play the gold note. The music waits for you.'
    clear()
    draw()
  }
  const total = (bar) => bar.reduce((t, [, len]) => t + len, 0)
  /** bars that share a line; a short first bar goes along with the next ones */
  function rows() {
    const pickup = total(song.bars[0]) < song.beats ? 1 : 0, list = []
    for (let b = 0; b < song.bars.length;) { const end = b + across + (b ? 0 : pickup); list.push([b, Math.min(end, song.bars.length)]); b = end }
    return list
  }
  function draw() {
    const W = across === 4 ? 1040 : 560, how = val('lettered'), ink = '#14141A'
    $('.lines').innerHTML = rows().map(([from, to], row) => {
      const left = row ? 74 : 122, beats = song.bars.slice(from, to).reduce((t, b) => t + total(b), 0), gap = 44, wide = (W - left - gap * (to - from)) / beats, start = []
      let x = left
      for (let b = from; b < to; b++) { start[b] = x; x += total(song.bars[b]) * wide + gap }
      const last = to === song.bars.length, parts = notes.map((q, i) => ({ ...q, i, x: start[q.bar] + 28 + q.beat * wide, y: 140 - 10 * (q.n - 30) })).filter((q) => q.bar >= from && q.bar < to)
      const out = parts.map((q, k) => {
        const up = q.y > 100, color = paper ? ink : q.i < at ? '#2F7D4A' : q.i === at || q.i === lit ? '#9A6B00' : ink, mate = (o) => o && o.len === 0.5 && o.bar === q.bar && Math.floor(o.beat) === Math.floor(q.beat), sx = up ? q.x + 10.6 : q.x - 10.6, end = q.y + (up ? -60 : 60)
        const next = parts[k + 1], pair = q.len === 0.5 && mate(next), second = q.len === 0.5 && mate(parts[k - 1]), head = q.len >= 4 ? [HEAD, 16.9] : [q.len >= 2 ? HALF : QUARTER, 11.8]
        // two eighths in one beat share a beam; they always sit close together in these songs
        return `${!paper && (q.i === at || q.i === lit) ? `<path fill="#FFEDB3" d="M${q.x - 23} 16h46v164h-46z"/><path stroke="${ink}" stroke-width="1.8" d="${[60, 80, 100, 120, 140].map((l) => `M${q.x - 23} ${l}h46`).join('')}"/>` : ''}${q.y >= 160 ? `<path stroke="${ink}" stroke-width="2.4" d="M${q.x - 20} 160h40"/>` : ''}${q.len < 4 ? `<path stroke="${color}" stroke-width="2.4" d="M${sx} ${q.y}V${end}"/>` : ''}<path fill="${color}" transform="translate(${q.x - head[1]} ${q.y})" d="${head[0]}"/>${q.len === 3 || q.len === 1.5 ? `<circle fill="${color}" cx="${q.x + 22}" cy="${(q.n - 30) % 2 ? q.y : q.y - 10}" r="4"/>` : ''}${pair ? `<path fill="${ink}" d="M${sx - 1.2} ${end - 4}L${next.x + (up ? 10.6 : -10.6) + 1.2} ${next.y + (up ? -60 : 60) - 4}v9L${sx - 1.2} ${end + 5}z"/>` : ''}${q.len === 0.5 && !pair && !second ? `<path fill="${color}" transform="translate(${sx - 1.2} ${end})" d="${FLAG}"/>` : ''}${how === 'all' || (how === 'first' && q.first) ? `<text x="${q.x}" y="38">${letter(q.n)}</text>` : ''}`
      }).join('')
      const edge = W - (last ? 12 : 1)
      return `<svg viewBox="0 12 ${W} 172" role="img" aria-label="${song.name}, line ${row + 1}"><path stroke="${ink}" stroke-width="1.8" d="${[60, 80, 100, 120, 140].map((y) => `M0 ${y}H${W - 1}`).join('')}${start.slice(from + 1, to).map((s) => `M${s} 60v80`).join('')}M${edge} 60v80"/>${last ? `<path fill="${ink}" d="M${W - 7} 59h7v82h-7z"/>` : ''}<path fill="${ink}" transform="translate(12 120)" d="${CLEF.treble}"/>${row ? '' : `<path fill="${ink}" transform="translate(80 80)" d="${song.beats === 3 ? THREE : FOUR}"/><path fill="${ink}" transform="translate(78 120)" d="${FOUR}"/>`}${out}</svg>`
    }).join('')
  }
  const clear = () => el.querySelectorAll('.keys button').forEach((b) => b.classList.remove('right', 'wrong', 'help'))
  function answer(key) {
    timers.forEach(clearTimeout)
    lit = -1
    if (at >= notes.length) restart()
    const q = notes[at], want = letter(q.n), b = $(`[data-key="${key}"]`)
    press(q.n, key)
    clear()
    if (key === want) {
      at++
      miss = 0
      b.classList.add('right')
      timers = [setTimeout(clear, 250)]
      $('.say').textContent = at < notes.length ? '' : { all: 'That’s the whole song. Now try it with only the first letter in each bar.', first: 'Well read. Now turn the letters off.', none: 'You read the whole song without letters.' }[val('lettered')]
      draw()
      return
    }
    miss++
    b.classList.add('wrong')
    if (miss > 1) $(`[data-key="${want}"]`).classList.add('help')
    $('.say').textContent = miss > 1 ? `This one is ${want}. Press the gold key.` : `Not ${key.replace('#', ' sharp')}. Try again.`
    draw()
  }
  $('.keys').onclick = (e) => { const b = e.target.closest('button'); if (b) answer(b.dataset.key) }
  $('.over').onclick = restart
  $('.print').onclick = () => print()
  // on paper: all black, four bars to a line
  addEventListener('beforeprint', () => { paper = true; across = 4; draw() })
  addEventListener('afterprint', () => { paper = false; fit() })
  $('.hear').onclick = () => {
    restart()
    at = -1
    let t = 0
    timers = notes.map((q, i) => { const id = setTimeout(() => { lit = i; draw(); play(midi(q.n)) }, t); t += q.len * 520; return id })
    timers.push(setTimeout(restart, t + 200))
  }
  el.onchange = (e) => { if (e.target.name === 'song') open(); else if (e.target.name === 'lettered') restart(); else if (e.target.className === 'names') $('.keys').classList.toggle('bare', !e.target.checked) }
  addEventListener('keydown', (e) => { const k = e.key.toUpperCase(); if (k.length === 1 && LETTERS.includes(k) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) answer(k) })
  const small = matchMedia('(max-width:700px)')
  const fit = () => { across = small.matches ? 2 : 4; draw() }
  across = small.matches ? 2 : 4
  open()
  small.onchange = fit
}
