import {localGame,revise} from './local.js'
import {THEMES,ARCHETYPES,STYLE_LOCKS} from './styles.js'
import {interpret} from './interpret.js'
import { RoguelikeCardEngine } from './engine.js'
import { sfx } from './sfx.js'
import { exportStandaloneHtml } from './exporter.js'

const $ = id => document.getElementById(id)

const images = ['cyberpunk','fantasy','xianxia','campus','combo','shield','poison','cycle','dark_ink','anime','pixel','ink_wash']
const hints=['穿过雨幕，甩掉追踪你的无人机','深入熔岩古堡，挑战守门的巨龙','御剑越过云海，闯入山巅宗门','天黑之后，教室里的怪事才刚开始',
 '每回合从第二张牌起，攻击连击加伤','每次格挡攻击，反弹吸收伤害的 40%','每回合首次下毒，额外施加一层','每回合首次用牌抽牌，返还一点能量',
 '厚重笔触与火光，刻出明暗轮廓','清爽线条与亮色，定格出招瞬间','用像素色块拼出街机时代的冒险','墨色留白，一抹朱砂落在刀锋']
const sampleTitles=['赛博霓虹都市','奇幻龙堡','东方修仙秘境','校园奇谈','连击爆发','叠甲反击','剧毒消耗','抽牌循环','暗黑厚涂','明快动漫','复古像素','国风水墨']
function illustration(k) {
 const i=images.indexOf(k)
 return '<div class="picture '+(i<4?'world':'power')+'" style="--x:'+((i<4?i%2:i%4/3)*100)+'%;--y:'+(i<4?Math.floor(i/2)*100:Math.floor((i-4)/4)*50)+'%"></div>'
}
const RULE_CHOICES=[
 ['age_burn','岁月燃烧','#ffc16d','每出一张牌 +3 岁，回合末 +2 岁。年龄越大，每段攻击越强，最高 +10。','满 100 岁立即战败','返老还童'],
 ['overheat','过载引擎','#ff835e','每张牌积攒 16 热量，高热提升攻击。每场战斗重新计量。','满 100 承受 10 伤害并清零','极速散热'],
 ['sanity','理智深渊','#c69dff','出牌 −6 理智，受伤再减 9。越接近疯狂，攻击越强。','归零塞入两张干扰牌，回弹 30%','静心冥想'],
 ['gold','黄金法则','#ffdf76','开局 120 金，商店八折。每持有 40 金，每段攻击 +1，最高 +4。','花 25 金打出 20 点伤害','撒币重击']
]
function ruleEmblem(i){
 const paths=[
  '<path d="M21 10H59M21 70H59M25 10V18Q25 29 37 38V42Q25 51 25 62V70M55 10V18Q55 29 43 38V42Q55 51 55 62V70"/><path fill="currentColor" d="M31 22H49L40 34ZM30 63L40 52 50 63Z"/><path stroke-dasharray="1 4" d="M40 36V52"/>',
  '<path d="M34 6H46L49 16 58 19 66 16 73 29 66 37V44L73 52 66 64 57 61 49 65 46 74H34L31 65 22 61 14 64 7 52 14 44V37L7 29 14 16 22 19 31 16Z"/><circle cx="40" cy="40" r="20"/><path fill="currentColor" d="M44 25L28 42H39L36 55 52 37H41Z"/>',
  '<path d="M6 40Q40 0 74 40Q40 80 6 40ZM40 6V16M22 10L27 20M58 10L53 20M40 64V74M22 70L27 60M58 70L53 60"/><circle cx="40" cy="40" r="14"/><path fill="currentColor" d="M40 30L46 40 40 50 34 40Z"/>',
  '<circle cx="40" cy="40" r="31"/><circle cx="40" cy="40" r="25" stroke-dasharray="2 4"/><path d="M21 32L32 22H48L59 32 40 59ZM21 32H59M32 22L32 32 40 59 48 32 48 22M32 32L40 22 48 32"/>'
 ]
 return '<svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+paths[i]+'</svg>'
}
const appState = {
  health: null,
  settings:{artPolicy:'manual'},
  step: 0, // 0 theme, 1 archetype, 2 style, 3 twist
  picks: { themeKey: 'campus', archetypeKey: 'combo', styleKey: 'anime', ruleId:'age_burn', twist: '' },
  currentConfig: null,
  balanceNotes: [],
  artUrls: {},
  artStatus: {}, // slot -> idle | loading | ready | failed
  busy: false
}

