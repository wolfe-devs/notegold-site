// Helpers every page has, and the note reading practice: trainer(<div class="trainer" data-clef="treble|bass|both" data-notes="staff|lines|spaces|ledger">).
// Notes are counted in white keys: C4 (middle C) is 28, D4 is 29 and so on.
const LETTERS = 'CDEFGAB', SEMIS = [0, 2, 4, 5, 7, 9, 11], ROUND = 10
const BOTTOM = { treble: 30, bass: 18 } // the bottom line: E4, G2
const CLEF = {
  treble: 'M30.1 -33.2C29.9 -34.2 30.1 -34.2 30.6 -34.7C31.8 -35.9 33.5 -37.6 35 -39.3C41.8 -46.6 45.8 -56.2 45.8 -65.2C45.8 -72.2 43.8 -79 40.6 -83.8C39.4 -85.6 37.3 -87.8 36.4 -87.8C35.3 -87.8 32.8 -85.8 31.2 -84C25.3 -77.4 23.4 -67.4 23.4 -59.1C23.4 -54.5 23.9 -49.3 24.5 -46C24.6 -45 24.7 -44.9 23.8 -44.1C18.6 -39.8 13.1 -35 9 -29.8C3.4 -23 0 -15.5 0 -7C0 7 9.5 20.2 29.1 20.2C31 20.2 33 20 34.6 19.7C35.5 19.5 35.7 19.4 35.8 20.4C36.8 25.8 38 32.7 38 36.5C38 48.3 30 49.8 25.3 49.8C21 49.8 18.9 48.5 18.9 47.4C18.9 46.9 19.6 46.6 21.4 46.1C23.9 45.4 26.8 43.2 26.8 38.6C26.8 34.2 24 30.4 19.1 30.4C13.8 30.4 10.6 34.6 10.6 39.6C10.6 44.8 13.7 52.6 25.8 52.6C31.1 52.6 41.5 50.2 41.5 36.6C41.5 32.1 40.1 24.5 39.2 19.5C39 18.6 39.1 18.6 40.2 18.2C48.3 15 53.7 8.2 53.7 -0.9C53.7 -11.1 46.2 -20.2 34.4 -20.2C32.3 -20.2 32.3 -20.2 32.1 -21.6ZM37.6 -75.4C40.2 -75.4 42.4 -73.3 42.4 -68.9C42.4 -63.4 39.8 -58.2 33.5 -52C32.2 -50.7 30.3 -48.9 28.5 -47.3C27.9 -46.8 27.6 -46.9 27.4 -47.9C27.1 -50 27 -52.7 27 -55.3C27 -67.8 32.7 -75.4 37.6 -75.4ZM28.9 -21C29.1 -19.4 29.1 -19.5 27.7 -19C20.6 -16.6 16.1 -10.3 16.1 -3.5C16.1 3.7 19.8 8.8 25.3 10.6C25.9 10.9 26.9 11.1 27.4 11.1C28.1 11.1 28.4 10.7 28.4 10.2C28.4 9.7 27.8 9.4 27.2 9.2C23.8 7.8 21.4 4.3 21.4 0.6C21.4 -3.9 24.6 -7.4 29.4 -8.7C30.7 -9 30.9 -9 31 -8.1L35 15.8C35.2 16.6 35.1 16.6 33.9 16.9C32.6 17.1 31 17.3 29.4 17.3C15.4 17.3 6.4 9.5 6.4 -1.6C6.4 -6.3 7.2 -12.6 13.8 -20.2C18.6 -25.5 22.3 -28.5 26.1 -31.5C26.9 -32.2 27 -32.1 27.2 -31.2ZM34.4 -8.2C34.2 -9.2 34.3 -9.4 35.3 -9.4C41.8 -8.8 47.1 -3.4 47.1 3.7C47.1 8.7 44.1 12.8 39.6 15C38.6 15.5 38.5 15.5 38.3 14.6Z',
  bass: 'M20.2 -21C6.2 -21 0 -10.8 0 -3.1C0 3.3 3.4 8.8 9.8 8.8C14.9 8.8 18.3 5.3 18.3 0.3C18.3 -4.8 14.6 -8 10.6 -8C8.5 -8 7.7 -7.4 6.6 -7.4C5.6 -7.4 5.4 -8.1 5.4 -8.9C5.4 -12.1 10.2 -17.9 18.3 -17.9C26.8 -17.9 30.5 -9.6 30.5 3C30.5 11.2 28.7 20.8 23.8 28.5C19 35.9 10.7 42.7 0.8 48.4C0.1 48.8 -0.4 49.2 -0.4 49.8C-0.4 50.3 -0.1 50.8 0.6 50.8C1 50.8 1.5 50.6 2 50.4C12.6 45.2 22.9 39.1 31.4 30C38.3 22.5 42.5 12.7 42.5 2.2C42.5 -11.7 34 -21 20.2 -21ZM50.3 -14.4C47.8 -14.4 45.9 -12.5 45.9 -10C45.9 -7.5 47.8 -5.6 50.3 -5.6C52.8 -5.6 54.7 -7.5 54.7 -10C54.7 -12.5 52.8 -14.4 50.3 -14.4ZM50.4 5.7C47.9 5.7 46.1 7.5 46.1 10C46.1 12.5 47.9 14.3 50.4 14.3C52.9 14.3 54.7 12.5 54.7 10C54.7 7.5 52.9 5.7 50.4 5.7Z',
}
const HEAD = 'M17.3 -10C6.6 -10 0 -5.6 0 -0.2C0 5.2 4.6 10 16.5 10C29.6 10 33.8 5.4 33.8 -0.2C33.8 -5.8 24.7 -10 17.3 -10ZM8.9 -5C9.8 -7.8 12.7 -8.2 15.2 -8.2C20.7 -8.2 25.1 -2.3 25.1 2.5C25.1 3 25 3.5 25 4C24.6 6 23.4 7.4 21.4 7.8C20.6 8.1 19.8 8.2 19 8.2C18.2 8.2 17.6 8.1 16.9 7.8C15.5 7.4 14.2 6.7 13.1 5.8C12.5 5.2 11.9 4.6 11.4 4C9.8 2.2 8.6 -0.6 8.6 -3.1C8.6 -3.8 8.7 -4.4 8.9 -5Z'

