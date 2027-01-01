// One-minute reading test: how many notes you get right in 60 seconds. Uses the helpers and the piano in practice.js.
{
  const el = document.querySelector('.speed'), LONG = 60
  el.innerHTML = `<div class="play"><div class="count">60 seconds</div><div class="music"></div><p class="say" role="status">The minute starts with your first key.</p><div class="keys" role="group" aria-label="Piano keys">${KEYS}</div></div><div class="done" hidden></div>
<div class="extras"><label><input type="checkbox" class="names"> Letters on the keys</label><label><input type="checkbox" class="sound" checked> Sound</label></div>
<div class="choices"><fieldset><legend>Clef</legend>${[['treble', 'Treble'], ['bass', 'Bass'], ['both', 'Both']].map(([v, t], i) => `<label><input type="radio" name="sclef" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset></div>`
  const $ = (s) => el.querySelector(s), keys = $('.keys'), say = $('.say')
  let clef = 'treble', q, right, wrong, missed, ends, clock, wait, next
  keys.classList.add('bare')

  function ask() {
    wait = false
    const from = pool(clef, 'staff').filter((p) => !q || p.n !== q.n || p.clef !== q.clef)
    q = from[Math.floor(Math.random() * from.length)]
    $('.music').innerHTML = staff(q, '', clef === 'both')
    keys.querySelectorAll('button').forEach((b) => b.classList.remove('right', 'wrong'))
  }
  function start() {
    clearInterval(clock)
    clearTimeout(next)
    right = wrong = ends = 0
    missed = new Map()
    $('.play').hidden = false
    $('.done').hidden = true
    $('.count').textContent = '60 seconds'
    say.textContent = 'The minute starts with your first key.'
    ask()
  }
  function finish() {
    clearInterval(clock)
    clearTimeout(next)
    let best = 0
    try { best = +localStorage.getItem('speed-' + clef) || 0; if (right > best) localStorage.setItem('speed-' + clef, right) } catch { /* private window */ }
    const slow = [...missed.values()].sort((a, b) => b.times - a.times).slice(0, 3).map(({ q }) => `${letter(q.n)} (${q.clef} clef, ${place(q)})`)
    $('.play').hidden = true
    const done = $('.done')
    done.hidden = false
    done.innerHTML = `<h3 tabindex="-1">${right} ${right === 1 ? 'note' : 'notes'} in a minute</h3><p>${wrong ? `${wrong} wrong ${wrong === 1 ? 'key' : 'keys'}. ` : right ? 'No wrong keys. ' : ''}${best ? (right > best ? `Your best was ${best}, so this is a new one. ` : `Your best is ${best}. `) : ''}${slow.length ? `Work on: ${slow.join(', ')}.` : ''}</p>
<button type="button" class="again">Try again</button><p class="pitch">NoteGold remembers the notes you miss and brings them back until you know them.</p><a class="button" href="${el.dataset.app}">Get NoteGold for iPhone and iPad</a>`
    done.querySelector('.again').onclick = () => { start(); keys.querySelector('button').focus() }
    done.querySelector('h3').focus()
  }
  function answer(key) {
    if (wait || $('.play').hidden) return
    if (!ends) {
      ends = Date.now() + LONG * 1000
      say.textContent = 'Go.'
      clock = setInterval(() => {
        const left = Math.ceil((ends - Date.now()) / 1000)
        if (left <= 0) finish()
        else $('.count').textContent = `${left} ${left === 1 ? 'second' : 'seconds'}, ${right} right`
      }, 200)
    }
    if ($('.sound').checked) press(q.n, key)
    const b = keys.querySelector(`[data-key="${key}"]`)
    if (key === letter(q.n)) {
      right++
      wait = true
      b.classList.add('right')
      say.textContent = `Yes, ${key}.`
      next = setTimeout(ask, 120)
      return
    }
    wrong++
    b.classList.add('wrong')
    const id = q.clef + q.n
    missed.set(id, { q, times: (missed.get(id)?.times || 0) + 1 })
    say.textContent = `Not ${key.replace('#', ' sharp')}.`
  }
  keys.onclick = (e) => { const b = e.target.closest('button'); if (b) answer(b.dataset.key) }
  el.onchange = (e) => {
    if (e.target.type === 'radio') { clef = e.target.value; q = undefined; start() }
    else if (e.target.className === 'names') keys.classList.toggle('bare', !e.target.checked)
  }
  addEventListener('keydown', (e) => {
    const k = e.key.toUpperCase()
    if (k.length === 1 && LETTERS.includes(k) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) answer(k)
  })
  start()
}
