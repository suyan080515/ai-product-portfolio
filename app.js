import {person} from './data/content.js'

const byId = id => document.getElementById(id)
function entry({id, name, sub, role, date, body, link, action}) {
  const article = document.createElement('article')
  if (id) article.id = id
  const heading = document.createElement('div')
  const title = document.createElement('h3')
  title.textContent = name
  if (sub || role) {
    const subtitle = document.createElement('span')
    subtitle.textContent = sub || role
    title.append(subtitle)
  }
  heading.append(title)
  if (date) {
    const period = document.createElement('span')
    period.textContent = date
    heading.append(period)
  }
  if (link) {
    const a = document.createElement('a')
    a.href = link
    a.target = '_blank'
    a.rel = 'noopener'
    a.textContent = action
    heading.append(a)
  }
  const description = document.createElement('p')
  description.textContent = body
  article.append(heading, description)
  return article
}

byId('experience').append(entry({...person.partTime, id:'youmind'}))
byId('projects').append(...person.projects.map(entry))
for (const [name, text] of person.campus) {
  const line = document.createElement('p')
  const title = document.createElement('strong')
  title.textContent = name
  line.append(title, text)
  byId('campus').append(line)
}

byId('print').onclick = () => window.print()
const notice = byId('notice')
let timer
function notify(message) {
  clearTimeout(timer)
  notice.textContent = message
  timer = setTimeout(() => { notice.textContent = '' }, 1800)
}

async function copyContact(button) {
  try {
    await navigator.clipboard.writeText(button.textContent)
  } catch {
    // Older in-app browsers may only support copying a selection.
    const selection = window.getSelection()
    selection.selectAllChildren(button)
    let copied = false
    try { copied = document.execCommand('copy') } catch {}
    if (!copied) return notify('请长按选中的内容复制')
    selection.removeAllRanges()
  }
  notify('已复制')
}
document.querySelectorAll('.contacts button').forEach(button => {
  button.onclick = () => copyContact(button)
})