const QUARTER = 'M7.8 10C14.9 10 23.6 3.4 23.6 -3.4C23.6 -7.4 20.4 -10 15.8 -10C7 -10 0 -3.5 0 3.4C0 7.5 3.4 10 7.8 10Z'
const HALF = 'M7.8 10C21 10 23.6 -0.7 23.6 -3.4C23.6 -7.4 20.3 -10 15.7 -10C3.8 -10 0 -0.8 0 3.4C0 7.6 3.4 10 7.8 10ZM13.8 3.7C10.2 6.1 7.8 7 6 7C4.3 7 3.4 6.1 2.8 5.1C2.6 4.6 2.3 4.1 2.3 3.5C2.3 1.8 4.1 -0.4 9.6 -3.6C13.6 -5.9 16.1 -6.7 17.7 -6.7C19.2 -6.7 20.1 -6 20.6 -5C20.9 -4.6 21.1 -4.1 21.1 -3.5C21.1 -1.9 19.4 0 13.8 3.7Z'
const FOUR = 'M29 5.9V-11.2C29 -11.8 28.9 -12.6 28 -12.6C27.3 -12.6 26.9 -12.4 26.4 -11.8L18.8 -2.6C18.5 -2.2 18.1 -1.8 18.1 -0.8V5.9H7.3C13.7 0.5 26.5 -17.7 26.7 -18.6C26.7 -18.7 26.8 -18.8 26.8 -19C26.8 -19.6 26.2 -20.1 25.6 -20.1C24.9 -20.1 21.6 -19.9 20.2 -19.9C18.7 -19.9 15.1 -20.1 14.5 -20.1C13.8 -20.1 12.6 -19.8 12.6 -18.6C12.6 -8.6 4.8 2.5 2.4 5.8L1.9 6.5C1.9 6.6 1.8 6.6 1.8 6.7C1.7 7 1.6 7.4 1.6 7.6C1.6 8.4 2.2 9 3.2 9H18.1V14C18.1 16.2 16.3 16.8 14.9 16.8C13.6 16.8 13 17.5 13 18.3C13 19.1 13.4 20 14.6 20H31.6C32.4 20 33.2 19.4 33.2 18.3C33.2 17.2 32.2 16.7 31.4 16.7C30.6 16.7 29 16.2 29 13.7V9H34.8C35.6 9 36 8.4 36 7.4C36 6.5 35.7 5.9 34.8 5.9Z'
const THREE = 'M17 -19.8C17 -19.8 16.9 -19.8 16.7 -19.8L16.2 -19.9C16.1 -19.9 15.9 -19.9 15.8 -19.9C9 -19.9 2.1 -15.4 2.1 -11.1C2.1 -8.5 3.6 -5 8.6 -4.6H9C12.5 -4.6 14.2 -7.2 14.2 -9.8V-10.5C14 -13.4 12 -13.6 11.6 -13.8C11.2 -13.9 10 -13.8 10 -14.9V-15.2C10.2 -16.6 12.6 -17.2 13.4 -17.2C20.2 -17.2 20.8 -13 20.8 -11V-10.5C20.8 -4.6 16.1 -2.2 11 -2C10.2 -1.9 9.1 -1.5 9.1 -0.6C9.1 0.3 10.5 0.3 11.1 0.3C20.3 0.3 21 6.6 21 7.6C21 16.1 16.7 17 15 17C14.6 17 14.3 17 14.2 17C13.6 16.9 12.1 16.9 12 15.7V15.3C12 13.5 13.8 12.3 13.8 10C13.8 6.6 11.5 4.2 8.1 4.2C7.8 4.2 7.5 4.2 7.2 4.3C5.8 4.6 4.3 5.4 3.4 6.4C2 7.6 1.6 9.5 1.6 11.3C1.8 17.5 7.4 19.9 15.3 20.1H16C23.9 20.1 32.1 16 32.1 9V8.4C31.9 6.1 31.4 4.6 29.8 2.8C29.4 2.2 28.7 1.6 27.9 1.1L26.2 0.2L23.6 -0.6C23.2 -0.6 23 -0.6 22.8 -1C22.7 -1.1 22.7 -1.2 22.7 -1.4C22.7 -1.7 22.8 -2 23 -2.1C23.9 -2.3 24.8 -2.4 25.5 -2.8C28.7 -4.3 30.4 -6.4 30.4 -10.1C30.4 -17.4 20.4 -19.6 17 -19.8Z'
const FLAG = 'M19 63.2C19 63.2 21.1 55.6 21.1 49.4C21.1 39.4 17 29.9 11.9 21.9C7.8 15.6 4.5 8.7 3.2 1C3 -0.2 2.3 -0.7 1.5 -0.7C0.6 -0.7 0 -0.5 0 0.5V19.6C5.3 20.6 12.9 31.4 15.8 38.2C17 41 17.7 45.5 17.7 50.2C17.7 53.8 17.1 57.6 15.8 61.2C15.6 61.7 15.5 62.1 15.5 62.4C15.5 63.7 16.3 64.4 16.8 64.7C16.9 64.8 17 64.8 17.2 64.8C17.8 64.8 18.7 64.3 19 63.2Z'