let toastTimer = null
function showToast(msg, ms = 3600) {
  const t = $('toast')
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(toastTimer)
  if (ms > 0) toastTimer = setTimeout(() => t.classList.remove('show'), ms)
}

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
  if(appState.currentConfig&&engine.state&&engine.state.mode!==appState.currentConfig.difficulty){
    appState.currentConfig.difficulty=engine.state.mode
    saveWork()
  }
}

$('difficulty').onchange=()=>{
  $('modeHint').textContent={easy:'战后回复 15% 生命',standard:'战后保留伤势，自己规划补给',hell:'敌方血伤 +12%，初始干扰牌，精英与首领额外词条'}[$('difficulty').value]
}

function showView(name) {
  $('wizardView').hidden = name !== 'wizard'
  $('studioView').hidden = name !== 'studio'
  window.scrollTo(0, 0)
}

// ---------- Wizard Rendering ----------
const WIZARD_STEPS = [
  { key:'themeKey', label:'世界', title:'故事发生在哪个世界？',listKey:'themes'},
  { key:'archetypeKey',label:'打法',title:'你想怎么打赢对手？',listKey:'archetypes'},
  { key:'styleKey',label:'画风',title:'用哪种画风讲这个故事？',listKey:'styles'},
  { key:'twist',label:'特殊规则',title:'哪条规则会改变这场冒险？'}
]

