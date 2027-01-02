// Key signature quiz: ten signatures, four answers each. SIGNS comes from tools/build.py. Uses the helpers in practice.js.
{
  const el = document.querySelector('.keysig')
  const pick = (name, legend, options, on) => `<fieldset><legend>${legend}</legend>${options.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`
  el.innerHTML = `<div class="play"><div class="count"></div><div class="music"></div><p class="say" role="status"></p><div class="answers"></div></div><div class="done" hidden></div>
<div class="choices">${pick('kmode', 'Name the', [['0', 'Major key'], ['1', 'Minor key']], '0')}${pick('khard', 'Signatures', [['3', 'Up to 3 sharps or flats'], ['7', 'All of them']], '3')}</div>`
  const $ = (s) => el.querySelector(s), val = (n) => +el.querySelector(`[name=${n}]:checked`).value
  let list, at, clean, first, wait, timer
  const mix = (a) => { for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--);[a[i], a[j]] = [a[j], a[i]] } return a }
  function start() {
    clearTimeout(timer)
    const from = SIGNS.filter((s) => Math.abs(s.n) <= val('khard'))
    list = []
    while (list.length < 10) list.push(...mix([...from]).filter((s, i) => i || s !== list[list.length - 1]))
    list.length = 10
    at = clean = 0
    $('.play').hidden = false
    $('.done').hidden = true
    ask()
  }
  function ask() {
    const q = list[at], m = val('kmode'), from = SIGNS.filter((s) => s !== q && Math.abs(s.n) <= val('khard'))
    first = true
    wait = false
    $('.count').textContent = `Question ${at + 1} of 10`
    $('.music').innerHTML = q.svg
    $('.say').textContent = m ? 'Which minor key is this?' : 'Which major key is this?'
    $('.answers').innerHTML = mix([q, ...mix(from).slice(0, 3)]).map((s) => `<button type="button" class="again" data-n="${s.n}">${s.names[m]}</button>`).join('')
  }
  const why = ({ n, names }) => n === 0 ? `No sharps or flats: ${names[0]} or ${names[1]}.` : n > 0 ? `The last sharp is ${'FCGDAEB'[n - 1]}. The next piano key up is ${names[0]}.` : n === -1 ? 'One flat is F major. Learn this one by heart.' : `The flat before the last one is ${'BEADGCF'[-n - 2]} flat, so it is ${names[0]}.`
  $('.answers').onclick = (e) => {
    const b = e.target.closest('button'), q = list[at]
    if (!b || wait) return
    if (+b.dataset.n !== q.n) { first = false; b.classList.add('no'); b.disabled = true; $('.say').textContent = why(q).split('. ')[0].replace(/\.$/, '') + '. Try again.'; return }
    if (first) clean++
    wait = true
    b.classList.add('yes')
    $('.say').textContent = why(q) + (val('kmode') && q.n ? ` Its minor key is ${q.names[1]}.` : '')
    timer = setTimeout(() => { if (++at < 10) return ask(); finish() }, first ? 1100 : 2400)
  }
  function finish() {
    $('.play').hidden = true
    $('.done').hidden = false
    $('.done').innerHTML = `<h3 tabindex="-1">${clean} of 10 on the first try</h3><p>${clean === 10 ? 'Every one right. Try all the signatures, or name the minor keys.' : 'Look at the last sharp, or at the flat before the last one, and count from there.'}</p><button type="button" class="again">Play another round</button><p class="pitch">In NoteGold you can practice reading in every key.</p><a class="button" href="${el.dataset.app}">Get NoteGold for iPhone and iPad</a>`
    $('.done .again').onclick = start
    $('.done h3').focus()
  }
  el.onchange = start
  start()
}
