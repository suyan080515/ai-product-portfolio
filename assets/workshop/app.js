import { RoguelikeCardEngine } from './engine.js'
import { sfx } from './sfx.js'
import { exportStandaloneHtml } from './exporter.js'

const $ = id => document.getElementById(id)
const steps = [
  ['世界','先选个世界',[
    ['cyberpunk','霓虹都市','雨夜追逐无人机','world',0],
    ['fantasy','火山龙堡','闯进古龙的熔岩巢','world',1],
    ['xianxia','云上仙山','御剑踏入云海','world',2],
    ['campus','午夜教室','晚自习后见幽灵','world',3]
  ]],
  ['打法','你想怎么赢？',[
    ['combo','连击爆发','连出多牌叠伤害','power',0],
    ['shield','叠甲反击','挡得越多反弹越狠','power',1],
    ['poison','剧毒消耗','层层叠毒拖垮对手','power',2],
    ['cycle','疯狂抽牌','抽牌还能回能量','power',3]
  ]],
  ['画风','画成什么样？',[
    ['dark_ink','暗黑哥特','暗影衬着烈焰','power',4],
    ['anime','赛博炫蓝','蓝色电光与利刃','power',5],
    ['pixel','复古像素','回到街机时代','power',6],
    ['ink_wash','国风水墨','一抹朱砂入画','power',7]
  ]],
  ['怪规则','加一条怪规则',[
    ['age_burn','岁月燃烧','出牌老三岁，百岁输','avatar',7,'每出一张牌老 3 岁，回合末老 2 岁，100 岁判负'],
    ['overheat','过载引擎','热量满格就掉血','foe avatar',1,'每出牌积攒 16 点热量，满 100 受到 10 点伤害并清零'],
    ['sanity','理智深渊','理智归零添干扰','avatar',2,'出牌掉 6 理智，受伤掉 9 理智，归零塞入两张干扰牌'],
    ['gold','黄金法则','金币越多攻击越强','power',10,'开局 120 金，每 40 金增加 1 点攻击，最多加 4 点']
  ]]
]
const ideas=[
  '在午夜自习室打牌，每出一张牌老 3 岁，100 岁判负。',
  '在霓虹都市骑车追风，每出牌升温 10 点，过热就损失生命。',
  '校园广播站里藏着幽灵，每出一张牌攒 7 点杂音，杂音越高护盾越厚。'
]
function tile(type,i){
  const cols=type==='world'?2:4,rows=type==='power'?3:2
  return '<span class="picture '+type+'" style="--x:'+i%cols*100/(cols-1)+'%;--y:'+Math.floor(i/cols)*100/(rows-1)+'%"></span>'
}
function stored(key){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
function friendly(message){
  const msg=String(message||'').replace(/未编译自定义文字/g,'暂不使用自定义文字')
  return /编译|已校准参数|仿真|单测|API|HTML|DSL|Token|Prompt|密钥|sk-|fetch|json/i.test(msg)?'试试「加一张中毒卡」或「这关怎么打？」':msg
}
const appState = {
  currentConfig: null,
  balanceNotes: [],
  artUrls: {},
  artStatus: {}, // slot -> idle | loading | ready | failed
  busy: false
}

let toastTimer = null
function showToast(msg, ms = 3600) {
  const t = $('toast')
  t.textContent = friendly(msg)
  t.classList.add('show')
  clearTimeout(toastTimer)
  if (ms > 0) toastTimer = setTimeout(() => t.classList.remove('show'), ms)
}

import {localGame, revise} from './local.js'
import {interpret} from './interpret.js'

const engine = new RoguelikeCardEngine($('battleRoot'), {
  onStageChange(idx, status) {
    renderStagePills(idx, status)
  },
  onExport() {
    doExport()
  }
})

function renderStagePills(floor,status){
  $('stageProgress').textContent=status==='victory'?'冒险完成':floor>8?'无尽 · 第 '+floor+' 层':'第 '+floor+' / 8 层'
  $('deck').textContent='牌库 ('+engine.state.masterDeck.length+')'
  if(floor<=8)$('stageProgress').insertAdjacentHTML('beforeend','<span>'+Array.from({length:8},(_,i)=>'<i class="'+(i<floor?'lit':'')+'"></i>').join('')+'</span>')
  if(appState.currentConfig&&engine.state&&engine.state.mode!==appState.currentConfig.difficulty){
    appState.currentConfig.difficulty=engine.state.mode
    saveWork()
  }
}
const selected=[null,null,null,null]
let step=0,autoText=''
const input=$('twistInput')
function showView(name) {
  $('wizardView').hidden=name!=='wizard'
  $('studioView').hidden=name!=='studio'
  window.scrollTo(0,0)
}
function buildSlots(){
  $('slots').replaceChildren(...steps.map(([label],i)=>{
    const pick=selected[i],slot=document.createElement('button')
    slot.className='slot'+(pick?' filled':'')
    slot.setAttribute('aria-current',String(i===step))
    slot.setAttribute('aria-label',label+(pick?'，'+pick[1]+'，重新选择':''))
    slot.innerHTML=(pick?'<span class="mini">'+tile(pick[3],pick[4])+'</span>':'<b>＋</b>')+'<span>'+(pick?pick[1]:label)+'</span>'
    slot.dataset.step=i
    slot.onclick=()=>{clearTimeout(landing);landing=null;step=i;renderChoices()}
    return slot
  }))
}
function renderChoices(){
  const [,label,options]=steps[step]
  $('question').textContent=label
  if(selected[0])input.placeholder='比如：'+({cyberpunk:ideas[1],fantasy:'龙堡里每出一张牌掉 6 点理智',xianxia:'仙山每出一张牌老 3 岁' ,campus:ideas[0]})[selected[0][0]]
  $('choices').replaceChildren(...options.map(([key,title,hint,type,i],index)=>{
    const b=document.createElement('button')
    b.className='choice-card'
    b.dataset[step===3?'rule':'pick']=key
    b.setAttribute('aria-pressed',String(selected[step]?.[0]===key))
    b.innerHTML=tile(type,i)+'<span class="choice-name">'+title+'</span><small>'+hint+'</small>'
    b.onclick=()=>choose(b,options[index])
    return b
  }))
  buildSlots()
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
let draftRequest,original=null,landing
function chosenOptions(){
  return Object.fromEntries(['themeKey','archetypeKey','styleKey','ruleId'].flatMap((key,i)=>selected[i]?[[key,selected[i][0]]]:[]))
}
function cancelDraft(){
  draftRequest?.abort()
  draftRequest=null

  $('creator').classList.remove('writing')
  $('create').lastChild.textContent='AI 生成游戏'
  $('create').disabled=false
  $('enhance').textContent='🪄 AI 润色规则'
  input.readOnly=false
}
function syncDraft(ready=false){
  const off=Array.from(input.value.trim()).length<2
  $('enhance').disabled=off||!!draftRequest
  $('enhance').title=off?'先写几个字，用示例补全玩法':'保留主题，补全玩法'
  $('restore').hidden=original===null
  $('creator').classList.toggle('complete',ready||selected.every(Boolean))
}
function writeDraft(text,ready=false){
  cancelDraft()
  original=null
  input.value=text
  syncDraft(ready)
  if(!reduceMotion.matches)$('creator').animate([{boxShadow:'0 0 30px #60ffce77',borderColor:'#c1fff6'},{}],550)
}
input.addEventListener('input',()=>{cancelDraft();original=null;syncDraft()})
$('examples').onclick=e=>{
  const example=e.target.closest('button')
  if(example)writeDraft(example.textContent,true)
}
$('restore').onclick=()=>{if(original!==null)writeDraft(original)}
$('enhance').onclick=()=>{
  const rule=steps[3][2].find(opt=>opt[0]===picks().ruleId)||steps[3][2][0]
  const prev=input.value
  writeDraft(prev+'。'+rule[5],true)
  original=prev
  syncDraft(true)
  showToast('离线试玩已补入一条示例规则，可继续修改。')
}
function submitIdea(){handleCreateGame()}

function choose(button,option){
  if(landing)return
  document.activeElement?.blur()
  const from=button.getBoundingClientRect(),dest=step
  selected[dest]=option
  const [world,mode,style,rule]=selected
  const full=selected.every(Boolean)
  if(!input.value.trim()||input.value===autoText){
    let phrase=(world?'在'+world[1]+'里':'')+(mode?'用'+mode[1]+'取胜':'打牌')
    if(style)phrase+='，'+style[1]+'画风'
    if(rule)phrase+='。'+rule[5]+'。'
    writeDraft(autoText=phrase)
  }else{cancelDraft();syncDraft()}
  const land=()=>{
    landing=null
    if(!full){
      step=selected.findIndex((opt,i)=>!opt&&i>dest)
      if(step<0)step=selected.indexOf(null)
    }
    renderChoices()
    if(!reduceMotion.matches){
      $('choices').classList.add('just-switched')
      $('slots').children[dest].animate([{boxShadow:'0 0 24px #59f4cc99'},{}],380)
    }
  }
  if(reduceMotion.matches){land();return}
  const ghost=button.cloneNode(true)
  ghost.className='choice-card flying'
  ghost.removeAttribute('data-pick');ghost.removeAttribute('data-rule')
  ghost.inert=true
  button.style.opacity='.25'
  const to=$('slots').children[dest].getBoundingClientRect()
  Object.assign(ghost.style,{left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'})
  document.body.append(ghost)
  const dx=to.x+to.width/2-from.x-from.width/2,dy=to.y+to.height/2-from.y-from.height/2
  ghost.animate([{transform:'scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(-5deg) scale(.14)',opacity:.7}],{duration:255,easing:'cubic-bezier(.35,.05,.3,1)',fill:'forwards'}).onfinish=()=>ghost.remove()
  landing=setTimeout(land,240)
}
$('choices').onpointermove=()=>$('choices').classList.remove('just-switched')
$('rollIdea').onclick=()=>{
  const options=ideas.filter(text=>text!==input.value)
  writeDraft(options[Math.floor(Math.random()*options.length)],true)
  input.focus()
}
function picks(){
  const text=input.value.trim()
  const inferred=/龙堡|骑士|古龙/.test(text)?'fantasy':/仙山|飞剑|御剑/.test(text)?'xianxia':/霓虹|机械|赛博|地铁|车顶|高速|赛车/.test(text)?'cyberpunk':'campus'
  const rule=/岁|年龄/.test(text)?'age_burn':/理智/.test(text)?'sanity':/黄金|金币/.test(text)?'gold':/热量|过热/.test(text)?'overheat':undefined
  return {themeKey:selected[0]?.[0]||inferred,archetypeKey:selected[1]?.[0]||(/毒/.test(text)?'poison':/护盾|格挡/.test(text)?'shield':/抽牌/.test(text)?'cycle':'combo'),styleKey:selected[2]?.[0]||'anime',ruleId:selected[3]?.[0]||rule,twist:text}
}
const samples=[
  ['orange-cat','卷王大橘：期末大作战',0,'连出低费牌，叠加攻击'],
  ['burning-years','踏云问道：岁月燃烧',4,'每出一张牌老三岁'],
  ['midnight-radio','午夜电台',6,'控制杂音，避免过载'],
  ['neon','霓虹信使',0,'用护盾反弹攻击']
]
async function playSample(id){
  const sample=samples.find(s=>s[0]===id)
  if(!sample)return
  const {config,art}=id==='burning-years'
    ? localGame({themeKey:'xianxia',archetypeKey:'combo',styleKey:'ink_wash',ruleId:'age_burn'})
    : structuredClone((await import('./'+id+'.js')).default)
  config.meta.title=sample[1]
  openStudio(config,[],false,id==='orange-cat'?'preset_campus_cat':'',art)
}
function gallery(){
  $('presets').replaceChildren(...samples.map(([id,name,i,hint],index)=>{
    const b=document.createElement('button')
    b.className='preset-pill'
    b.innerHTML='<span class="cover">'+tile(index<2?'avatar':'foe avatar',i)+'<i>▶ 立刻开玩</i></span><strong>'+name+'</strong><small>'+hint+'</small>'
    b.onclick=()=>playSample(id)
    return b
  }))
}
let feedbackTimer
function feedback(text,ms=4800){
  clearTimeout(feedbackTimer)
  $('feedback').hidden=!text
  $('feedback').textContent=friendly(text)
  if(ms)feedbackTimer=setTimeout(()=>$('feedback').hidden=true,ms)
}
function toggleHistory(open){
  if(open)dismissWelcome()
  $('reviseLog').hidden=!open
  $('history').setAttribute('aria-expanded',String(open))
  if(open){feedback('');$('reviseLog').scrollTop=$('reviseLog').scrollHeight}
}
$('history').onclick=()=>toggleHistory($('reviseLog').hidden)
$('feedback').onclick=()=>toggleHistory(true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleHistory(false)})
function appendReviseLog(role,text){
  const box=$('reviseLog'),item=document.createElement('div')
  item.className='log-item '+role
  item.textContent=friendly(text)
  box.append(item)
  while(box.children.length>6)box.firstChild.remove()
  box.scrollTop=box.scrollHeight
  if(role==='user')feedback('✦ 正在想办法…',0)
  else if(box.children.length>1||role!=='system')feedback(text,role==='ai-answer'?9500:4800)
}
let history=[]
const undoStack=[]
function remember(role,content){
  history.push({role,text:content.trim().slice(0,220)})
  history=history.slice(-6)
}

const narrow=matchMedia('(max-width:760px)')
function hintForGame(){
  const cfg=appState.currentConfig
  if(!cfg)return
  $('reviseInput').placeholder=narrow.matches?'试试「加一张中毒卡」':'试试「这关怎么打？」或「加一张护盾卡」'
}
narrow.addEventListener('change',hintForGame)
let greeting
function dismissWelcome(){
  clearTimeout(greeting)
  $('welcome').hidden=true
}
function welcome(created){
  dismissWelcome()
  const cfg=appState.currentConfig
  const summary='《'+cfg.meta.title+'》和 '+cfg.cards.length+' 张牌'
  $('welcome').firstElementChild.textContent=created?
    '✨ 我已按你的脑洞生成好'+summary+'——觉得太难、想改规则或加新牌，直接在下面告诉我！':
    '✨ '+summary+'已就绪，想改规则或加新牌，直接告诉我！'
  const label=$('welcome').firstElementChild
  label.title=label.textContent
  if(narrow.matches)label.textContent='✨ 《'+cfg.meta.title+'》 · '+cfg.cards.length+' 张牌，想改就告诉我！'
  $('welcome').hidden=false
  greeting=setTimeout(dismissWelcome,4000)
}
$('welcome').lastElementChild.onclick=dismissWelcome
$('battleRoot').addEventListener('pointerdown',dismissWelcome)
$('reviseInput').addEventListener('focus',dismissWelcome)
function refreshAssistant(){
  hintForGame()
  const cfg=appState.currentConfig,r=cfg.customMechanic
  $('btnUndo').hidden=!undoStack.length
  const brief=steps[3][2].find(opt=>opt[0]===r?.id)
  const delta=r?.triggers?.find(t=>t.on==='card_played')?.delta
  const hint=r?.id==='age_burn'&&delta>0&&r.threshold?.effect==='instant_defeat'
    ? '出牌 +'+delta+' 岁，'+r.max+' 岁输'
    : r?.summary?.split('。')[0].replace('每出一张非干扰牌','出牌')
  $('rulePill').textContent=r?(r.icon+' '+(brief?.[1]||r.name)+' · '+hint):cfg.fieldRule.name
  $('studioView').classList.toggle('classic',!r)
  $('rulePill').title=friendly(r?.summary||cfg.fieldRule.desc)
  $('quickReviseChips').lastElementChild.dataset.inst=r?'加一张联动当前规则的新卡':'加入流派联动卡'
}
for(const chip of $('quickReviseChips').children)chip.onclick=()=>handleRevise(chip.dataset.inst)
function installConfig(config,notes,source){
  appState.currentConfig=config
  appState.balanceNotes=notes
  appState.ruleSource=source
  $('gameTitle').textContent=config.meta.title

  const placements=engine.hotPatchConfig(config)
  refreshAssistant()

  saveWork()
  return placements
}
$('btnUndo').onclick=()=>{
  if(appState.busy||!undoStack.length)return
  const prev=undoStack.pop()
  installConfig(prev.config,prev.notes,prev.source)
  history=prev.history
  appendReviseLog('system','↩ 已撤回上一次修改')
}
let generation=0
let presetId=''
function saveWork(){
 const {currentConfig:config,artUrls:art}=appState
 if(!config)return
 try{localStorage.setItem('cf-offline-work',JSON.stringify({config,art,preset:presetId,ruleSource:appState.ruleSource,notes:appState.balanceNotes}))}catch{}
 $('btnResume').hidden=false
 $('btnResume').onclick=()=>showView('studio')
}
function openStudio(config, balanceNotes = [], autoGenerateArt = true, preset='', art={},resume=false,ruleSource='') {
  config={...config,difficulty:resume?config.difficulty:$('difficulty').value}
  generation++
  cancelDraft()
  syncDraft()
  dismissWelcome()
  $('toast').classList.remove('show')
  presetId=preset

  appState.currentConfig = structuredClone(config)
  appState.balanceNotes = balanceNotes
  appState.ruleSource=ruleSource||(config.customMechanic?'prototype':'classic')
  toggleHistory(false)
  feedback('')
  history=[]
  undoStack.length=0
  $('reviseInput').value=''

  refreshAssistant()
  appState.artUrls = {...art}
  appState.artStatus = {}
  appState.budgetNotified=false

  $('gameTitle').textContent = config.meta.title

  $('reviseLog').replaceChildren()
  const rule=config.customMechanic
  appendReviseLog('system',rule?[config.ruleNotice,rule.icon+' '+rule.name+' · '+rule.summary].filter(Boolean).join('\n'):
    '《'+config.meta.title+'》已就绪。可以询问本回合打法，也可以直接修改卡牌。')
  showView('studio')
  engine.loadGame(config,art,presetId)
  saveWork()

  welcome(false)
}
function handleCreateGame(localOnly=false,choice=picks()){
  const mechanic=interpret({...choice,ruleId:choice.ruleId||'age_burn'})
  const res=localGame({...choice,mechanic,ruleId:choice.ruleId||'age_burn'})
  openStudio(res.config,res.balanceNotes,false)
  showToast('离线试玩 · 已用内置规则与插画开启样局。',3200)
}

async function handleRevise(instruction) {
  dismissWelcome()
  const session=generation
  const text = String(instruction || '').trim()
  if (!text || appState.busy || !appState.currentConfig) return

  appState.busy = true
  $('btnReviseSend').disabled = true
  $('btnUndo').disabled=true
  $('reviseLog').setAttribute('aria-busy','true')
  toggleHistory(false)
  appendReviseLog('user', text)
  $('reviseInput').value = ''

  try {
    showToast('离线助手 · 可问打法、调难度或添加卡牌。')
    const res=revise({currentConfig:appState.currentConfig,instruction:text,liveState:engine.getLiveSnapshot()})
    if(session!==generation)return
    if(res.action==='answer'){
      appendReviseLog('ai-answer',res.answer)
      toggleHistory(true)
      remember('user',text)
      remember('assistant',res.answer)
      return
    }
    if(res.action==='patch_config'&&res.config&&res.changes?.length){
      const prior=appState.currentConfig
      const previous={config:structuredClone(prior),source:appState.ruleSource,notes:appState.balanceNotes,history:history.slice()}
      const switched=prior.customMechanic?.id!==res.config.customMechanic?.id
      if(!switched&&prior.ruleNotice)res.config.ruleNotice=prior.ruleNotice
      const source=res.ruleSource||(switched?'prototype':appState.ruleSource)
      undoStack.push(previous)
      if(undoStack.length>5)undoStack.shift()
      const {addedCards}=installConfig(res.config,res.balanceNotes||[],source)
      const placements=addedCards.slice()
      const lines=res.changes.map(change=>{
        const i=placements.findIndex(c=>change.startsWith('新增「'+c.name+'」'))
        return i<0?change:change+'，'+placements.splice(i,1)[0].placement
      })
      for(const {name,placement} of placements)lines.push('「'+name+'」'+placement)
      const reply=lines.join('\n')
      appendReviseLog('ai-patch','✦ '+reply)
      remember('user',text)
      remember('assistant',reply)
    } else appendReviseLog('system','这次没有改动，请说说要改哪张牌。')
  } catch (err) {
    if(session!==generation)return
    appendReviseLog('system','未完成请求。'+err.message)
  } finally {
    appState.busy = false
    $('btnReviseSend').disabled = false
    $('btnUndo').disabled=false
    $('reviseLog').setAttribute('aria-busy','false')
    if(!$('reviseLog').hidden)feedback('')
  }
}

async function doExport() {
  if (!appState.currentConfig) return
  const pending=Object.values(appState.artStatus).includes('loading')
  showToast('正在导出当前卡组和插画…', 2500)
  try{await exportStandaloneHtml(appState.currentConfig, {...appState.artUrls},presetId)}catch{showToast('导出失败，请检查本地连接后重试');return}
  showToast(pending?'已导出当前版本。插画完成后可再次导出。':'已导出，双击下载的文件就能离线玩。', 2500)
}

// ---------- Settings Dialog ----------
$('creator').onsubmit=e=>{e.preventDefault();submitIdea()}
input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('creator').requestSubmit()}}
$('btnLocal').onclick=()=>handleCreateGame(true)
$('btnSettings').onclick=()=>$('settingsDialog').showModal()
$('btnBackWizard').onclick=()=>showView('wizard')
for(const [id,panel] of [['deck','masterDeck'],['stageProgress','map'],['rulePill','mechanic']]){
  $(id).onclick=()=>{
    engine.panel=panel==='mechanic'&&!engine.state.rule?'relics':panel
    engine.render()
  }
}

$('btnMute').onclick = () => {
  sfx.muted = !sfx.muted
  $('btnMute').textContent=sfx.muted?'静音':'音效'
}
$('btnRestart').onclick = () => engine.openRestart()
$('btnExportHtml').onclick = doExport


$('reviseForm').addEventListener('submit', e => {
  e.preventDefault()
  handleRevise($('reviseInput').value)
})

async function init(){
    try {
      const work=JSON.parse(localStorage.getItem('cf-offline-work'))
      if(work?.config) {
        $('btnResume').hidden=false
        $('btnResume').onclick=()=>openStudio(work.config,work.notes||[],false,work.preset,work.art,true,work.ruleSource)
      }
    }catch{}
    gallery()
    await playSample(new URLSearchParams(location.search).get('game'))
}

renderChoices()
init()