const letter = (n) => LETTERS[n % 7]
const midi = (n) => 12 * (Math.floor(n / 7) + 1) + SEMIS[n % 7]
/** steps above the bottom line: 0 to 8 is the staff, even numbers are lines */
const steps = (q) => q.n - BOTTOM[q.clef]
const IN = {
  staff: (s) => s >= 0 && s <= 8,
  lines: (s) => s >= 0 && s <= 8 && s % 2 === 0,
  spaces: (s) => s > 0 && s < 8 && s % 2 === 1,
  ledger: (s) => s < 0 || s > 8,
}
const NTH = ['bottom', 'second', 'third', 'fourth', 'top']
function place(q) {
  const s = steps(q)
  if (s >= 0 && s <= 8) return s % 2 ? `${['bottom', 'second', 'third', 'top'][(s - 1) / 2]} space` : `${NTH[s / 2]} line`
  const out = s < 0 ? -s : s - 8, side = s < 0 ? 'below' : 'above'
  return out === 1 ? `just ${side} the staff` : out === 3 ? `just ${side} the first ledger line` : `${out === 2 ? 'first' : 'second'} ledger line ${side}`
}
function pool(clef, notes) {
  const all = []
  for (const c of clef === 'both' ? ['treble', 'bass'] : [clef]) for (let s = -4; s <= 12; s++) if (IN[notes](s)) all.push({ clef: c, n: BOTTOM[c] + s })
  return all
}
const BRACE = 'M0 130C5.5 139.6 8.5 146.9 8.5 156.7C8.5 174.1 0.5 194.7 0.5 214.4C0.5 228.4 4.6 247.4 14.1 259.6C14.8 260.6 16.4 259.6 15.9 258.3C10.4 248.2 8.5 236.2 8.5 225.8C8.5 204.8 15.9 185.8 15.9 167.9C15.9 154.9 12.9 142.5 3.7 130C12.7 117.8 15.9 105.3 15.9 92.3C15.9 74.4 8.5 55.2 8.5 34.4C8.5 23.8 10.2 12.1 15.7 2C16.4 0.4 14.5 -0.6 13.8 0.4C4.4 12.9 0.5 31.6 0.5 45.9C0.5 65.6 8.5 86.1 8.5 103.5C8.5 113.4 5.5 120.4 0 130Z'
/** the note on its staff; with grand, on the treble and bass staffs together */
function staff(q, color, grand) {
  const down = grand && q.clef === 'bass' ? 180 : 0, y = 140 + down - 10 * steps(q), ledgers = []
  for (let l = 160 + down; l <= y; l += 20) ledgers.push(l)
  for (let l = 40 + down; l >= y; l -= 20) ledgers.push(l)
  const left = grand ? 22 : 0, right = grand ? 440 : 320, x = grand ? 250 : 175
  const five = (top, clef) => `<path stroke="#14141A" stroke-width="1.8" d="${[0, 20, 40, 60, 80].map((l) => `M${left} ${top + l}H${right}`).join('')}"/><path fill="#14141A" transform="translate(${left + 14} ${top + (clef === 'treble' ? 60 : 20)})" d="${CLEF[clef]}"/>`
  return `<svg viewBox="0 ${grand ? '8 440 366' : '0 320 200'}" role="img" aria-label="A note on the ${q.clef} staff: ${place(q)}">${grand ? `${five(60, 'treble')}${five(240, 'bass')}<path stroke="#14141A" stroke-width="1.8" d="M22 60v260"/><path fill="#14141A" transform="translate(1 60)" d="${BRACE}"/>` : five(60, q.clef)}<path stroke="#14141A" stroke-width="2.4" d="${ledgers.map((l) => `M${x - 9} ${l}h52`).join('')}"/><path fill="${color || '#14141A'}" transform="translate(${x} ${y})" d="${HEAD}"/></svg>`
}

