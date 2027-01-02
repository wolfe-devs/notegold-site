// Blank sheet music: pick the staff and the size, then print. Uses CLEF and BRACE from practice.js.
{
  const el = document.querySelector('.blank')
  const pick = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  el.innerHTML = `<div class="choices">${pick('bstaff', 'Staff', [['piano', 'Piano, both clefs'], ['treble', 'Treble'], ['bass', 'Bass'], ['plain', 'No clef']], 'piano')}${pick('bsize', 'Size', [['large', 'Large, for kids'], ['medium', 'Medium'], ['small', 'Small']], 'medium')}${pick('bbars', 'Bar lines', [['0', 'None'], ['2', '2 bars'], ['4', '4 bars']], '0')}</div>
<div class="extras"><button type="button" class="button print">Print</button></div><div class="sheets"></div>`
  const $ = (s) => el.querySelector(s), val = (n) => el.querySelector(`[name=${n}]:checked`).value
  // how wide the page is in our units (a staff is 80 high), and how many lines of music fit on it
  const SIZE = { large: { w: 640, piano: 2, one: 5 }, medium: { w: 1000, piano: 4, one: 8 }, small: { w: 1300, piano: 6, one: 11 } }
  function draw() {
    const kind = val('bstaff'), piano = kind === 'piano', { w, ...fit } = SIZE[val('bsize')], rows = piano ? fit.piano : fit.one, bars = +val('bbars')
    const high = w * 1.25, step = high / rows, tall = piano ? 220 : 80, left = piano ? 22 : 1, ink = '#14141A'
    const staff = (top, clef) => `<path stroke="${ink}" stroke-width="1.6" d="${[0, 20, 40, 60, 80].map((l) => `M${left} ${top + l}H${w - 1}`).join('')}"/>${CLEF[clef] ? `<path fill="${ink}" transform="translate(${left + 12} ${top + (clef === 'treble' ? 60 : 20)})" d="${CLEF[clef]}"/>` : ''}`
    const head = left + (kind === 'plain' ? 0 : 76), lines = [...Array(bars + 1)].map((_, i) => (i ? head + ((w - 1 - head) / bars) * i : left))
    const page = [...Array(rows)].map((_, r) => {
      const top = r * step + (step - tall) / 2
      return (piano ? staff(top, 'treble') + staff(top + 140, 'bass') + `<path fill="${ink}" transform="translate(1 ${top}) scale(1 ${220 / 260})" d="${BRACE}"/>` : staff(top, kind)) + (piano || bars ? `<path stroke="${ink}" stroke-width="1.6" d="${(bars ? lines : [left, w - 1]).map((x) => `M${x} ${top}v${tall}`).join('')}"/>` : '')
    }).join('')
    $('.sheets').innerHTML = `<section class="sheet" aria-label="Blank sheet music"><svg viewBox="0 0 ${w} ${high}" role="img" aria-label="${rows} lines of blank sheet music">${page}</svg><footer>Free blank sheet music at notegold.app</footer></section>`
  }
  el.onchange = draw
  $('.print').onclick = () => print()
  draw()
}