function changeStep(index){
  appState.step=index
  renderWizard()
  window.scrollTo({top:0,behavior:'smooth'})
}
function renderWizard() {
  if (!appState.health) return
  const catalog = appState.health.catalog

  // Stepper
  $('wizardStepper').innerHTML = WIZARD_STEPS.map((s, idx) => {
    const cls = idx === appState.step ? 'active' : idx < appState.step ? 'done' : ''
    return `
      <button type="button" class="step-tab ${cls}" data-step="${idx}"><b>${idx<appState.step?"✓":idx+1}</b>${s.label}</button>
      ${idx < WIZARD_STEPS.length - 1 ? '<span class="step-sep"></span>' : ''}
    `
  }).join('')
  $('wizardStepper').querySelectorAll('[data-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      changeStep(Number(btn.dataset.step))
    })
  })

  const cur = WIZARD_STEPS[appState.step]
  const host = $('wizardStepHost')

  if (cur.listKey) {
    const items = catalog[cur.listKey]
    const letters = ['A', 'B', 'C', 'D']
    host.innerHTML = `
      <h2 class="step-title">${cur.title}</h2>
      <div class="choice-grid">
        ${items.map((item, idx) => {
          const selected = appState.picks[cur.key] === item.key
          return `
            <button type="button" class="choice-card ${selected ? 'selected' : ''}" data-pick="${item.key}" aria-pressed="${selected}">
              <div class="choice-visual">${illustration(item.key)}</div>
              <div class="choice-head">
                <span class="letter-tag">${letters[idx]}</span>
                <span class="choice-name">${sampleTitles[images.indexOf(item.key)]}</span>
                <span class="tick">✓</span>
              </div>
              <p class="choice-desc">${hints[images.indexOf(item.key)]}</p>
            </button>
          `
        }).join('')}
      </div>
    `
    host.querySelectorAll('[data-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        appState.picks[cur.key] = btn.dataset.pick
        host.querySelectorAll('[data-pick]').forEach(x=>{
          x.classList.toggle('selected',x===btn)
          x.setAttribute('aria-pressed',String(x===btn))
        })
      })
      btn.addEventListener('dblclick', () => {
        appState.picks[cur.key] = btn.dataset.pick
        if (appState.step < 3) {
          changeStep(appState.step+1)
        }
      })
    })
  } else {
    const tName = sampleTitles[images.indexOf(appState.picks.themeKey)]
    const aName = catalog.archetypes.find(x => x.key === appState.picks.archetypeKey)?.name || ''
    const sName = catalog.styles.find(x => x.key === appState.picks.styleKey)?.name || ''
    host.innerHTML = `
      <div class="rules-head"><h2 class="step-title">${cur.title}</h2><small>${tName}　/　${aName}　/　${sName}</small></div>
      <div class="choice-grid rule-choices">
      ${RULE_CHOICES.map(([id,name,color,detail,edge,card],i)=>{
        const selected=appState.picks.ruleId===id
        return `<button class="choice-card rule-choice ${selected?'selected':''}" type="button" data-rule="${id}" aria-pressed="${selected}" style="--ink:${color}">
          <span class="emblem"><span class="letter-tag">${'ABCD'[i]}</span>${ruleEmblem(i)}<span class="tick">✓</span></span>
          <strong class="choice-name">${name}</strong>
          <span class="choice-desc">${detail}</span><span class="edge">${edge}</span><span class="signature-name">✦　${card}</span>
        </button>`
      }).join('')}
      </div>
      <div class="twist-card">

        <div class="idea-title"><label for="twistInput">${connected?'一句话自创规则或剧情（选填）':'改写规则（选填）'}</label><button type="button" id="rollIdea" class="chip">摇一个脑洞</button></div>
        <input id="twistInput" maxlength="200" class="twist-input" placeholder="试试：每出一张牌增加 7 点杂音，杂音越高护盾越厚" />
        <small id="ruleHint" aria-live="polite"></small>
      </div>`
    const input=$('twistInput')
    const hint=()=>{
      const result=interpret(appState.picks)
      host.querySelectorAll('[data-rule]').forEach(el=>{
        const picked=!input.value.trim()&&el.dataset.rule===appState.picks.ruleId
        el.classList.toggle('selected',picked)
        el.setAttribute('aria-pressed',String(picked))
      })
      $('ruleHint').textContent=connected?'Kimi 将根据你的想法设计游戏，留空则用所选规则。按模型用量计费。':result?'本局生效 · '+result.name+'　'+result.summary:'未识别规则。试试「每出牌增加 7 点杂音」，或清空文字使用上面的原型。'
      $('btnWizNext').disabled=!connected&&!result
    }
    function idea(value){input.value=appState.picks.twist=value;hint()}
    idea(appState.picks.twist)
    input.oninput=()=>{appState.picks.twist=input.value;hint()}
    host.querySelectorAll('[data-rule]').forEach(btn=>btn.onclick=()=>{
      appState.picks.ruleId=btn.dataset.rule
      host.querySelectorAll('[data-rule]').forEach(x=>{
        x.classList.toggle('selected',x===btn)
        x.setAttribute('aria-pressed',String(x===btn))
      })
      idea('')
    })
    const ideas=['每出牌增加 7 点杂音，杂音越高护盾越厚','每出牌增加 12 点热量，过载后重置','每出牌消耗 5 点理智','每出牌老 2 岁，百岁战败','每出牌增加 9 点压力']
    $('rollIdea').onclick=()=>{const choices=ideas.filter(s=>s!==input.value);idea(choices[Math.floor(Math.random()*choices.length)])}
  }
  $('wizardView').classList.toggle('rule-step',appState.step===3)
  $('btnWizPrev').hidden=appState.step===0
  $('btnWizNext').textContent=appState.step===3?(connected?'用 Kimi 生成 →':'生成并开玩 →'):'下一步 →'

  $('autoArtLabel').hidden=!(appState.step===3&&connected&&appState.health.ark?.configured)
  if(appState.step!==3)$('btnWizNext').disabled=false
}
function appendReviseLog(role, text) {
  const box = $('reviseLog')
  const item = document.createElement('div')
  item.className = `log-item ${role}`
  item.textContent = text
  box.append(item)
  box.scrollTop = box.scrollHeight
}