// A recorded piano, one file every six keys. The files come in once the page has
// settled, so the first key press already has its sound.
let audio
const files = {}
const raw = {}
const load = (n) => (raw[n] ||= fetch(`sounds/${n}.mp3`).then((r) => r.arrayBuffer()).catch((e) => { delete raw[n]; throw e }))
addEventListener('load', () => { if (!navigator.connection?.saveData) setTimeout(() => [60, 66, 72, 78, 54, 48, 42, 84, 36].forEach((n) => load(n).catch(() => {})), 500) })
async function play(m, volume = 1) {
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)()
    audio.resume()
    const near = Math.min(84, Math.max(36, Math.round(m / 6) * 6))
    files[near] ||= load(near).then((b) => audio.decodeAudioData(b)).catch((e) => { delete files[near]; delete raw[near]; throw e })
    const s = audio.createBufferSource()
    s.buffer = await files[near]
    s.playbackRate.value = 2 ** ((m - near) / 12)
    const g = audio.createGain()
    g.gain.value = volume
    s.connect(g).connect(audio.destination)
    s.start()
  } catch { /* practice still works without sound */ }
}

const KEYS = `${[...LETTERS].map((l) => `<button type="button" data-key="${l}" aria-label="${l}"><span>${l}</span></button>`).join('')}${[['C', 1], ['D', 2], ['F', 4], ['G', 5], ['A', 6]].map(([l, at]) => `<button type="button" class="black" data-key="${l}#" aria-label="${l} sharp" style="left:${(at / 7) * 100}%"></button>`).join('')}`
/** the pressed key, sounded in the octave closest to the note on the staff */
function press(n, key) {
  const d = SEMIS[LETTERS.indexOf(key[0])] + (key[1] ? 1 : 0) - (midi(n) % 12)
  play(midi(n) + (d > 6 ? d - 12 : d < -6 ? d + 12 : d))
}

