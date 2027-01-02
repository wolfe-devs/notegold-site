// Note flash cards: flip them here or print them with the answers on the back. Uses the helpers in practice.js.
{
  const el = document.querySelector('.cards'), PAGE = 9
  const pick = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  el.innerHTML = `<div class="choices">${pick('cclef', 'Clef', [['treble', 'Treble'], ['bass', 'Bass'], ['both', 'Both']], 'treble')}${pick('cnotes', 'Notes', [['lines', 'Lines'], ['spaces', 'Spaces'], ['staff', 'Lines and spaces'], ['ledger', 'Ledger lines']], 'staff')}</div>
<div class="count"></div><button type="button" class="card" aria-live="polite"></button>
<div class="extras"><button type="button" class="again miss">Again later</button><button type="button" class="button know">I knew it</button></div>
<div class="extras"><button type="button" class="again print">Print the cards</button></div><div class="sheets"></div>`
  const $ = (s) => el.querySelector(s), val = (n) => el.querySelector(`[name=${n}]:checked`).value
  let deck, all, flipped
  const face = (q) => staff(q).replace('viewBox="0 0 320 200"', 'viewBox="0 -10 320 220"')
  function open() {
    all = pool(val('cclef'), val('cnotes'))
    deck = [...all]
    for (let i = deck.length; i > 1;) { const j = Math.floor(Math.random() * i--);[deck[i], deck[j]] = [deck[j], deck[i]] }
    const pages = []
    for (let i = 0; i < all.length; i += PAGE) pages.push(all.slice(i, i + PAGE))
    // the back of each page runs right to left, so the letters land behind their notes
    const back = (list) => [0, 3, 6].flatMap((r) => [2, 1, 0].map((c) => list[r + c]))
    $('.sheets').innerHTML = pages.map((list) => [list, back(list)].map((side, b) => `<section class="sheet grid" aria-hidden="true">${side.map((q) => `<div>${q ? (b ? `<b>${letter(q.n)}</b><span>${q.clef} clef<br>${place(q)}</span>` : face(q)) : ''}</div>`).join('')}</section>`).join('')).join('')
    show()
  }
  function show() {
    flipped = false
    const q = deck[0], left = deck.length
    $('.know').hidden = $('.miss').hidden = !q
    $('.count').textContent = q ? `${left} ${left === 1 ? 'card' : 'cards'} left` : ''
    $('.card').innerHTML = q ? `${face(q)}<span>Press to see the answer</span>` : '<b class="end">All done</b><span>Press to shuffle and go again</span>'
  }
  function flip() {
    const q = deck[0]
    if (!q) return open()
    flipped = !flipped
    if (!flipped) return show()
    play(midi(q.n))
    $('.card').innerHTML = `<b>${letter(q.n)}</b><span>${q.clef === 'treble' ? 'Treble' : 'Bass'} clef, ${place(q)}</span>`
  }
  $('.card').onclick = flip
  $('.know').onclick = () => { deck.shift(); show() }
  $('.miss').onclick = () => { const q = deck.shift(); deck.splice(Math.min(3, deck.length), 0, q); show() }
  $('.print').onclick = () => print()
  el.onchange = open
  open()
}