let history=[]
const undoStack=[]
function remember(role,content){
  history.push({role,text:content.trim().slice(0,220)})
  history=history.slice(-6)
}
function refreshAssistant(){
  const {currentConfig:cfg,balanceNotes,ruleSource}=appState
  const r=cfg.customMechanic
  $('btnUndo').hidden=!undoStack.length
  $('btnUndo').title='撤回上次配置修改（可撤回 '+undoStack.length+' 次）'
  const chips=r?[
    ['这关怎么打'],['当前规则怎么玩'],['调慢规则增长速度'],['加一张联动卡','加一张联动当前规则的新卡'],['加一张中毒卡']
  ]:[
    ['这关怎么打'],['首领血伤 −20%','首领血量与伤害降低20%'],['加入流派联动卡'],['新增主题奇遇'],['加一张中毒卡']
  ]
  $('quickReviseChips').replaceChildren(...chips.map(([title,inst])=>{
    const btn=document.createElement('button')
    btn.type='button'
    btn.className='chip'
    btn.dataset.inst=inst||title
    btn.textContent=title
    btn.onclick=()=>handleRevise(btn.dataset.inst)
    return btn
  }))
  const fields=[
    ['规则来源',!r?'经典模式':ruleSource==='kimi'?'Kimi 自定义规则':ruleSource==='sample'?'成品原始配置':ruleSource==='edited'?'离线规则解析':'原型规则'],
    ['编译后参数',r?r.name+' · 初始 '+r.initial+r.unit+'。'+r.summary:'仅使用流派、场地与卡牌效果。'],
    ['平衡护栏记录',balanceNotes.join('。')||'所有数值均在安全区间内，无需拦截']
  ]
  $('balanceNotesBox').replaceChildren(...fields.map(([name,value])=>{
    const row=document.createElement('div'),label=document.createElement('b')
    label.textContent=name
    row.append(label,document.createTextNode(value))
    return row
  }))
}
$('balancePill').onclick=()=>{
  const box=$('balanceNotesBox')
  box.hidden=!box.hidden
  $('balancePill').setAttribute('aria-expanded',String(!box.hidden))
}
function installConfig(config,notes,source){
  appState.currentConfig=config
  appState.balanceNotes=notes
  appState.ruleSource=source
  $('gameTitle').textContent=config.meta.title
  $('gameTagline').textContent=config.meta.tagline
  const placements=engine.hotPatchConfig(config)
  refreshAssistant()
  if(connected)renderArtSlots()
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
 $('btnResume').hidden=false
 $('btnResume').onclick=()=>showView('studio')
}
function openStudio(config, balanceNotes = [], autoGenerateArt = true, preset='', art={},resume=false,ruleSource='') {
  config={...config,difficulty:resume?config.difficulty:$('difficulty').value}
  generation++
  if(appState.busy)$('toast').classList.remove('show')
  presetId=preset
  $('drawer').parentNode.classList.remove('open')
  $('drawer').textContent='打开冒险助手 ↑'
  $('drawer').setAttribute('aria-expanded',false)
  appState.currentConfig = structuredClone(config)
  appState.balanceNotes = balanceNotes
  appState.ruleSource=ruleSource||(config.customMechanic?'prototype':'classic')
  history=[]
  undoStack.length=0
  $('reviseInput').value=''
  $('balanceNotesBox').hidden=true
  $('balancePill').setAttribute('aria-expanded','false')
  refreshAssistant()
  appState.artUrls = {...art}
  appState.artStatus = {}
  appState.budgetNotified=false

  $('gameTitle').textContent = config.meta.title
  $('gameTagline').textContent = config.meta.tagline

  $('reviseLog').replaceChildren()
  const rule=config.customMechanic
  appendReviseLog('system',rule?[config.ruleNotice,rule.icon+' '+rule.name+' · '+rule.summary].filter(Boolean).join('\n'):
    '《'+config.meta.title+'》已就绪。可以询问本回合打法，也可以直接修改卡牌。')
  showView('studio')
  engine.loadGame(config,art,presetId)
  if(connected){renderArtSlots();if(autoGenerateArt)generateAllSixSlots(true)}
  saveWork()


}