function trainer(el, id = 0) {
  const choice = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}${id}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  const fixed = el.dataset.fixed !== undefined // the clef guides keep to their own clef
  el.innerHTML = `<div class="play"><div class="count"></div><div class="music"></div><p class="say" role="status"></p>
<div class="keys" role="group" aria-label="Piano keys">${KEYS}</div></div>
<div class="done" hidden></div>
<div class="extras"><label><input type="checkbox" class="names" checked> Letters on the keys</label><label><input type="checkbox" class="sound" checked> Sound</label></div>
<div class="choices">${fixed ? '' : choice('clef', 'Clef', [['treble', 'Treble'], ['bass', 'Bass'], ['both', 'Both']], el.dataset.clef)}${choice('notes', 'Notes', [['lines', 'Lines'], ['spaces', 'Spaces'], ['staff', 'Lines and spaces'], ['ledger', 'Ledger lines']], el.dataset.notes)}</div>`
  const $ = (s) => el.querySelector(s)
  const keys = $('.keys'), say = $('.say'), play_ = $('.play'), done = $('.done')
  let clef = el.dataset.clef, notes = el.dataset.notes, q, at, clean, tries, missed, wait, started, timer

  function ask(next) {
    wait = false
    tries = 0
    q = next
    $('.count').textContent = `Note ${at + 1} of ${ROUND}`
    $('.music').innerHTML = staff(q, '', clef === 'both')
    keys.querySelectorAll('button').forEach((b) => b.classList.remove('right', 'wrong', 'help'))
  }
  function pick() {
    // a missed note comes back a little later, never straight away
    const again = missed.findIndex((m) => !m.back && at - m.at > 1)
    if (again >= 0) { missed[again].back = true; return missed[again].q }
    const from = pool(clef, notes).filter((p) => !q || p.n !== q.n || p.clef !== q.clef)
    return from[Math.floor(Math.random() * from.length)]
  }
  function start() {
    clearTimeout(timer)
    at = clean = 0
    missed = []
    q = started = undefined
    play_.hidden = false
    done.hidden = true
    say.textContent = 'Which key is this note?'
    ask(pick())
  }
  function finish() {
    const secs = Math.round((Date.now() - started) / 1000)
    const names = [...new Map(missed.map((m) => [m.q.clef + m.q.n, `${letter(m.q.n)} (${m.q.clef} clef, ${place(m.q)})`])).values()]
    play_.hidden = true
    done.hidden = false
    done.innerHTML = `<h3 tabindex="-1">${clean} of ${ROUND} on the first try</h3><p>${secs} seconds. ${names.length ? `To work on: ${names.join(', ')}.` : 'Every note right. Try the ledger lines next, or hide the letters on the keys.'}</p>
<button type="button" class="again">Play another round</button><p class="pitch">NoteGold remembers the notes you miss and brings them back until you know them.</p><a class="button" href="${el.dataset.app}">Get NoteGold for iPhone and iPad</a>`
    done.querySelector('.again').onclick = () => { start(); keys.querySelector('button').focus() }
    done.querySelector('h3').focus()
  }
  function answer(key) {
    if (wait || play_.hidden) return
    started ||= Date.now()
    const want = letter(q.n), b = keys.querySelector(`[data-key="${key}"]`)
    if ($('.sound').checked) press(q.n, key)
    if (key === want) {
      if (!tries) clean++
      wait = true
      b.classList.add('right')
      $('.music').innerHTML = staff(q, '#2F7D4A', clef === 'both')
      say.textContent = `Yes, ${want}: ${place(q)}.`
      at++
      timer = setTimeout(() => (at < ROUND ? ask(pick()) : finish()), 600)
      return
    }
    if (!tries++) missed.push({ q, at })
    b.classList.add('wrong')
    if (tries > 1) keys.querySelector(`[data-key="${want}"]`).classList.add('help')
    say.textContent = tries > 1 ? `This one is ${want}: ${place(q)}. Press the gold key.` : `Not ${key.replace('#', ' sharp')}. Try again.`
  }

  keys.onclick = (e) => { const b = e.target.closest('button'); if (b) answer(b.dataset.key) }
  el.onchange = (e) => {
    if (e.target.type === 'radio') { if (e.target.name.startsWith('clef')) clef = e.target.value; else notes = e.target.value; start() }
    else if (e.target.className === 'names') keys.classList.toggle('bare', !e.target.checked)
  }
  addEventListener('keydown', (e) => {
    const k = e.key.toUpperCase()
    if (k.length === 1 && LETTERS.includes(k) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.repeat) answer(k)
  })
  start()
}
