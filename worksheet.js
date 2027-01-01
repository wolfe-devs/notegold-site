// Note naming worksheets: a new page of notes each time, with an answer key. Uses the helpers in practice.js.
{
  const el = document.querySelector('.maker')
  const pick = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  el.innerHTML = `<div class="choices">${pick('wclef', 'Clef', [['treble', 'Treble'], ['bass', 'Bass'], ['both', 'Both']], 'treble')}${pick('wnotes', 'Notes', [['lines', 'Lines'], ['spaces', 'Spaces'], ['staff', 'Lines and spaces'], ['ledger', 'Ledger lines']], 'staff')}</div>
<div class="choices"><label class="studio">Your name or studio, if you want it on top<input type="text" maxlength="60" autocomplete="organization"></label></div>
<div class="extras"><button type="button" class="button print">Print</button><button type="button" class="again new">New notes</button><label><input type="checkbox" class="key" checked> Print the answers too</label></div>
<div class="sheets"></div>`
  const $ = (s) => el.querySelector(s), val = (n) => el.querySelector(`[name=${n}]:checked`).value
  const ROWS = 5, PER = 6
  let rows
  function fresh() {
    rows = Array.from({ length: ROWS }, (_, r) => {
      const clef = val('wclef') === 'both' ? ['treble', 'bass'][r % 2] : val('wclef'), from = pool(clef, val('wnotes')), list = []
      while (list.length < PER) { const n = from[Math.floor(Math.random() * from.length)].n; if (n !== list[list.length - 1]) list.push(n) }
      return { clef, list }
    })
    draw()
  }
  const line = ({ clef, list }, answers) => `<svg viewBox="0 8 640 222" aria-hidden="true"><path stroke="#14141A" stroke-width="1.6" d="${[60, 80, 100, 120, 140].map((y) => `M0 ${y}H640`).join('')}"/><path fill="#14141A" transform="translate(12 ${clef === 'treble' ? 120 : 80})" d="${CLEF[clef]}"/>${list.map((n, i) => {
    const x = 128 + i * 90, y = 140 - 10 * (n - BOTTOM[clef]), led = []
    for (let l = 160; l <= y; l += 20) led.push(l)
    for (let l = 40; l >= y; l -= 20) led.push(l)
    return `<path stroke="#14141A" stroke-width="2.2" d="${led.map((l) => `M${x - 26} ${l}h52`).join('')}"/><path fill="#14141A" transform="translate(${x - 16.9} ${y})" d="${HEAD}"/><path stroke="#14141A" stroke-width="1.4" d="M${x - 24} 224h48"/>${answers ? `<text x="${x}" y="218">${letter(n)}</text>` : ''}`
  }).join('')}</svg>`
  function draw() {
    const sheet = (answers) => `<section class="sheet${answers ? ' answers' : ''}" aria-label="${answers ? 'Answers' : 'Worksheet'}"><header><b class="who"></b><span>${answers ? 'Answers' : 'Name ______________________ Date ____________'}</span></header><h3>${answers ? 'Answers' : 'Write the letter under each note'}</h3>${rows.map((r) => line(r, answers)).join('')}<footer>Free worksheets at notegold.app</footer></section>`
    $('.sheets').innerHTML = sheet(false) + ($('.key').checked ? sheet(true) : '')
    who()
  }
  const who = () => el.querySelectorAll('.who').forEach((w) => { w.textContent = $('.studio input').value })
  el.onchange = (e) => { if (e.target.type === 'radio') fresh(); else if (e.target.className === 'key') draw() }
  $('.studio input').oninput = who
  $('.new').onclick = fresh
  $('.print').onclick = () => print()
  fresh()
}