const SLOT_LABELS = {
  bg: '战斗背景',
  hero: '主角立绘',
  boss: 'Boss 立绘',
  card_1: '王牌卡 1',
  card_2: '王牌卡 2',
  card_3: '王牌卡 3'
}
function getSlotPrompt(config, slot) {
  if (slot === 'bg') return config.backgroundPrompt || config.meta.title+'，'+config.meta.tagline
  if (slot === 'hero') return config.hero.imagePrompt || config.hero.name+'，'+config.hero.title+'，主角立绘'
  if (slot === 'boss') return config.stages[3]?.imagePrompt || `${config.stages[3]?.name}终极Boss立绘`
  const card = config.cards.find(c => c.artSlot === slot)
  return card?.imagePrompt || `${card?.name || '技能'}华丽特效插画`
}

function renderArtSlots() {
  const cfg = appState.currentConfig
  if (!cfg) return
  const slots = ['bg', 'hero', 'boss', 'card_1', 'card_2', 'card_3']
  const filled=slots.filter(s=>appState.artUrls[s]).length
  const loading=slots.some(s=>appState.artStatus[s]==='loading')
  $('btnGenAllArt').textContent=loading?'绘制中 '+filled+'/6':filled===6?'已完成 6/6':'补全插画'
  $('btnGenAllArt').disabled=loading||filled===6
  $('artSlots').innerHTML = slots.map(slot => {
    const st = appState.artStatus[slot] || 'idle'
    const url = appState.artUrls[slot]
    const label = st === 'loading' ? '绘制中…' : st === 'failed' ? '重试' : SLOT_LABELS[slot]
    return `
      <button type="button" class="art-slot-btn ${st}" ${st==="loading"?"disabled":""} data-slot="${slot}" title="点击生成或重绘：${SLOT_LABELS[slot]}">
        ${url ? `<img src="${url}" alt="${SLOT_LABELS[slot]}" />` : engine.illustration(slot)}
        <span>${label}</span>
      </button>
    `
  }).join('')

  $('artSlots').querySelectorAll('[data-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.slot
      const alreadyHas = Boolean(appState.artUrls[slot])
      triggerSlotGeneration(slot, { forceRedraw: alreadyHas })
    })
  })
}

async function triggerSlotGeneration(slot, { forceRedraw = false, customPrompt = null } = {}) {
  const cfg = appState.currentConfig
  if (!cfg || appState.artStatus[slot]==='loading')return
  if(appState.settings.artPolicy==='off'){showToast('当前只使用内置插画，在设置中开启生成。');return}
  const session=generation
  if (!connected || !appState.health?.ark?.configured) {
    showToast('未连接方舟，当前使用内置插画')
    return
  }
  appState.artStatus[slot] = 'loading'
  renderArtSlots()

  try {
    const prompt = customPrompt || getSlotPrompt(cfg, slot)
    const res = await api('generate-asset', {
      slot,
      styleKey: cfg.meta.styleKey,
      prompt,
      model: appState.settings.arkModel || appState.health.ark.model,
      forceRedraw
    })
    if(session!==generation)return
    if(!/^\/api\/image\/[a-f0-9]{64}$/.test(res.url))throw Error('图片地址无效')
    appState.artUrls[slot] = res.url
    appState.artStatus[slot] = 'ready'
    engine.setArtUrl(slot, res.url)
    saveWork()
  } catch (err) {
    if(session!==generation)return
    appState.artStatus[slot] = 'failed'
    if(!err.message.includes('已到生图上限')||forceRedraw||appState.settings.artPolicy!=='auto')showToast(`${SLOT_LABELS[slot]}：${err.message}`, 4500)
    else if(!appState.budgetNotified){
      appState.budgetNotified=true
      appendReviseLog('system','本地生图预算已用完，未命中缓存的插画使用内置图。规则和导出照常可用。')
    }
  } finally {
    renderArtSlots()
  }
}

