const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const video = $('#flagshipVideo')
if (video) {
  const chapters = all('[data-time]')
  function highlight() {
    const current = chapters.filter(b => +b.dataset.time <= video.currentTime).pop()
    chapters.forEach(b => b.setAttribute('aria-pressed', b === current))
  }
  video.ontimeupdate = highlight
  chapters.forEach(b => b.onclick = () => {
    video.currentTime = +b.dataset.time
    highlight()
    video.play().catch(() => {})
  })
  const stage = $('#stage')
  const frame = document.createElement('iframe')
  frame.title = 'CardForge 离线试玩'
  const workshop = $('#full').href
  all('[data-game]').forEach(b => b.onclick = () => {
    video.pause()
    frame.src = $('#full').href = workshop + '?game=' + b.dataset.game
    stage.append(frame)
    stage.hidden = false
    stage.scrollIntoView()
  })
  $('#expand').onclick = async () => {
    try { await frame.requestFullscreen() }
    catch { $('#full').click() }
  }
  $('#close').onclick = () => {
    frame.remove()
    stage.hidden = true
    $('#play').scrollIntoView()
  }
} else {
  const dialog = $('dialog')
  dialog.append($('.zoom img').cloneNode())
  $('.zoom').onclick = () => dialog.showModal()
  dialog.onclick = e => { if(e.target.tagName !== 'IMG') dialog.close() }
  const stop = $('#stop')
  stop.onclick = () => {
    const done = $('.record').classList.toggle('done')
    $('.record strong').textContent = done ? '已录完 · 保留 2 个页面' : '录制中 · 已串联 2 个页面'
    stop.textContent = done ? '重新录制' : '结束录制'
  }
  const allow = $('#allow')
  allow.onclick = async () => {
    allow.disabled = true
    const steps = all('.steps span')
    steps.forEach(s => s.classList.remove('blue'))
    for(const [i,step] of steps.entries()){
      allow.textContent = '演示中 · ' + (i+1) + ' / 4'
      step.classList.add('blue')
      await new Promise(resolve => setTimeout(resolve,430))
    }
    allow.textContent = '✓ 已完成 4 步 · 再演示一次'
    allow.disabled = false
  }
  const words = all('.phrase button')
  const fields = ['输入新的搜索词','选择排序','选择时长'].map((name,i) => {
    const el = document.createElement(i ? 'select' : 'input')
    el.setAttribute('aria-label', name)
    el.placeholder = name
    if(i) for(const option of i===1 ? ['最多播放','最新发布','综合排序'] : ['60 分钟以上','30–60 分钟','不限时长']) el.add(new Option(option))
    return el
  })
  function update(){
    const active = fields.filter((_,i) => words[i].ariaPressed==='true')
    $('#inputs').replaceChildren(...active)
    $('#count').textContent = active.length ? '下次点运行时，只需填 '+active.length+' 项：' : '下次直接运行，无需填写'
    $('output').value = ''
  }
  words.forEach(b => b.onclick = () => {
    b.ariaPressed = String(b.ariaPressed !== 'true')
    update()
  })
  update()
  $('form').oninput = () => $('output').value = ''
  $('form').onsubmit = e => {
    e.preventDefault()
    const [query,sort,time] = words.map((b,i) => b.ariaPressed==='true' && fields[i].value.trim() || b.textContent)
    $('output').value = '演示 · 搜「'+query+'」，按'+sort+'、'+time+'筛选，打开第 1 条。'
  }
  const bubble = $('aside p')
  const suggestion = bubble.textContent
  function choose(message){
    bubble.textContent = message
    $('#save').hidden = true
    $('#skip').textContent = '重新体验'
  }
  $('#save').onclick = () => choose('✓ 演示已保存「B 站找高播放长课」，下次只需换个搜索词。')
  $('#skip').onclick = () => {
    if(!$('#save').hidden) return choose('好的，本次不保存。')
    bubble.textContent = suggestion
    $('#save').hidden = false
    $('#skip').textContent = '暂不需要'
  }
}