function generateAllSixSlots(forceAuto = false) {
  const policy = appState.settings.artPolicy
  if (!forceAuto && policy !== 'auto') return
  if (!appState.health?.ark?.configured) {
    if(forceAuto)showToast('未配置插画服务，当前使用内置插画')
    return
  }
  const slots = ['bg', 'hero', 'boss', 'card_1', 'card_2', 'card_3']
  for (const s of slots) {
    if (!appState.artUrls[s]) triggerSlotGeneration(s)
  }
}
let connected=false;
const preview=['127.0.0.1','localhost'].includes(location.hostname) && location.port==='4380';
const embedded=window!==parent && document.referrer.startsWith(location.origin+'/') && !!parent.getForgeHealth;
async function api(path,body){
  try{
  if(!preview)throw Error('离线原型引擎');
  const res=await fetch('../../api/'+path,body?{
    method:'POST',headers:{'Content-Type':'application/json','X-CardForge':'portfolio'},body:JSON.stringify(body)
  }:{cache:'no-store',signal:AbortSignal.timeout(2500)});
  const reply=await res.json();
  if(reply.offline||res.status===429||res.status>=500)window.setForgeMode({online:false},true);
  if(!res.ok||reply.error)throw new Error(reply.error||'工坊服务未响应。',{cause:'service'});
  return reply;
  }catch(error){
    if(error.cause==='service')throw error;
    if(body)window.setForgeMode({online:false},true);
    throw Error('工坊服务暂时不可用，已切回离线原型引擎。');
  }
}
function syncMode(notify=true){
  const art=connected&&appState.health.ark?.configured;
  $('connect').textContent=connected?'Kimi 已连接':'离线原型引擎';
  $('connect').setAttribute('aria-pressed',String(connected));
  $('connect').title=connected?'切换为离线模式':'重试连接 Kimi';
  $('connect').disabled=!preview;
  $('assistTitle').textContent=connected?'冒险助手 · Kimi':'冒险助手 · 离线';
  $('illustrations').hidden=!art;
  $('reviseInput').placeholder=connected?'问牌局、改卡牌或重画插画':'试试「加一张中毒卡」';
  document.body.dataset.online=String(connected);
  if(!art)$('autoArt').checked=false;
  if(embedded&&notify)parent.postMessage({type:'forge-mode',status:connected?{online:true,kimi:appState.health.kimi,ark:appState.health.ark}:{online:false}},location.origin);
  renderWizard();
  if(appState.currentConfig){refreshAssistant();if(art)renderArtSlots()}
}
window.setForgeMode=(status,notify=false)=>{
  connected=!!(status?.online&&status.kimi?.configured);
  appState.health.kimi=connected?status.kimi:null;
  appState.health.ark=connected?status.ark:null;
  syncMode(notify);
};
async function connect(){
  $('connect').disabled=true;
  $('connect').textContent='连接中…';
  let status;
  try{status=await api('health')}catch{}
  window.setForgeMode(status,true);
  if(!connected)showToast('工坊服务未连接，已切换到离线原型引擎。',4000);
}
$('connect').onclick=()=>{
  if(appState.busy||Object.values(appState.artStatus).includes('loading'))return showToast('请等当前请求完成后再切换模式。');
  if(!connected)return connect();
  window.setForgeMode({online:false},true);
}
$('btnGenAllArt').onclick=()=>generateAllSixSlots(true);
function lockInputs(busy){
  appState.busy=busy;
  for(const id of ['wizardView','btnResume','btnLogo','btnBackWizard','quickReviseChips'])$(id).inert=busy;
  $('connect').disabled=busy||!preview;
}
async function handleCreateGame(){
  if(appState.busy)return;
  if(!connected){
    const mechanic=interpret(appState.picks)
    if(!mechanic)return
    const res=localGame({...appState.picks,mechanic})
    openStudio(res.config,res.balanceNotes,false,'',{},false,appState.picks.twist?'edited':'prototype')
    return
  }
  lockInputs(true);
  $('btnWizNext').disabled=true;
  $('btnWizNext').textContent='Kimi 正在生成…';
  $('ruleHint').textContent='正在设计卡牌和八层冒险，生成后会自动校准。';
  const draw=$('autoArt').checked&&appState.health.ark?.configured;
  let error='';
  try{
    const r=await api('create-game',appState.picks);
    if(r.approximation)r.config.ruleNotice=String(r.approximation).slice(0,160);
    openStudio(r.config,r.balanceNotes||[],draw,'',{},false,r.ruleSource);
    appendReviseLog('system',draw?'Kimi 已生成牌组，方舟正在绘制插画。':'Kimi 已生成牌组。可以直接出牌，也可以告诉我想改哪里。');
    if(parent!==window)parent.postMessage({type:'forge-play'},location.origin)
  }catch(e){error=e.message}
  finally{
    lockInputs(false);renderWizard();
    if(error){
      showToast(error,5000);
      if(!connected && interpret(appState.picks))return handleCreateGame();
      $('ruleHint').textContent=error+' 已保留输入，请选择一条本地规则再试。';
    }
  }
}
async function handleRevise(instruction) {
  const session=generation
  const text = String(instruction || '').trim()
  if (!text || appState.busy || !appState.currentConfig) return

  lockInputs(true)
  $('btnReviseSend').textContent='…'
  $('btnReviseSend').disabled = true
  $('btnUndo').disabled=true
  $('reviseLog').setAttribute('aria-busy','true')
  appendReviseLog('user', text)
  $('reviseInput').value = ''

  try {

    const request={currentConfig:appState.currentConfig,instruction:text,history,liveState:engine.getLiveSnapshot()}
    let res;
    if(connected){
      try{res=await api('revise-game',request)}
      catch(err){
        if(connected)throw err
        appendReviseLog('system',err.message)
        res=revise(request)
      }
    }else res=revise(request)

    if(session!==generation)return
    if(res.action==='answer'){
      appendReviseLog('ai-answer',res.answer)
      remember('user',text)
      remember('assistant',res.answer)
      return
    }
    if (res.action === 'redraw_asset') {
      if(appState.settings.artPolicy==='off')return appendReviseLog('system','插画已关闭，已保留原图。')
      if(!appState.health?.ark?.configured){
        appendReviseLog('system','插画服务未启用，已保留原图。')
        return
      }
      if (appState.artStatus[res.slot]==='loading'){
        appendReviseLog('system','这张插画还在绘制，请稍后再试。')
        return
      }
      appendReviseLog('system','正在重绘'+SLOT_LABELS[res.slot]+'…')
      await triggerSlotGeneration(res.slot,{forceRedraw:true,customPrompt:res.newPrompt})
      if(session!==generation)return
      if(appState.artStatus[res.slot]!=='ready')return appendReviseLog('system','重绘未完成，保留原图。')
      const cfg=appState.currentConfig
      if(res.slot==='bg')cfg.backgroundPrompt=res.newPrompt
      else {
        const item=res.slot==='hero'?cfg.hero:res.slot==='boss'?cfg.stages[3]:cfg.cards.find(c=>c.artSlot===res.slot)
        if(item)item.imagePrompt=res.newPrompt
      }
      saveWork()
      appendReviseLog('system','已更新'+SLOT_LABELS[res.slot]+'。')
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
      appendReviseLog('ai-patch',''+reply)
      remember('user',text)
      remember('assistant',reply)
    } else appendReviseLog('system','未检测到可生效的配置改动。')
  } catch (err) {
    if(session!==generation)return
    if(!$('reviseInput').value)$('reviseInput').value=text
    appendReviseLog('system','未完成请求。'+err.message)
  } finally {
    lockInputs(false)
    $('btnReviseSend').textContent='↑'
    $('btnReviseSend').disabled = false
    $('btnUndo').disabled=false
    $('reviseLog').setAttribute('aria-busy','false')
    $('btnWizNext').disabled=false
  }
}

async function doExport() {
  if (!appState.currentConfig) return
  const pending=Object.values(appState.artStatus).includes('loading')
  showToast('正在导出当前卡组和插画…', 2500)
  try{await exportStandaloneHtml(appState.currentConfig, {...appState.artUrls},presetId)}catch{showToast('导出失败，请检查本地连接后重试');return}
  showToast(pending?'已导出当前版本。插画完成后可再次导出。':'已导出，双击 HTML 文件即可离线游玩。', 2500)
}

// ---------- Event Bindings ----------
$('btnLogo').onclick = () => showView('wizard')
$('btnBackWizard').onclick = () => showView('wizard')
$('drawer').onclick=()=>{
 const active=$('drawer').parentNode.classList.toggle('open')
 $('drawer').setAttribute('aria-expanded',active)
 $('drawer').textContent=active?'收起调整 ↓':'打开冒险助手 ↑'
}
$('btnTheme').onclick = () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', next)
  $('btnTheme').textContent = next === 'dark' ? '☀' : '☾'
}
$('btnWizPrev').onclick = () => {
  if (appState.step > 0) {
    changeStep(appState.step-1)
  }
}


$('btnWizNext').onclick = () => {
  if (appState.step < 3) {
    changeStep(appState.step+1)
  } else {
    handleCreateGame()
  }
}

$('btnMute').onclick = () => {
  sfx.muted = !sfx.muted
  $('btnMute').textContent = sfx.muted ? '🔇' : '🔊'
}
$('btnRestart').onclick = () => engine.openRestart()
$('btnExportHtml').onclick = doExport
$('reviseForm').addEventListener('submit', e => {
  e.preventDefault()
  handleRevise($('reviseInput').value)
})

appState.health={catalog:{themes:Object.values(THEMES),archetypes:Object.values(ARCHETYPES),styles:Object.values(STYLE_LOCKS)}}
if(embedded)window.setForgeMode(await parent.getForgeHealth());
else if(preview && new URLSearchParams(location.search).get('mode')!=='offline')await connect();
else syncMode(false);

// Only read the JSON declarations from the four supplied exports. No dynamic script execution.
async function loadOriginal(id){
  const samples=['midnight-radio','burning-years','orange-cat','molten-gate']
  if(!samples.includes(id))return
  try{
    const source=await fetch('../demos/'+id+'.html')
    if(!source.ok)throw Error()
    const html=await source.text()
    const read=name=>JSON.parse(html.split('const '+name+' = ')[1].split('\n')[0].trim().replace(/;$/,''))
    const cfg=read('GAME_CONFIG')
    Object.assign(appState.picks,cfg.meta,{ruleId:cfg.customMechanic?.id||'age_burn'})
    if(!RULE_CHOICES.some(([code])=>appState.picks.ruleId===code))appState.picks.ruleId='overheat'
    renderWizard()
    $('difficulty').value=cfg.difficulty||'standard'
    openStudio(cfg,[],false,id==='orange-cat'?'preset_campus_cat':'',read('GAME_ART'),true,'sample')
    appendReviseLog('system','改编副本已就绪。试试加一张中毒卡，原作会保留。')
  }catch{showToast('读取原作失败，可以直接从四步向导开始。',5000)}
}
loadOriginal(new URLSearchParams(location.search).get('edit'))
