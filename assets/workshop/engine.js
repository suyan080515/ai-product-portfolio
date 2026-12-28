import { sfx } from './sfx.js'

const PERKS={
 combo:'连击 · 每多出一张牌，后续攻击每段 +1，最多 +2',
 shield:'反击 · 格挡时反弹吸收伤害的40%，向上取整',
 poison:'淬毒 · 每回合首次下毒额外施加 1 层',
 cycle:'回旋 · 每回合首次用牌抽牌，返还 1 点能量'
}
const escapeText=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
// Each silhouette uses a cut gem face and a lighter, offset facet.
const badges={
  strike:['M14 62 25 51 18 44 23 39 30 43 60 12 78 8 74 26 43 56 47 64 42 69 35 62 24 73 23 78 13 79 9 70Z','M31 47 76 10 39 55 23 43 16 72 28 56Z'],
  slash:['M8 58Q24 24 67 10L46 26 54 23Q24 40 8 58ZM17 74Q36 32 80 19L58 36 68 32Q41 50 17 74ZM41 76Q54 53 79 44L57 65 61 59Z','M12 54Q29 24 63 13L34 33ZM20 70Q38 34 77 22L46 44Z'],
  shatter:['M42 9 10 21 14 45Q16 63 40 77L35 57 42 50 32 42 43 30ZM52 11 78 23 72 49Q68 64 48 76L49 57 58 46 49 41 57 27Z','M16 26 38 15 32 39 26 45 39 53 34 54 19 46ZM57 18 73 25 67 42 53 41Z'],
  block:['M44 7 78 20 74 46Q70 66 44 80Q18 66 14 46L10 20ZM44 18 22 27 25 46Q29 58 44 68Q60 58 63 46L66 27ZM44 24 60 31 57 45 44 61 31 45 28 31Z','M44 25 44 60 31 45 28 31ZM11 20 44 8 44 16 21 26Z'],
  heal:['M32 8H56V18L52 22V31Q70 38 69 55A25 25 0 1 1 36 31V22L32 18Z','M37 12H51V16H37ZM40 38H48V49H59V57H48V68H40V57H29V49H40Z'],
  draw:['M44 8 52 35 78 44 52 51 44 79 36 51 10 44 36 35ZM68 11 71 19 80 22 71 25 68 34 65 25 57 22 65 19Z','M44 9 44 44 36 35ZM44 44 77 44 52 51ZM44 44 44 78 36 51Z'],
  poison:['M30 9H58L55 19H52V35L77 66Q81 76 70 76H18Q7 76 11 66L36 35V19H32ZM40 20V37L31 49H57L48 37V20Z','M31 58A5 5 0 1 0 41 58 5 5 0 1 0 31 58M46 65A4 4 0 1 0 54 65 4 4 0 1 0 46 65M55 57A2 2 0 1 0 59 57 2 2 0 1 0 55 57'],
  energy:['M42 6H69L50 34 73 32 26 83 36 51 15 54Z','M43 7H64L35 42 54 41 28 79 37 50 17 53Z'],
  siphon:['M43 7Q59 30 68 42A27 27 0 1 1 20 42Z','M40 24Q12 53 35 64Q27 52 40 24ZM53 38 56 46 64 49 56 52 53 60 50 52 42 49 50 46Z'],
  ward:['M44 9 78 21 74 47 44 79 14 47 10 21ZM44 19 23 29 30 47 44 59 58 47 65 29Z','M44 18 54 40 46 37 45 66 42 66 41 37 33 40Z'],
  thrust:['M11 72 34 35 28 29 78 9 59 59 52 52 20 79Z','M15 71 74 13 46 51 38 49Z'],
  curse:['M44 7 76 44 44 81 12 44ZM44 18 65 44 44 70 23 44Z','M39 29H49L46 48H42ZM40 54H48V61H40Z']
}
let badgeSequence=0
function cardBadge(card){
  const has=type=>card.effects.some(e=>e.type===type)
  const hits=card.effects.filter(e=>e.type==='damage')
  const name=card.isCurse?'curse':has('poison')?'poison':has('heal')?'heal':has('vulnerable')?'shatter':
    hits.length>1||hits[0]?.times>1?'slash':has('energy')?'energy':has('self_damage')?'siphon':
    has('block')?(hits.length||has('draw')?'ward':'block'):hits.length?(has('draw')?'thrust':'strike'):'draw'
  const [body,facet]=badges[name],id='gem'+(++badgeSequence)
  return `<svg data-badge="${name}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1">
      <stop stop-color="#fff"/><stop offset=".38" stop-color="currentColor"/><stop offset="1" stop-color="#212853"/>
    </linearGradient></defs>
    <g fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="45" opacity=".36" stroke-dasharray="1 4" stroke-width="3"/>
      <circle cx="50" cy="50" r="41" opacity=".55"/>
      <path d="M50 6 88 72H12ZM50 94 12 28H88Z" opacity=".26"/>
      ${name==='draw'?'<ellipse cx="50" cy="50" rx="47" ry="15" transform="rotate(-32 50 50)" stroke-width="2"/>':''}
    </g>
    <g transform="translate(8 8) scale(.95)" stroke-linejoin="round">
      <path d="${body}" fill="url(#${id})" stroke="#dcfaff" stroke-width="1.15" fill-rule="evenodd"/>
      <path d="${facet}" fill="#fff" opacity=".77"/>
    </g>
    <path d="M16 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM79 68l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z" fill="white"/>
  </svg>`
}

const fixedArt={cat_claw:9,cat_coffee:8,cat_combo:9,cat_burst:0,cat_notes:3,cat_shortcut:9,cat_nap:8,xx_cauldron:11,xx_venom:2,xx_elixir:10,xx_breath:10,xx_mist:11}
const genericTiles=[0,1,2,3]
const themedArt={campus:[8,9,3],cyberpunk:[1,3,0],xianxia:[10,11,0],fantasy:[3,0,1]}
const tileMaps=new WeakMap()
function skillPic(card,config){
 let tiles=tileMaps.get(config)
 if(!tiles){tiles=allocateTiles(config);tileMaps.set(config,tiles)}
 const {tile:i=0,tint=0}=tiles.get(card.id)||{}
 return '<div class="power splash" data-tile="powers-'+i+'" data-tint="'+tint+'" style="--x:'+((i%4)/3*100)+'%;--y:'+Math.floor(i/4)*50+'%"></div>'
}
function allocateTiles(config){
 const theme=themedArt[config.meta.themeKey]||genericTiles
 const allowed=new Set([...genericTiles,...theme])
 const pools={damage:[0,9,8],block:[1,9],draw:[3,8,9],poison:[2,11],energy:[8,9,3],heal:[10,8,1],vulnerable:[3,2],meter:[theme[0]],meter_damage:[theme[1],theme[2]],gold_damage:[8,0]}
 const chosen=new Map(),counts=new Map(),signature=new Set()
 // Resolve each distinct card once. The hand, art strip and export share its tile and tint.
 for(const c of [...config.cards,config.curseCard]){
   if(chosen.has(c.id))continue
   const type=c.effects.some(e=>e.type==='poison')?'poison':c.effects[0]?.type
   const pool=(c.isCurse?[2]:pools[type]||[3,0]).filter(n=>allowed.has(n))
   let hash=0
   for(const ch of c.id+c.name)hash=(hash*31+ch.charCodeAt(0))>>>0
   const pos=hash%pool.length
   const order=[...pool.slice(pos),...pool.slice(0,pos)]
   const fixed=Object.hasOwn(fixedArt,c.id)&&allowed.has(fixedArt[c.id])?fixedArt[c.id]:undefined
   const special=/^rule_[012]$/.test(c.id)?theme[Number(c.id.at(-1))]:undefined
   const distinct=c.artSlot?[...order,0,3,1,...allowed].find(n=>!signature.has(n)):undefined
   const tile=fixed??special??distinct??order.find(n=>!counts.has(n))??order[0]
   const used=counts.get(tile)||0
   chosen.set(c.id,{tile,tint:used%4})
   counts.set(tile,used+1)
   if(c.artSlot)signature.add(tile)
 }
 return chosen
}
function worldPic(key){
 const i=Math.max(0,['cyberpunk','fantasy','xianxia','campus'].indexOf(key))
 return '<div class="world" data-tile="worlds-'+i+'" style="--x:'+((i%2)*100)+'%;--y:'+Math.floor(i/2)*100+'%"></div>'
}
function portrait(top,idx,foe=false){
 return '<div class="avatar'+(foe?' foe':'')+'" data-tile="'+(foe?'foes':'people')+'-'+(idx+(top?0:4))+'" style="--x:'+(idx/3*100)+'%;--y:'+(top?0:100)+'%"></div>'
}
function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const MODES={easy:'轻松体验',standard:'标准挑战',hell:'地狱进阶'}
const POTIONS={heal:['急救药水','回复 15 生命'],shield:['铁壁药水','获得 16 护盾'],energy:['超频药水','本回合能量 +2']}
const NODES={fight:'遭遇',mystery:'迷雾',strong:'强敌',camp:'休整',elite:'精英',shop:'商店',boss:'首领'}
const FIGHTS=['fight','strong','elite','boss']
const AFFIXES={
 swift:'迅捷 · 首回合攻击 +3',thick_skin:'厚皮 · 开局 +12 盾',greedy:'贪婪 · 掉落额外 40 金',
 vampiric:'吸血 · 回复未格挡伤害的一半',volatile:'狂血 · 低于 35% 生命时攻击永久 +3',
 plated:'铁甲 · 回合末 +4 盾',enrage:'激怒 · 每出 3 张牌攻击 +2',
 curser:'干扰 · 每 2 回合塞入干扰牌',thorns:'荆棘 · 每段攻击反伤 2，护盾可挡'
}
const randomOne=arr=>arr[Math.floor(Math.random()*arr.length)]
function generateActMap(){
  // Two combat forks guarantee four battles even along a supply-heavy route.
  const battles=[['fight','strong'],['strong','elite']].map(row=>
    shuffle(Math.random()<.4?FIGHTS.slice(0,3):row))
  const forks=['camp','mystery',randomOne(['mystery','shop','shop'])].map(key=>{
    const row=[key,randomOne(['fight','strong','elite'])]
    if(Math.random()<.55)row.push(randomOne(['fight','strong','elite','shop','mystery'].filter(k=>!row.includes(k))))
    return shuffle(row)
  })
  return [['fight'],...shuffle([...battles,...forks]),['camp','shop'],['boss']]
}
function endlessMap(){
  return [shuffle([randomOne(['fight','strong']),...shuffle(['camp','shop','mystery']).slice(0,Math.random()<.5?1:2)]),['elite'],['boss']]
}
function upgrade(original){
 const c=structuredClone(original)
 if(c.upgraded||c.isCurse)return c
 c.upgraded=true
 c.name+='+'
 if(c.cost>=2)c.cost--
 else {
  const main=c.effects.find(e=>e.type!=='self_damage')
  if(!main)return c
  if(main.type==='meter_damage')main.ratio=Math.min(.5,main.ratio+.08)
  else if(main.type==='meter')main.value=Math.round(main.value*1.35)
  else main.value=Math.max(main.value+1,Math.round(main.value*1.35))
 }
 return c
}

export class RoguelikeCardEngine {
  constructor(rootEl, { onStageChange, onExport, delay } = {}) {
    this.delay = delay || (ms=>new Promise(resolve=>setTimeout(resolve,ms)))
    this.root = rootEl
    this.onStageChange = onStageChange || (() => {})
    this.onExport = onExport || (() => {})
    this.config = null
    this.artUrls = {}
    this.state = null
    this.freshCardIds = new Set()
    this.busy = false
  }

  loadGame(config, artUrls = {},preset='') {
    this.freshCardIds.clear()
    this.preset=preset
    this.config = structuredClone(config)
    this.artUrls = { ...artUrls }
    this.startNewRun()
  }

  getLiveSnapshot(){
    const s=this.state
    if(!s)return null
    const {hero:h,enemy:e,rule:r}=s
    const battle=['player','enemy'].includes(s.phase)
    const counts=pile=>{
      const names=new Map()
      for(const c of pile)names.set(c.name,(names.get(c.name)||0)+1)
      return Array.from(names,([name,n])=>name+'×'+n).sort().slice(0,24)
    }
    const stat={attack_bonus:'攻击',block_bonus:'护盾',poison_bonus:'中毒'}
    return {floor:s.floor,phase:s.phase,mode:s.mode,turn:s.turn,gold:s.gold,log:s.log?.slice(0,120),
      hero:{hp:h.hp,maxHp:h.maxHp,block:h.block,energy:h.energy,capacity:h.capacity,poison:h.poison,vulnerable:h.vulnerable},
      enemy:battle&&e?{name:e.name,hp:e.hp,maxHp:e.maxHp,block:e.block,poison:e.poison,vulnerable:e.vulnerable,
        intent:this.formatIntent(this.currentIntent()).text,traits:[e.trait.label,...e.affixes.map(k=>AFFIXES[k])]}:null,
      rule:r?{name:r.name,value:this.meterValue(),min:r.min,max:r.max,unit:r.unit,bonusText:stat[r.scaling.stat]+' +'+this.ruleBonus(r.scaling.stat)}:null,
      piles:{hand:battle?s.hand.map(c=>(c.name+'('+c.cost+'费 · '+this.cardBrief(c,true,false)+')').slice(0,80)):[],
        drawPile:battle?counts(s.drawPile):[],discardPile:battle?counts(s.discardPile):[],masterDeck:counts(s.masterDeck),masterDeckCount:s.masterDeck.length},
      relics:s.relics.map(t=>t.name),potions:s.potions.map(p=>POTIONS[p][0])}
  }

  hotPatchConfig(next) {
    const old=this.config, s=this.state
    this.config=structuredClone(next)
    const addedCards=[]
    if(!s){this.startNewRun();return {addedCards}}
    this.initRule(old.customMechanic)
    s.hero.maxHp=next.hero.maxHp
    s.hero.hp=Math.min(s.hero.hp,s.hero.maxHp)
    const before=new Map(old.cards.map(c=>[c.id,c]))
    const updated=new Map(next.cards.map(c=>[c.id,c]))
    function replace(c){
      const card=updated.get(c.id)
      return !card?c:c.upgraded?upgrade(card):structuredClone(card)
    }
    // A removed definition (undo of a new card) must leave all piles, even after play.
    const keep=c=>!before.has(c.id)||updated.has(c.id)
    for(const key of ['masterDeck','drawPile','discardPile','hand','rewardChoices'])s[key]=s[key].filter(keep).map(replace)
    if(s.stock?.card)s.stock.card=keep(s.stock.card)?replace(s.stock.card):null
    if(s.phase==='reward'&&s.rewardChoices.length<3)this.rollRewards()
    for(const card of next.cards){
      const difference=card.starterCount-(before.get(card.id)?.starterCount||0)
      if(difference<0){
        let removed=0
        s.masterDeck=s.masterDeck.filter(c=>{
          if(c.id!==card.id||removed>=-difference)return true
          removed++
          return false
        })
        for(const key of ['hand','drawPile','discardPile'])s[key]=s[key].filter(c=>{
          if(c.id!==card.id||!removed)return true
          removed--
          return false
        })
      }
      for(let i=0;i<difference;i++){
        const inHand=s.phase==='player'&&s.hand.length<8
        s.masterDeck.push(structuredClone(card))
        s[inHand?'hand':'drawPile'].push(structuredClone(card))
        if(inHand)this.freshCardIds.add(card.id)
        addedCards.push({name:card.name,placement:inHand?'已直接加入当前手牌':'已加入完整牌库并置于抽牌堆顶部'})
      }
    }
    if(next.difficulty!==old.difficulty){
      s.mode=next.difficulty
      if(s.mode==='hell'){
        const curse={...next.curseCard,initialCurse:true}
        s.masterDeck.push(curse)
        s.discardPile.push(curse)
      }else if(old.difficulty==='hell'){
        for(const key of ['masterDeck','drawPile','discardPile','hand'])s[key]=s[key].filter(c=>!c.initialCurse)
      }
    }
    if(s.phase==='event'){
      const stories=next.events.filter(ev=>!ev.kind)
      s.event=stories.length>old.events.filter(ev=>!ev.kind).length?stories.at(-1):next.events.find(ev=>ev.id===s.event.id)||s.event
      if(this.panel==='copy'&&!s.event.choices.some(c=>c.action==='copy'))this.panel=null
    }
    const e=s.enemy
    if(e){
      const def=this.enemySpec(s.stageIndex)
      const damage=e.maxHp-e.hp
      const oldShield=e.phase2?.shield
      Object.assign(e,def)
      if(old.difficulty!==s.mode)this.rollAffixes(e,true)
      e.hp=Math.max(e.hp>0?1:0,e.maxHp-damage)
      if(e.transformed){
        if(e.charging||e.awakening)e.block=Math.max(1,e.block+e.phase2.shield-oldShield)
        e.intents=e.phase2.intents
      }
      e.intentIndex%=e.intents.length
      if(s.phase==='player')this.transform()
    }
    s.log='改动已生效，继续冒险吧。'
    try{this.render()}finally{this.freshCardIds.clear()}
    return {addedCards}
  }

  setArtUrl(slot, url) {
    this.artUrls[slot] = url
    if (!this.state)return
    const targets=slot==='bg'?'.arena-bg':slot==='hero'?'[data-side="hero"] .portrait-frame':
      slot==='boss'?(this.state.enemy.useCustomArt?'[data-side="enemy"] .portrait-frame':null):
      '[data-slot="'+slot+'"]'
    if(!targets)return
    this.root.querySelectorAll(targets).forEach(host=>{
      const pic=new Image()
      pic.src=url;pic.alt=''
      pic.onload=()=>{host.replaceChildren(pic);pic.animate([{opacity:0},{opacity:1}],450)}
    })
  }

  startNewRun(mode=this.config?.difficulty) {
    if(!this.config)return
    this.config.difficulty=Object.hasOwn(MODES,mode)?mode:'standard'
    this.busy=false
    this.animations=[]
    this.panel=null
    const masterDeck=this.config.cards.flatMap(c=>Array.from({length:c.starterCount},()=>structuredClone(c)))
    if(mode==='hell')masterDeck.push({...this.config.curseCard,initialCurse:true})
    this.state={
      mode:this.config.difficulty,stageIndex:0,floor:1,map:generateActMap(),path:['fight'],phase:'player',masterDeck,
      hero:{hp:this.config.hero.maxHp,maxHp:this.config.hero.maxHp},
      gold:0,potions:[],relics:[],turns:0,wins:0,rewardChoices:[],notice:'',stock:null
    }
    this.initRule()
    this.enterStage(0)
  }
  initRule(previous){
    const r=this.config.customMechanic,s=this.state
    if(!r){
      if(this.panel==='mechanic')this.panel=null
      delete s.rule
      s.awakenNext=false
      s.queuedCurses=0
      return
    }
    const changed=!previous||previous.id!==r.id||previous.scaling.mode!==r.scaling.mode
    if(changed){
      if(r.scaling.mode==='gold'&&!previous&&s.turns===0)s.gold=120
      s.meter=r.initial
      s.awakenNext=false
      s.queuedCurses=0
      s.meterOffset=0
    }else{
      // A mid-fight edit must never kill the hero just by narrowing a threshold.
      const lethal=r.threshold.effect==='instant_defeat'
      s.meter=Math.max(r.min+Number(lethal&&r.threshold.at==='min'),Math.min(s.meter,r.max-Number(lethal&&r.threshold.at==='max')))
    }
    s.rule=r
  }
  meterValue(){
    const s=this.state
    return s.rule?.scaling.mode==='gold'?s.gold:s.meter
  }
  ruleBonus(stat,resource=this.meterValue()){
    const s=this.state,a=s.rule?.scaling
    if(!a||stat!==a.stat)return 0
    const n=a.mode==='gold'?resource:a.mode==='above'?resource-a.baseline:a.baseline-resource
    return Math.min(a.cap,Math.floor(Math.max(0,n)/a.per)*a.value)
  }
  triggerRule(on,consume=false){
    const s=this.state,r=s.rule
    const t=r?.triggers.find(t=>t.on===on)
    // A discharge spends the play's own increment along with the stored resource.
    if(consume)return this.adjustMeter(0,true)
    if(!t||s.hero.hp<=0)return
    const danger=['instant_defeat','overheat_reset','spawn_curse'].includes(r.threshold.effect)
    const harmful=danger&&(r.threshold.at==='max'?t.delta>0:t.delta<0)
    this.adjustMeter(harmful&&this.has('rule_anchor')?Math.sign(t.delta)*Math.ceil(Math.abs(t.delta)/2):t.delta)
  }
  adjustMeter(delta,reset=false){
    const s=this.state,r=s.rule
    if(!r||s.hero.hp<=0)return
    if(r.scaling.mode==='gold'){
      const before=s.gold
      s.gold=Math.max(0,s.gold+delta)
      this.spawnFloat('hero',r.icon+' '+(s.gold>=before?'+':'')+(s.gold-before)+r.unit,r.accent)
      return
    }
    const t=r.threshold,old=s.meter
    s.meter=reset?r.initial:Math.min(r.max,Math.max(r.min,old+delta))
    const moved=s.meter-old
    if(!moved)return
    this.spawnFloat('hero',r.icon+' '+(moved>0?'+':'')+moved+r.unit,r.accent)
    if(reset||s.meter!==r[t.at]||t.effect==='none')return
    const away=t.at==='min'?1:-1
    s.ruleMessage=t.message
    if(t.effect==='instant_defeat'){
      s.hero.hp=0
      s.defeatReason=t.message
    }else if(t.effect==='overheat_reset'){
      s.meter=r.initial
      const blocked=Math.min(s.hero.block,t.damage)
      s.hero.block-=blocked
      // Threshold damage cannot recursively trigger itself.
      this.takeDamage(t.damage-blocked,false)
      s.ruleMessage+=' · 生命 −'+(t.damage-blocked)
      if(!s.hero.hp)s.defeatReason=s.ruleMessage
    }else if(t.effect==='spawn_curse'){
      s.meter+=away*Math.round((r.max-r.min)*.3)
      if(s.enemy?.hp>0&&['player','enemy'].includes(s.phase)){
        for(let i=0;i<2;i++)s.discardPile.push(structuredClone(this.config.curseCard))
      }else s.queuedCurses+=2
    }else if(t.effect==='burst_awaken'){
      s.awakenNext=true
      s.meter=r.initial
    }
    this.spawnFloat('hero',({overheat_reset:'过载重置',spawn_curse:'干扰 +2',burst_awaken:'下回合觉醒',instant_defeat:'战败'})[t.effect],'#ffd486')
  }
  goldPrice(cost){return this.has('rule_anchor')?Math.ceil(cost/2):cost}
  meterDamage(eff,value=this.state.meter){
    const r=this.state.rule
    const base=r.scaling.mode==='below'?r.max-value:value
    return Math.max(4,Math.min(32,Math.floor(base*eff.ratio)))
  }
  altarCost(){
    const r=this.state.rule
    return r.scaling.mode==='gold'?-30:(r.threshold.at==='max'?1:-1)*Math.round((r.max-r.min)*.12)
  }
  ruleBar(){
    const s=this.state,r=s.rule
    if(!r)return ''
    const a=r.scaling,t=r.threshold,gold=a.mode==='gold',n=this.meterValue()
    const max=gold?Math.ceil(a.cap/a.value)*a.per:r.max
    const pct=Math.max(0,Math.min(1,(n-r.min)/(max-r.min)))
    const warning=['instant_defeat','overheat_reset','spawn_curse'].includes(t.effect)&&
      (t.at==='min'?1-pct:pct)+1e-9>=t.warningRatio
    const stat={attack_bonus:'攻击',block_bonus:'护盾',poison_bonus:'中毒'}[a.stat]
    const value=gold?n+' 金':n+' / '+max+' '+r.unit
    return '<button type="button" data-cmd="mechanic" class="meter'+(warning?' danger':'')+'" style="--accent:'+r.accent+'"><span><b>'+r.icon+' '+r.name+' '+value+'</b>'+(a.stat==='attack_bonus'?this.attackTag():'<strong>'+stat+' +'+this.ruleBonus(a.stat)+'</strong>')+'</span><i><em style="width:'+pct*100+'%"></em></i></button>'
  }
  openRestart(){
    this.panel='restart'
    this.render()
  }
  enemySpec(index){
    const def=structuredClone(this.config.stages[index])
    const {mode,floor}=this.state
    const mult={standard:1,easy:.78,hell:1.12}[mode]
    const depth=Math.max(0,floor-8)
    def.maxHp=Math.round(def.maxHp*mult*(1+.12*depth))
    if(mode==='hell'&&def.phase2)def.phase2.shield=Math.min(12,def.phase2.shield)
    for(const m of [...def.intents,...(def.phase2?.intents||[])])if(m.type.startsWith('attack')||m.type==='charge')m.value=Math.round(m.value*mult*(1+.08*depth))
    return def
  }
  has(effect){return this.state.relics.some(r=>r.effect===effect)}
  heal(value){
    const h=this.state.hero,prev=h.hp
    h.hp=Math.min(h.maxHp,Math.max(1,h.hp+value))
    return h.hp-prev
  }
  affix(key){
    const e=this.state.enemy
    return e.trait.type===key||e.affixes.includes(key)
  }
  rollAffixes(e,keep=false){
    const {mode,floor}=this.state
    const count=floor>8?2:floor===1?0:(e.tier==='boss'?0:1)+(mode==='hell'&&['elite','boss'].includes(e.tier)?1:0)
    const choices=Object.keys(AFFIXES).filter(k=>k!==e.trait.type&&
      !(k==='thorns'&&e.tier==='boss'&&this.config.meta.archetypeKey==='combo'))
    const prior=keep?e.affixes.filter(k=>choices.includes(k)):[]
    e.affixes=[...prior,...shuffle(choices.filter(k=>!prior.includes(k)))].slice(0,count)
    if(!keep&&e.affixes.includes('thick_skin'))e.block+=12
  }
  relicLimit(){return this.state.floor>8?8:5}
  potionLimit(){return this.has('potion_belt')?3:2}
  addPotion(){
    const s=this.state
    if(s.potions.length>=this.potionLimit()){s.gold+=15;return '药水已满，折换 15 金'}
    const p=randomOne(Object.keys(POTIONS))
    s.potions.push(p)
    return POTIONS[p][0]
  }
  offerRelics(count,after,notice=''){
    const s=this.state
    const n=Math.min(count,this.relicLimit()-s.relics.length)
    if(n<count){s.gold+=(count-n)*40;notice+=' · 遗物已满，折换 '+(count-n)*40+' 金'}
    if(!n)return this.finishDraft(after,notice)
    s.phase='relic'
    const poison=this.config.meta.archetypeKey==='poison'||s.masterDeck.some(c=>c.effects.some(e=>e.type==='poison'))
    // Keep seeded maps and future draws stable regardless of deck eligibility.
    const pool=shuffle(this.config.relics.filter(r=>!this.has(r.effect)))
    s.draft={count:n,after,notice,choices:pool.filter(r=>poison||r.effect!=='poison_plus').slice(0,3)}
    this.render()
  }
  pickRelic(i){
    const s=this.state,d=s.draft
    if(s.phase!=='relic'||!d?.choices[i])return
    const relic=d.choices[i]
    s.relics.push(relic)
    s.draft=null
    const notice=[d.notice,'获得「'+relic.name+'」',relic.effect==='potion_belt'?this.addPotion():''].filter(Boolean).join(' · ')
    if(d.count>1)return this.offerRelics(d.count-1,d.after,notice)
    this.finishDraft(d.after,notice)
  }
  finishDraft(after,notice){
    const s=this.state
    if(after==='next')return this.nextFloor(notice)
    s.phase=after
    if(after==='reward')s.log+=' · '+notice
    else s.notice=notice
    this.render()
  }
  enterStage(idx,floor=this.state.floor){
    const s=this.state
    s.floor=floor
    const def=this.enemySpec(idx)
    this.panel=null
    this.animations=[]
    Object.assign(s,{echoUsed:false,stageIndex:idx,turn:1,phase:'player',drawPile:shuffle(s.masterDeck),hand:[],discardPile:[],notice:'',nextBlock:0,enemy:{
      ...def,hp:def.maxHp,block:0,poison:0,vulnerable:0,strength:0,intentIndex:0,transformed:false,charging:false,stun:false
    }})
    if(s.rule){
      if(!s.rule.carryOver)s.meter=Math.max(s.rule.min,Math.min(s.rule.max,s.rule.initial+s.meterOffset))
      s.meterOffset=0
      s.ruleMessage=''
      for(let i=0;i<s.queuedCurses;i++)s.discardPile.push(structuredClone(this.config.curseCard))
      s.queuedCurses=0
    }
    this.rollAffixes(s.enemy)
    Object.assign(s.hero,{block:0,poison:0,vulnerable:0})
    const guaranteed=['ace','skill']
    const r=s.rule
    if(r?.threshold.effect==='instant_defeat'){
      const distance=r.threshold.at==='max'?r.max-s.meter:s.meter-r.min
      if(distance<=(r.max-r.min)*(1-r.threshold.warningRatio)+1e-6)guaranteed.push('control')
    }
    for(const role of guaranteed){
      const i=s.drawPile.findIndex(c=>c.role===role)
      if(i>=0)s.hand.push(s.drawPile.splice(i,1)[0])
    }
    this.beginTurn()
    s.hand=shuffle(s.hand)
    s.log='第 '+s.floor+' 层 · '+def.name+' 出现了'
    this.render()
  }
  beginTurn(){
    const s=this.state
    s.phase='player'
    s.turns++
    s.played=0;s.perk=false;s.attacked=false;s.enrage=0
    const f=this.config.fieldRule.type
    s.hero.block=s.nextBlock+(this.has('retain_block')?Math.floor(s.hero.block/2):0)
    if(s.turn===1){
      if(this.has('start_block'))s.hero.block+=8
      if(this.has('gold_armor'))s.hero.block+=Math.floor(s.gold/50)*3
    }
    s.nextBlock=0
    s.hero.capacity=this.config.hero.energyPerTurn+Number(this.has('energy_relic'))
    s.hero.energy=s.hero.capacity+(s.turn%3===0&&f==='rush'?1:0)
    if(s.awakenNext){
      s.awakenNext=false
      s.hero.energy++
      s.hero.block+=10
      this.spawnFloat('hero','觉醒 · +1 能量 +10 盾','#ffda86')
    }
    if(f==='ward'&&s.turn%2===0){s.hero.block+=3;s.enemy.block+=3}
    if(f==='mist'&&s.turn%3===0)s.enemy.poison+=2
    if(s.enemy.awakening){
      s.enemy.awakening=false
      s.enemy.charging=true
    }
    this.drawCards(5-Number(this.has('energy_relic'))+(s.turn===1&&this.has('turn1_draw')?2:0)-s.hand.length)
  }
  boost(){
    return this.config.fieldRule.type==='tempo'?Math.floor((this.state.turn-1)/3):0
  }
  takeDamage(value,notify=true){
    const s=this.state
    s.hero.hp=Math.max(0,s.hero.hp-value)
    if(value>0&&this.has('hit_block'))s.nextBlock=5
    if(notify&&value>0)this.triggerRule('hero_damaged')
  }
  transform(){
    const s=this.state,e=s.enemy,p=e.phase2
    if(!p||e.transformed||e.hp<=0||e.hp>e.maxHp*p.triggerRatio)return false
    e.transformed=true
    s.discardPile.push(structuredClone(this.config.curseCard))
    e.block+=p.shield
    if(p.cleanseHalfPoison)e.poison=Math.floor(e.poison/2)
    e.intents=p.intents;e.intentIndex=0;e.awakening=true;e.charging=false
    s.log=p.quote
    this.spawnFloat('enemy','二阶段','#ffb36a')
    return true
  }
  lose(){
    this.busy=false
    this.state.phase='defeat'
    sfx.lose()
    this.render()
  }
  usePotion(index){
    const s=this.state,p=s.potions[index]
    if(this.busy||s.phase!=='player'||!p)return
    if(p==='heal')this.heal(15)
    if(p==='shield')s.hero.block+=16
    if(p==='energy')s.hero.energy+=2
    s.potions.splice(index,1)
    s.log=POTIONS[p].join(' · ')
    this.render()
  }
  drawCards(n) {
    const st = this.state
    for (let i = 0; i < n; i++) {
      if (st.hand.length >= 8) break
      if (st.drawPile.length === 0) {
        if (st.discardPile.length === 0) break
        st.drawPile = shuffle(st.discardPile)
        st.discardPile = []
      }
      st.hand.push(st.drawPile.pop())
    }
  }

  spawnFloat(side,text,color){
    this.animations.push({side,text,color})
  }

  pulseAnim(side,cls){
    this.animations.push({side,cls})
  }

  flushEffects(){
    const totals={hero:0,enemy:0}
    for(const {side,cls,text,color} of this.animations){
      const unit=this.root.querySelector('[data-side="'+side+'"]')
      if(cls){unit.classList.add(cls);continue}
      const item=document.createElement('b')
      item.className='float-num'
      item.style.color=/岁/.test(text)?'#ffdb78':color
      item.style.top=(34+totals[side]++*14)+'%'
      item.textContent=text
      unit.append(item)
      setTimeout(()=>item.remove(),850)
    }
    this.animations=[]
  }

  checkRage(){
    const e=this.state.enemy
    if(this.affix('volatile')&&!e.raging&&e.hp<e.maxHp*.35){
      e.strength+=3
      e.raging=true
      this.spawnFloat('enemy','狂血 +3','#ff9477')
    }
  }
  comboBonus(){
    return this.config.meta.archetypeKey==='combo'?Math.min(2,this.state.played):0
  }
  attackTag(){
    const bonus=this.strikeValue(0,this.comboBonus(),!this.state.attacked)
    return '<strong class="attack-bonus'+(bonus?' active':'')+'" title="下一段普通攻击，含连击、规则、首击与场地">⚔ 攻击 +'+bonus+'</strong>'
  }
  strikeValue(base,plus,first,resource){
    return base+plus+(first&&this.has('first_atk_plus')?3:0)+this.boost()+this.ruleBonus('attack_bonus',resource)
  }
  withVulnerability(value,vulnerable){
    return vulnerable>0?Math.round(value*(this.has('vuln_boost')?1.75:1.5)):value
  }
  poisonValue(base,first,resource){
    return base+this.ruleBonus('poison_bonus',resource)+(this.config.meta.archetypeKey==='poison'&&first?1:0)+(this.has('poison_plus')?1:0)
  }
  dealDamage(target, amount, targetSide, passive=false) {
    let dmg = amount
    if(targetSide==='enemy'&&!passive)dmg=this.withVulnerability(dmg,target.vulnerable)
    const absorbed = Math.min(target.block, dmg)
    target.block -= absorbed
    const hpLoss = dmg - absorbed
    if(targetSide==='hero'){
      const e=this.state.enemy
      this.takeDamage(hpLoss)
      if(hpLoss&&this.affix('vampiric'))e.hp=Math.min(e.maxHp,e.hp+Math.floor(hpLoss/2))
      const counter=(this.has('thorns_hero')?4:0)+(this.config.meta.archetypeKey==='shield'?Math.ceil(absorbed*.4):0)
      if(counter){
        const blocked=Math.min(e.block,counter)
        e.block-=blocked
        e.hp=Math.max(0,e.hp-counter+blocked)
        this.spawnFloat('enemy','反弹 −'+counter,'#59e5ff')
        this.checkRage()
      }
    }else{
      target.hp=Math.max(0,target.hp-hpLoss)
      if(!passive&&this.affix('thorns')){
        const h=this.state.hero,blocked=Math.min(h.block,2)
        h.block-=blocked
        this.takeDamage(2-blocked)
        this.spawnFloat('hero',blocked===2?'格挡荆棘':'荆棘 −'+(2-blocked),'#ff9087')
      }
      this.checkRage()
      if((target.charging||target.awakening)&&!target.block){
        target.stun=true
        target.charging=false
        target.awakening=false
        this.spawnFloat('enemy','破盾打断','#ffe792')
      }
      this.transform()
    }
    this.spawnFloat(targetSide, hpLoss > 0 ? `-${hpLoss}` : '格挡!', hpLoss > 0 ? '#fb7185' : '#7dd3fc')
    this.pulseAnim(targetSide, 'shake')
    sfx.hit()
    return hpLoss
  }

  playCard(handIndex) {
    const st = this.state
    if (this.busy || st.phase !== 'player') return
    const card = st.hand[handIndex]
    if (!card || card.cost > st.hero.energy) return

    st.hero.energy -= card.cost
    st.hand.splice(handIndex, 1)
    const school=this.config.meta.archetypeKey
    const plus=this.comboBonus()
    st.played++
    if(this.affix('enrage')&&st.played%3===0)st.enrage+=2
    if(this.has('every_4_combo')&&st.played%4===0){
      st.hero.block+=4
      this.drawCards(1)
      this.spawnFloat('hero','连招 +4 盾 · 抽 1','#7dd3fc')
    }
    if(card.isCurse){st.log='驱散了「'+card.name+'」';this.render();return}
    sfx.playCard()

    st.ruleMessage=''
    const msgs = []
    let spentMeter=false
    const echo=this.has('first_card_double')&&!card.once&&!st.echoUsed
    if(echo){st.echoUsed=true;msgs.push('回声 ×2')}
    for(const eff of echo?[...card.effects,...card.effects]:card.effects){
      if(st.hero.hp<=0||st.enemy.hp<=0)break
      if(eff.type==='meter'){
        const before=this.meterValue()
        this.adjustMeter(eff.value)
        const delta=this.meterValue()-before
        msgs.push(st.rule.name+' '+(delta>0?'+':'')+delta)
      }else if(eff.type==='meter_damage'||eff.type==='gold_damage'){
        const gold=eff.type==='gold_damage'
        const cost=gold?this.goldPrice(eff.goldCost):0
        const enough=st.gold>=cost
        const hit=gold?(enough?eff.value:6):this.meterDamage(eff)
        if(gold&&enough)st.gold-=cost
        const loss=this.dealDamage(st.enemy,hit,'enemy')
        msgs.push((gold?(enough?'花费 '+cost+' 金，':'金币不足，'):'')+'造成 '+loss+' 伤害')
        if(eff.consume)spentMeter=true
      } else if (eff.type === 'damage') {
        const times = eff.times || 1
        let total = 0
        for (let t = 0; t < times; t++) {
          if (st.enemy.hp <= 0||st.hero.hp<=0) break
          const hit=this.strikeValue(eff.value,plus,!st.attacked)
          st.attacked=true
          total += this.dealDamage(st.enemy, hit, 'enemy')
        }
        this.pulseAnim('hero', 'lunge-right')
        msgs.push(`造成 ${total} 伤害`)
      } else if (eff.type === 'block') {
        const shield=eff.value+this.ruleBonus('block_bonus')
        st.hero.block+=shield
        this.spawnFloat('hero','+'+shield+' 盾','#7dd3fc')
        sfx.shield()
        msgs.push('获得 '+shield+' 护盾')
      } else if (eff.type === 'poison') {
        const toxic=this.poisonValue(eff.value,!st.perk)
        if(school==='poison')st.perk=true
        st.enemy.poison += toxic
        this.spawnFloat('enemy', `+${toxic} 毒`, '#86efac')
        sfx.poison()
        msgs.push(`施加 ${toxic} 中毒`)
      } else if (eff.type === 'vulnerable') {
        st.enemy.vulnerable += eff.value
        this.spawnFloat('enemy', `易伤 +${eff.value}`, '#fda4af')
        msgs.push(`易伤 ${eff.value} 回合`)
      } else if (eff.type === 'draw') {
        if(school==='cycle'&&!st.perk){st.perk=true;st.hero.energy++;msgs.push('回旋 +1 能量')}
        this.drawCards(eff.value)
        msgs.push(`抽 ${eff.value} 牌`)
      } else if (eff.type === 'energy') {
        st.hero.energy += eff.value
        this.spawnFloat('hero', `+${eff.value} 费`, '#fde047')
        msgs.push(`+${eff.value} 能量`)
      } else if (eff.type === 'heal') {
        const healed = Math.min(st.hero.maxHp - st.hero.hp, eff.value)
        st.hero.hp += healed
        this.spawnFloat('hero', `+${healed} 血`, '#4ade80')
        sfx.heal()
        msgs.push(`回复 ${healed} 生命`)
      } else if (eff.type === 'self_damage') {
        const lost=Math.min(st.hero.hp-1,eff.value)
        st.hero.hp-=lost
        if(lost>0)this.triggerRule('hero_damaged')
        this.spawnFloat('hero', `-${lost}`, '#fb923c')
        msgs.push(`自损 ${lost}`)
      }
    }

    if(card.cost===0&&this.has('zero_cost_dmg')&&st.hero.hp>0&&st.enemy.hp>0){
      this.dealDamage(st.enemy,4,'enemy',true)
      msgs.push('火花 4 伤害')
    }
    // Resolve a rescue card before the play cost. Echo is still a single play.
    this.triggerRule('card_played',spentMeter)
    if(st.ruleMessage)msgs.push(st.ruleMessage)
    // A card cannot draw itself while resolving its effects.
    if(!card.once)st.discardPile.push(card)
    st.log = `打出「${card.name}」：${msgs.join('，')}`
    if(st.hero.hp<=0)return this.lose()
    if (st.enemy.hp <= 0) {
      this.handleEnemyDefeated()
      return
    }
    this.render()
  }

  handleEnemyDefeated(){
    const s=this.state
    this.busy=false
    this.panel=null
    this.triggerRule('enemy_defeated')
    if(s.hero.hp<=0)return this.lose()
    s.wins++
    s.hand=[];s.drawPile=[];s.discardPile=[]
    const healed=this.heal((s.mode==='easy'?Math.round(s.hero.maxHp*.15):0)+(this.has('win_heal')?8:0))
    sfx.win()
    const gold=[55,80,105,120][s.stageIndex]*(s.ambush?2:1)+(this.affix('greedy')?40:0)
    s.ambush=false
    s.gold+=gold
    if(s.floor===8){
      s.phase='victory'
      const score=s.hero.hp/s.hero.maxHp*45+Math.max(0,40-s.turns)+s.wins*4+(s.mode==='hell'?10:0)
      s.grade=score>=70?'S':score>=48?'A':'B'
    }else{
      s.refreshed=false
      s.phase='reward'
      s.log='+'+gold+' 金'+(healed?' · 生命 +'+healed:'')
      this.rollRewards()
      if(s.stageIndex>=2)return this.offerRelics(1,'reward','')
    }
    this.render()
  }
  rollRewards(){
    const s=this.state,seen=new Set(s.rewardChoices.map(c=>c.id))
    const pool=shuffle(this.config.cards.filter(c=>c.rarity==='reward'))
    pool.sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id)))
    if(s.stageIndex>0){
      const rare=pool.findIndex(c=>c.artSlot&&!seen.has(c.id))
      pool.unshift(upgrade(pool.splice(Math.max(0,rare),1)[0]))
    }
    s.rewardChoices=pool.slice(0,3)
  }
  refreshRewards(){
    const s=this.state
    if(s.phase!=='reward'||s.refreshed||s.gold<15)return
    s.gold-=15
    s.refreshed=true
    this.rollRewards()
    this.render()
  }
  pickReward(i){
    const s=this.state
    if(s.phase!=='reward')return
    const card=s.rewardChoices[i]
    if(i===-1)s.gold+=15
    else if(card)s.masterDeck.push(structuredClone(card))
    else return
    s.rewardChoices=[]
    this.nextFloor(card?'获得「'+card.name+'」':'跳过选卡 · +15 金')
  }
  continueEndless(){
    if(this.state.phase==='victory')this.nextFloor('保留本局装备与牌库 · 遗物上限提升至 8 件')
  }
  nextFloor(notice=''){
    const s=this.state
    s.floor++
    if(s.floor>s.map.length)s.map.push(...endlessMap())
    s.phase='map';s.notice=notice
    this.panel=null
    this.render()
  }
  chooseNode(key){
    const s=this.state
    if(s.phase!=='map'||!s.map[s.floor-1].includes(key))return
    s.path.push(key)
    s.notice=''
    const fight=FIGHTS.indexOf(key)
    if(fight>=0)return this.enterStage(fight)
    s.phase=key
    if(key==='mystery'){
      const p=Math.random()
      s.reveal=p<.45?'event':p<.65?'chest':p<.85?'ambush':'market'
    }
    if(key==='shop')this.openShop(false)
    this.render()
  }
  explore(){
    const s=this.state
    if(s.phase!=='mystery')return
    if(s.reveal==='ambush'){
      s.ambush=true
      return this.enterStage(1)
    }
    if(s.reveal==='chest'){
      if(Math.random()<.5)return this.offerRelics(1,'next','隐藏宝箱')
      s.gold+=50
      return this.nextFloor('隐藏宝箱 · +50 金 · '+this.addPotion())
    }
    if(s.reveal==='market')this.openShop(true)
    if(s.reveal==='event'){
      s.phase='event'
      s.event=randomOne(this.config.events)
    }
    this.render()
  }
  eventAllowed(c){
    const s=this.state
    const basics=s.masterDeck.filter(card=>card.role==='basic'&&!card.upgraded)
    if(c.action?.startsWith('altar_')){
      const r=s.rule
      if(!r)return false
      if(c.action==='altar_upgrade'&&!s.masterDeck.some(card=>!card.upgraded&&!card.isCurse))return false
      if(c.action==='altar_relic'&&s.relics.length>=this.relicLimit())return false
      if(r.scaling.mode==='gold')return c.action==='altar_gold'?s.hero.hp>8:s.gold>=30
      const value=(r.carryOver?s.meter:r.initial)+this.altarCost()
      return !['instant_defeat','overheat_reset','spawn_curse'].includes(r.threshold.effect)||(value>r.min&&value<r.max)
    }
    switch(c.action){
      case 'mutate':return basics.length>=2
      case 'refine':return s.hero.hp>12&&basics.length>0
      case 'coin':return s.hero.hp>8
      case 'brew':return s.gold>=20&&s.potions.length+2<=this.potionLimit()
      case 'trade':return s.relics.length+2<=this.relicLimit()
      case 'forget':return s.masterDeck.some(card=>card.isCurse)
      case 'distill':return s.potions.length<this.potionLimit()
    }
    return s.hero.hp+(c.hpDelta||0)>0&&s.gold+(c.goldDelta||0)>=0&&(!c.potion||s.potions.length<this.potionLimit())
  }
  resolveEvent(i){
    const s=this.state
    if(s.phase!=='event')return
    if(i===-1)return this.nextFloor('你选择谨慎离开')
    const c=s.event.choices[i]
    if(!c||!this.eventAllowed(c))return
    const basics=s.masterDeck.map((card,k)=>card.role==='basic'&&!card.upgraded?k:-1).filter(k=>k>=0)
    if(c.action?.startsWith('altar_')){
      const r=s.rule,price=this.altarCost()
      if(r.scaling.mode==='gold'&&c.action==='altar_gold')s.hero.hp-=8
      else if(!r.carryOver){
        s.meter=r.initial
        this.adjustMeter(price)
        s.meterOffset=s.meter-r.initial
      }else this.adjustMeter(price)
      if(c.action==='altar_relic')return this.offerRelics(1,'next','规则祭坛')
      if(c.action==='altar_gold'){
        const n=r.scaling.mode==='gold'?45:50
        s.gold+=n
        return this.nextFloor('祭坛馈赠 · +'+n+' 金')
      }
      const k=randomOne(s.masterDeck.map((card,i)=>!card.upgraded&&!card.isCurse?i:-1).filter(i=>i>=0))
      s.masterDeck[k]=upgrade(s.masterDeck[k])
      return this.nextFloor('强化了「'+s.masterDeck[k].name+'」')
    }
    switch(c.action){
      case 'mutate':{
        const pool=shuffle(this.config.cards.filter(card=>card.rarity==='reward'))
        const names=shuffle(basics).slice(0,2).map((k,j)=>{
          s.masterDeck[k]=structuredClone(pool[j])
          return pool[j].name
        })
        return this.nextFloor('变异成功 · '+names.join('、'))
      }
      case 'coin':
        if(Math.random()<.5){s.gold*=2;return this.nextFloor('正面 · 金币翻倍 · '+this.addPotion())}
        s.hero.hp-=8
        return this.offerRelics(1,'next','反面 · 生命 −8')
      case 'refine':
        s.hero.hp-=12
        for(const k of basics)s.masterDeck[k]=upgrade(s.masterDeck[k])
        return this.nextFloor('生命 −12 · 强化 '+basics.length+' 张基础牌')
      case 'trade':
        s.masterDeck.push(structuredClone(this.config.curseCard))
        return this.offerRelics(2,'next','加入「'+this.config.curseCard.name+'」')
      case 'copy':this.panel='copy';return this.render()
      case 'brew':s.gold-=20;return this.nextFloor('−20 金 · '+this.addPotion()+'、'+this.addPotion())
      case 'rest':return this.nextFloor('生命 +'+this.heal(Math.round(s.hero.maxHp*.25)))
      case 'salvage':s.gold+=35;return this.nextFloor('+35 金')
      case 'distill':return this.nextFloor('获得'+this.addPotion())
      case 'forget':s.masterDeck.splice(s.masterDeck.findIndex(card=>card.isCurse),1);return this.nextFloor('移除一张干扰牌')
    }
    const change=this.heal(c.hpDelta)
    s.gold+=c.goldDelta
    const got=[]
    if(change)got.push('生命 '+(change>0?'+':'')+change)
    if(c.goldDelta)got.push((c.goldDelta>0?'+':'')+c.goldDelta+' 金')
    if(c.upgradeCard){
      const indices=shuffle(s.masterDeck.map((_,i)=>i).filter(k=>!s.masterDeck[k].upgraded&&!s.masterDeck[k].isCurse))
      for(const k of indices.slice(0,c.upgrades)){
        s.masterDeck[k]=upgrade(s.masterDeck[k])
        got.push(s.masterDeck[k].name)
      }
    }
    if(c.potion){s.potions.push(c.potion);got.push(POTIONS[c.potion][0])}
    if(c.gainRelic)return this.offerRelics(1,'next',got.join(' · '))
    this.nextFloor(got.join(' · '))
  }
  camp(choice){
    const s=this.state
    if(s.phase!=='camp')return
    if(choice==='heal')return this.nextFloor('休息片刻，生命 +'+this.heal(Math.round(s.hero.maxHp*.35)))
    if(['upgrade','remove'].includes(choice)){this.panel=choice;this.render()}
  }
  canEdit(c){
    if(this.panel==='copy')return !c.isCurse
    if(this.panel==='upgrade')return !c.upgraded&&!c.isCurse
    if(this.state.phase==='camp')return c.role==='basic'||c.isCurse
    return c.role!=='ace'&&c.role!=='control'&&(c.role!=='skill'||this.state.masterDeck.filter(k=>k.role==='skill').length>1)
  }
  editCard(i){
    const s=this.state,c=s.masterDeck[i]
    if(!c||!['upgrade','remove','copy'].includes(this.panel)||!this.canEdit(c))return
    if(s.phase==='event'&&this.panel==='copy'){
      s.masterDeck.push(structuredClone(c))
      return this.nextFloor('复制了「'+c.name+'」')
    }
    const remove=this.panel==='remove'
    if(s.phase==='shop'){
      const price=this.price('remove')
      if(!remove||s.stock.removed||s.gold<price)return
      s.gold-=price;s.stock.removed=true
    }else if(s.phase!=='camp')return
    if(remove)s.masterDeck.splice(i,1)
    else s.masterDeck[i]=upgrade(c)
    this.panel=null
    const note=remove?'移除了「'+c.name+'」':'强化为「'+s.masterDeck[i].name+'」'
    if(s.phase==='camp')return this.nextFloor(note)
    s.notice=note
    this.render()
  }
  openShop(discount){
    this.state.phase='shop'
    this.state.stock={card:randomOne(this.config.cards.filter(c=>c.rarity==='reward')),relic:true,removed:false,discount}
  }
  price(item){
    const base={card:45,relic:70,remove:35,heal:25,shield:25,energy:25}[item]
    return Math.round(base*(this.state.stock.discount ? .6 : 1)*(this.state.rule?.scaling.mode==='gold' ? .8 : 1))
  }
  shop(item){
    const s=this.state
    if(s.phase!=='shop')return
    if(item==='leave')return this.nextFloor('整备完毕')
    const price=this.price(item)
    if(!price||s.gold<price)return
    if(item==='remove'){
      if(s.stock.removed)return
      this.panel='remove'
      return this.render()
    }
    if(item==='card'){
      if(!s.stock.card)return
      s.masterDeck.push(s.stock.card)
      s.notice='获得「'+s.stock.card.name+'」'
      s.stock.card=null
    }else if(item==='relic'){
      if(!s.stock.relic||s.relics.length>=this.relicLimit())return
      s.stock.relic=false
      s.gold-=price
      return this.offerRelics(1,'shop','')
    }else{
      if(s.potions.length>=this.potionLimit())return
      s.potions.push(item)
      s.notice='装入'+POTIONS[item][0]
    }
    s.gold-=price
    this.render()
  }

  currentIntent(){
    const e=this.state.enemy
    if(e.stun)return {type:'stun',label:'眩晕'}
    if(e.awakening)return {type:'awakening',label:'变身蓄力'}
    return e.intents[e.intentIndex]
  }
  attackValue(m,preview=false){
    const s=this.state,e=s.enemy
    const shield=preview?s.hero.block:0
    const swift=s.turn===1&&this.affix('swift')?3:0
    const dmg=Math.round((m.value+e.strength+s.enrage+this.boost()+swift)*(s.hero.vulnerable?1.5:1))
    return Math.max(0,dmg-shield)
  }
  async endTurn(){
    const s=this.state
    if(this.busy||s.phase!=='player')return
    this.busy=true
    s.phase='enemy'
    const h=s.hero,e=s.enemy
    this.triggerRule('turn_end')
    if(h.hp<=0)return this.lose()
    const loss=s.hand.reduce((d,c)=>d+(c.isCurse?c.endTurnDamage:0),0)
    if(loss){this.takeDamage(loss);this.spawnFloat('hero','干扰 −'+loss,'#ef83b2')}
    s.discardPile.push(...s.hand);s.hand=[]
    if(h.hp<=0)return this.lose()
    this.render()
    await this.delay(270)
    if(s!==this.state)return
    if(e.poison>0){
      const n=e.poison--
      e.hp=Math.max(0,e.hp-n)
      this.checkRage()
      this.spawnFloat('enemy','−'+n+' 毒','#86efac')
      sfx.poison()
      if(!e.hp)return this.handleEnemyDefeated()
      this.transform()
      this.render()
      await this.delay(220)
      if(s!==this.state)return
    }
    const m=this.currentIntent()
    const waiting=m.type==='awakening'
    if(!waiting)e.block=0
    e.stun=false
    s.log=e.name+' · '+m.label
    if(m.type==='defend')e.block+=m.value
    if(m.type==='attack_defend')e.block+=m.block
    if(m.type.startsWith('attack')||m.type==='charge'){
      this.pulseAnim('enemy','lunge-left')
      this.dealDamage(h,this.attackValue(m),'hero')
    }
    if(m.type==='buff')e.strength=Math.min(8,e.strength+m.value)
    if(m.type==='debuff'){
      if(m.status==='poison')h.poison+=m.value
      else h.vulnerable+=m.value+1
    }
    if(m.type==='add_curse'||(this.affix('curser')&&s.turn%2===0&&m.type!=='stun')){
      s.discardPile.push(structuredClone(this.config.curseCard))
      s.log+=' · 塞入「'+this.config.curseCard.name+'」'
    }
    if(this.affix('plated'))e.block+=4
    if(h.poison){
      this.takeDamage(h.poison)
      this.spawnFloat('hero','−'+h.poison+' 毒','#86efac')
      h.poison--
    }
    if(h.hp<=0)return this.lose()
    if(e.hp<=0)return this.handleEnemyDefeated()
    if(!waiting){
      e.intentIndex=(e.intentIndex+1)%e.intents.length
      e.charging=e.intents[e.intentIndex].type==='charge'
      if(e.charging)e.block+=e.phase2.shield
    }
    this.transform()
    h.vulnerable=Math.max(0,h.vulnerable-1)
    e.vulnerable=Math.max(0,e.vulnerable-1)
    s.turn++
    this.busy=false
    this.beginTurn()
    this.render()
  }

  formatIntent(m){
    if(m.type==='stun')return {cls:'defend',text:'已打断 · 眩晕 1 回合'}
    if(m.type==='awakening')return {cls:'debuff',text:'蓄力 · 破盾可打断'}
    if(m.type==='charge')return {cls:'',text:'破盾打断 · ⚔ '+this.attackValue(m)}
    if(m.type.startsWith('attack'))return {cls:'',text:'⚔ '+m.label+' '+this.attackValue(m)+(m.block?' · 🛡 '+m.block:'')}
    if(m.type==='add_curse')return {cls:'debuff',text:m.label+' · 干扰 +1'}
    if(m.type==='defend')return {cls:'defend',text:m.label+' · 🛡 +'+m.value}
    if(m.type==='buff')return {cls:'debuff',text:m.label+' · 攻击 +'+m.value}
    return {cls:'debuff',text:m.label+' · '+(m.status==='poison'?'中毒':'易伤')+m.value}
  }

  illustration(slot, stage = 3) {
    const {themeKey,styleKey}=this.config.meta
    if(slot==='bg')return worldPic(themeKey)
    if(slot==='hero'){
      if(this.preset)return portrait(themeKey==='campus',0)
      const i=Math.max(0,['dark_ink','anime','pixel','ink_wash'].indexOf(styleKey))
      return '<div class="power splash" data-tile="powers-'+(i+4)+'" style="--x:'+(i/3*100)+'%;--y:50%"></div>'
    }
    if(slot==='boss'){
      if(stage===3){
        if(!this.preset&&themeKey==='cyberpunk')return portrait(true,1,true)
        if(!this.preset&&themeKey==='fantasy')return portrait(true,3,true)
        return portrait(themeKey==='campus',3)
      }
      if(!this.preset&&stage===1&&themeKey==='cyberpunk')return portrait(true,2)
      if(!this.preset&&stage===1&&themeKey==='fantasy')return portrait(false,1)
      if(this.preset&&stage<2)return portrait(themeKey==='campus',stage+1)
      if(stage===2){
        if(themeKey==='campus')return portrait(false,3,true)
        if(themeKey==='xianxia')return portrait(false,0,true)
        return portrait(false,themeKey==='fantasy'?2:1)
      }
      return portrait(['cyberpunk','fantasy'].includes(themeKey), (['fantasy','campus'].includes(themeKey)?2:0)+stage,true)
    }
    const card=this.config.cards.find(c=>c.artSlot===slot)
    return card?skillPic(card,this.config):''
  }

  cardBrief(card,inHand,markup){
    const s=this.state,r=s.rule
    const display=(n,base)=>markup&&n>base?'<em class="val-up">'+n+'</em>':String(n)
    const chunk=text=>markup?'<span class="stat-text">'+text+'</span>':text
    const safe=txt=>markup?escapeText(txt):txt
    if(card.isCurse)return safe(card.description)
    const plus=this.comboBonus()
    let first=!s.attacked,firstPoison=!s.perk,vulnerable=s.enemy?.vulnerable||0
    let resource=this.meterValue(),gold=s.gold
    const rule=safe(r?.name||'计量')
    const parts=card.effects.map(e=>{
      const {type,value:v,times=1,ratio,consume,goldCost}=e
      if(type==='damage'){
        const hit=initial=>display(inHand?this.withVulnerability(this.strikeValue(v,plus,initial,resource),vulnerable):v,v)
        const start=hit(first),rest=hit(false)
        first=false
        const multi=times>1&&start===rest?' × '+times:''
        const extra=times>1&&start!==rest?' + '+chunk(rest+(times>2?' × '+(times-1):'')):''
        return chunk('伤害 '+start+multi)+extra
      }
      if(type==='block')return chunk('护盾 +'+display(v+(inHand?this.ruleBonus('block_bonus',resource):0),v))
      if(type==='poison'){
        const value=inHand?this.poisonValue(v,firstPoison,resource):v
        firstPoison=false
        return chunk('中毒 '+display(value,v)+' 层')
      }
      if(type==='vulnerable')vulnerable+=v
      if(type==='meter_damage'){
        const prefix=(r?.scaling.mode==='below'?'已损':'')+rule
        const pct=' × '+Math.round(ratio*100)+'%'
        const label=prefix.length<=3?chunk(prefix+pct):prefix+chunk(pct)
        const amount=inHand&&r?chunk('（当前 '+this.withVulnerability(this.meterDamage(e,resource),vulnerable)+' 伤）'):' 伤害'
        return label+amount+(consume?' · 重置':'')
      }
      if(type==='gold_damage'){
        const price=this.goldPrice(goldCost)
        const enough=gold>=price
        if(enough)gold-=price
        if(r?.scaling.mode==='gold')resource=gold
        return inHand?(enough?'花 '+price+' 金':'金不足')+' · '+chunk('伤害 '+this.withVulnerability(enough?v:6,vulnerable)):price+' 金打 '+v+'，不足打 6'
      }
      if(type==='meter'){
        // Later effects of this card see its adjustment, before the end-of-play trigger.
        if(inHand&&r){
          if(r.scaling.mode==='gold')gold=resource=Math.max(0,gold+v)
          else{
            const t=r.threshold
            resource=Math.max(r.min,Math.min(r.max,resource+v))
            if(resource===r[t.at]){
              if(t.effect==='spawn_curse')resource+=(t.at==='min'?1:-1)*Math.round((r.max-r.min)*.3)
              if(['overheat_reset','burst_awaken'].includes(t.effect))resource=r.initial
            }
          }
        }
        return rule+' '+(v>0?'+':'')+v
      }
      return chunk(({vulnerable:'易伤 '+v+' 回合',energy:'能量 +'+v,draw:'抽 '+v+' 张',heal:'回血 '+v,self_damage:'自损 '+v})[type]||'')
    })
    if(card.once)parts.push('限一次')
    return parts.join(' · ')
  }
  renderCardHtml(card, idx, disabled=false, {inHand=false}={}) {
    const dynamic=inHand&&this.state.phase==='player'
    const full=this.cardBrief(card,dynamic,false)
    const fresh=inHand&&this.freshCardIds.has(card.id)
    const effects=card.effects.map(e=>e.type)
    const kind=card.isCurse?'curse':card.artSlot||card.role==='ace'||effects.some(e=>e.startsWith('meter')||e==='gold_damage')?'ace':
      ['damage','poison'].includes(effects[0])?'attack':effects[0]==='block'?'guard':'skill'
    const label={attack:'攻击',guard:'护盾',skill:'技巧',ace:'王牌',curse:'干扰'}[kind]
    const url=card.artSlot&&this.artUrls[card.artSlot]
    const art=url?'<img src="'+escapeText(url)+'" alt="">':
      kind==='ace'?skillPic(card,this.config):
      skillPic(card,this.config)+cardBadge(card)
    const short=card.isCurse?'本回合受干扰':full
      .replace(/[^·]*（当前 (\d+) 伤）/g,'伤 $1').replace(/伤害 /g,'伤 ')
      .replace(/ 回合| 层| 张/g,'').replace(/ \+ /g,'+').replace(/ × /g,'×')
      .replace(/ · 限一次/,'').replace(/，不足打 6/,'')
      .replace(/护盾/g,'盾').replace(/能量/g,'能').replace(/回血/g,'疗').replace(/中毒/g,'毒')
      .split(' · ').slice(0,2).join(' · ')
    const bonuses=dynamic?[...this.cardBrief(card,true,true).matchAll(/val-up">(\d+)</g)].map(m=>m[1]):[]
    const preview=escapeText(short).replace(/\d+/g,n=>bonuses.includes(n)?'<b class="val-up">'+n+'</b>':'<b>'+n+'</b>')
    const info=escapeText(card.name+' · '+full)
    return `<button type="button" title="${info}" aria-label="${info}" class="game-card${fresh?' just-added':''} ${kind}${card.upgraded?' upgraded':''}" data-card-idx="${idx}" ${disabled?'disabled':''}>
      <span class="card-cost">${card.cost}</span><span class="card-kind">${label}${card.once||card.exhaust?'<small class="exhaust">消耗</small>':''}</span>
      <span class="card-art" data-slot="${card.artSlot||'none'}">${art}</span>
      <span class="card-face"><strong class="card-title">${escapeText(Array.from(card.name).slice(0,6).join(''))}</strong>
      <span class="card-desc">${preview}</span></span>
    </button>`
  }

  launchCard(button){
    const rect=button.getBoundingClientRect(),ghost=button.cloneNode(true)
    ghost.removeAttribute('data-card-idx')
    ghost.classList.add('played')
    ghost.inert=true
    Object.assign(ghost.style,{top:rect.y+'px',left:rect.x+'px',width:rect.width+'px',height:rect.height+'px'})
    document.body.append(ghost)
    ghost.animate([{transform:'scale(1)'},{transform:'translateY(-125px) scale(.8)',opacity:0}],{duration:270,easing:'ease-out'}).onfinish=()=>ghost.remove()
  }

  usedTiles(){
    const keys=new Set()
    const add=html=>{
      const id=html.match(/data-tile="([^"]+)"/)?.[1]
      if(id)keys.add(id)
    }
    if(!this.artUrls.bg)add(this.illustration('bg'))
    if(!this.artUrls.hero)add(this.illustration('hero'))
    for(let i=0;i<4;i++)if(i<3||!this.artUrls.boss)add(this.illustration('boss',i))
    for(const c of [...this.config.cards,this.config.curseCard])if(!this.artUrls[c.artSlot])add(skillPic(c,this.config))
    return keys
  }
  command(key,value,label,cls='',disabled=false,desc=''){
    return '<button type="button" class="'+cls+'" data-cmd="'+key+'" data-val="'+value+'" '+(disabled?'disabled':'')+'>'+label+(desc?'<small>'+desc+'</small>':'')+'</button>'
  }
  relicIcon(r){
    return ['✦','✧','✹','✤','☘','✚','⬡','ϟ','✣','✵','◉','✴','◬','♢','✥','✶'][this.config.relics.findIndex(k=>k.effect===r.effect)]||'✦'
  }
  runbar(){
    const s=this.state,f=this.config.fieldRule,c=this.command
    const relics=s.relics.map((r,i)=>'<button class="trinket" aria-label="'+escapeText(r.name)+'" title="'+escapeText(r.name+' · '+r.desc)+'" data-cmd="relics" data-val="'+i+'">'+this.relicIcon(r)+'</button>').join('')
    const potions=s.potions.map((p,i)=>c('drink',i,'⚗ '+{heal:'+15 血',shield:'+16 盾',energy:'+2 费'}[p],'flask',s.phase!=='player')).join('')
    return '<div class="runbar">'+c('map','',(s.floor>8?'无尽 · ':'')+'第 '+s.floor+' 层 ⌄','maplink')+'<span class="runmode">'+MODES[s.mode]+'</span><span class="coin">◈ '+s.gold+' 金</span>'+c('pile','masterDeck','牌库 '+s.masterDeck.length,'pile-link')+c('relics','','✦ '+f.name,'rule-link')+'<div class="trinkets">'+relics+'</div>'+potions+'</div>'
  }
  mapHtml(interactive){
    const s=this.state,c=this.command
    const symbols={fight:'⚔',mystery:'?',strong:'♞',camp:'♨',elite:'♜',shop:'⚖',boss:'♛'}
    const start=s.floor>8?s.map.length-3:0
    const map=s.map.slice(start)
    const x=i=>1000*(i+.5)/map.length
    const y=(i,j)=>114+(j-(map[i].length-1)/2)*76
    let links='',trail=''
    const columns=map.map((keys,i)=>{
      const index=start+i,current=index===s.floor-1
      return '<div class="road-column'+(current?' here':'')+'"><small>第 '+(index+1)+' 层</small>'+keys.map((k,j)=>{
        const chosen=s.path[index]===k
        const done=chosen&&(!current||['victory','reward','relic'].includes(s.phase))
        if(i)map[i-1].forEach((prev,n)=>{
          const path='M'+x(i-1)+' '+y(i-1,n)+'L'+x(i)+' '+y(i,j)
          if(s.path[index-1]===prev&&(chosen||current&&s.phase==='map'))trail+=path
          else links+=path
        })
        return c('node',k,'<b>'+(done?'✓':symbols[k])+'</b><span>'+NODES[k]+'</span>','road-node '+(done?'done':current&&(chosen||s.phase==='map')?'lit':''),!current||!interactive||s.phase!=='map')
      }).join('')+'</div>'
    }).join('')
    return '<div class="road-scroll"><div class="road '+(start?'endless':'')+'"><svg viewBox="0 0 1000 228" preserveAspectRatio="none" aria-hidden="true" fill="none"><path d="'+links+'" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/><path d="'+trail+'" stroke="#e9bf74" stroke-width="2.5"/></svg>'+columns+'</div></div>'
  }
  nodeView(){
    const s=this.state,c=this.command
    const item=(k,v,title,desc,off=false)=>c(k,v,title,'journey-choice',off,desc)
    const status='<div class="node-vitals">生命 '+s.hero.hp+' / '+s.hero.maxHp+'　·　'+s.gold+' 金　·　药水 '+s.potions.length+' / '+this.potionLimit()+'</div>'
    let title='',desc='',content='',foot=''
    if(s.phase==='map'){
      title=s.floor>8?'无尽 · 第 '+s.floor+' 层':s.floor===8?'决战在即':s.floor===7?'最后的补给':'第 '+s.floor+' 层 · 选择路线'
      desc=s.notice
      const info={
        fight:['遭遇战','击败守卫，赢取卡牌与 55 金'],
        mystery:['踏入迷雾','奇遇、宝箱、伏击或六折黑市'],
        strong:['挑战强敌','赢取强化卡与 80 金'],
        camp:['篝火休整','恢复生命、强化卡牌或精简牌库'],
        elite:['迎战精英','遗物三选一、强化卡与 105 金'],
        shop:['进入神秘小店','购买药水、卡牌、遗物或精简牌库'],
        boss:['挑战「'+this.config.stages[3].name+'」','变身后留意蓄力，破盾可以打断重击']
      }
      content=this.mapHtml(true)+'<div class="node-options">'+s.map[s.floor-1].map(k=>item('node',k,...info[k])).join('')+'</div>'
      if(s.floor>8)foot='<small>本层敌人生命 +'+12*(s.floor-8)+'%　·　攻击 +'+8*(s.floor-8)+'%　·　双词条</small>'
    }
    if(s.phase==='mystery'){
      const reveal={
        event:['不期而遇','迷雾中传来熟悉的声音。','走近看看'],
        chest:['隐藏宝箱','锁扣已经松动。里面可能是遗物，也可能是 50 金与一瓶药水。','打开宝箱'],
        ambush:['意外伏击','强敌挡住了去路。胜利可获得双倍金币与强化卡。','迎战强敌'],
        market:['流浪黑市','商人揭开斗篷，所有商品和服务只收六成。','进入黑市']
      }[s.reveal]
      title='迷雾散去 · '+reveal[0];desc=reveal[1]
      content=c('explore','',reveal[2]+' →','btn primary')
    }
    if(s.phase==='relic'){
      title='遗物三选一'
      desc=s.draft.notice||'挑选一件遗物，本局持续生效。'
      content='<div class="node-options">'+s.draft.choices.map((r,i)=>
        item('relic',i,'<b class="seal">'+this.relicIcon(r)+'</b>'+r.name,r.desc)).join('')+'</div>'
      foot='<small>持有 '+s.relics.length+' / '+this.relicLimit()+' 件　·　还可挑选 '+s.draft.count+' 次</small>'
    }
    if(s.phase==='event'){
      title=s.event.title;desc=s.event.desc
      content='<div class="node-options">'+s.event.choices.map((ch,i)=>{
        const signed=n=>n>0?'+'+n:n
        const impact=[ch.hpDelta&&'生命 '+signed(ch.hpDelta),ch.goldDelta&&signed(ch.goldDelta)+' 金',ch.upgradeCard&&'随机强化 '+ch.upgrades+' 张',ch.gainRelic&&'获得一件遗物',ch.potion&&POTIONS[ch.potion][0]].filter(Boolean)
        return item('event',i,ch.label,ch.info||impact.join(' · '),!this.eventAllowed(ch))
      }).join('')+'</div>'
      foot=c('event',-1,'谨慎离开','btn ghost sm')
    }
    if(s.phase==='camp'){
      title='篝火旁的片刻宁静';desc='选择一种休整方式，再向前出发。'
      content='<div class="node-options">'+item('camp','heal','休息片刻','最多回复 '+Math.round(s.hero.maxHp*.35)+' 生命',s.hero.hp===s.hero.maxHp)+item('camp','upgrade','强化一张牌','提升核心效果或降低费用')+item('camp','remove','精简牌库','移除基础牌或干扰牌')+'</div>'
    }
    if(s.phase==='shop'){
      const {card,relic,removed,discount}=s.stock
      title=(discount?'流浪黑市 · 全场六折':'神秘小店')+(s.rule?.scaling.mode==='gold'?' · 黄金八折':'')
      desc=s.notice||'挑选本层的补给。'
      const buy=(key,name,info,off)=>item('shop',key,name+' · '+this.price(key)+' 金',info,off||s.gold<this.price(key))
      content='<div class="node-options market">'+buy('card',card?.name||'卡牌已售出',card?card.cost+' 费 · '+card.description:'',!card)+
        buy('relic',relic?'遗物三选一':'遗物已售出','随机展示三件未拥有的遗物',!relic||s.relics.length>=this.relicLimit())+
        buy('remove',removed?'已精简':'移除一张','从牌库中永久删一张牌',removed)+
        Object.entries(POTIONS).map(([k,p])=>buy(k,p[0],p[1],s.potions.length>=this.potionLimit())).join('')+'</div>'
      foot=c('shop','leave','离开商店 →','btn primary')
    }
    return '<section class="journey '+s.phase+'">'+status+(s.rule?this.ruleBar():'')+'<h2>'+title+'</h2><p>'+desc+'</p>'+content+foot+'</section>'
  }
  panelView(){
    const p=this.panel,s=this.state,c=this.command
    if(!p)return ''
    let title='',content=''
    const piles={masterDeck:'完整牌库',drawPile:'抽牌堆',discardPile:'弃牌堆'}
    if(p==='map'){
      title='冒险路线';content=this.mapHtml(false)
    }else if(p==='restart'){
      title='选择难度并重开'
      content='<p>重新开始会清空本局进度，保留作品与插画。</p><div class="node-options">'+Object.keys(MODES).map((k,i)=>c('restart',k,MODES[k],'journey-choice',false,['敌人较弱 · 战后回复 15%','保留战损 · 规划补给','血伤 +12% · 初始干扰牌 · 精英与首领额外词条'][i])).join('')+'</div>'
    }else if(p==='mechanic'){
      title=s.rule.icon+' '+s.rule.name+' · 特殊规则'
      content='<div class="ledger"><p>'+s.rule.summary+'</p><p>每张牌先结算效果，再计算出牌带来的变化。干扰牌不触发，回声只计一次。</p></div>'
    }else if(p==='traits'){
      title=s.enemy.name+' · 敌方特性'
      content='<div class="ledger">'+[s.enemy.trait.label,...s.enemy.affixes.map(k=>AFFIXES[k])].map(label=>'<p>'+label+'</p>').join('')+'</div>'
    }else if(p==='relics'){
      title='场地与遗物 · '+s.relics.length+' / '+this.relicLimit()
      content='<div class="ledger">'+[this.config.fieldRule,...s.relics].map(r=>'<p><b>'+r.name+'</b>　'+r.desc+'</p>').join('')+'<p>'+PERKS[this.config.meta.archetypeKey]+'</p></div>'
    }else{
      const editing=['copy','remove','upgrade'].includes(p)
      const rows=editing?s.masterDeck:p==='drawPile'?[...s.drawPile].sort((a,b)=>a.name.localeCompare(b.name,'zh')):s[p]
      title=editing?p==='copy'?'选择要复制的牌':p==='upgrade'?'选择要强化的牌':'选择要永久移除的牌':piles[p]+' · '+rows.length
      if(!editing)content='<div class="pile-tabs">'+Object.keys(piles).map(k=>c('pile',k,piles[k]+' '+s[k].length,'btn sm '+(k===p?'accent':''))).join('')+'</div>'
      if(p==='drawPile')content+='<p>按卡名排列，不代表摸牌顺序。</p>'
      if(p==='upgrade')content+='<p>下方展示强化后的效果，点击确认。</p>'
      if(p==='remove')content+='<p>点击确认删除。保留王牌、规则操控牌和至少一张特色牌。</p>'
      content+='<div class="collection">'+rows.map((card,i)=>{
        const show=p==='upgrade'?upgrade(card):card
        const html=this.renderCardHtml(show,i,editing&&!this.canEdit(card))
        return editing?html.replace('data-card-idx=','data-cmd="edit" data-val='):html
      }).join('')+'</div>'
      if(!rows.length)content+='<p>这里暂时没有牌。</p>'
    }
    return '<div class="veil" role="dialog" aria-modal="true"><section class="explorer"><header><h3>'+title+'</h3>'+c('close','','关闭 ×','btn sm')+'</header>'+content+'</section></div>'
  }
  bindCommands(){
    this.root.querySelectorAll('[data-cmd]').forEach(el=>{
      el.onclick=()=>{
        const {cmd,val}=el.dataset
        if(cmd==='endless')return this.continueEndless()
        if(cmd==='skip')return this.pickReward(-1)
        if(cmd==='refresh')return this.refreshRewards()
        if(cmd==='explore')return this.explore()
        if(cmd==='relic')return this.pickRelic(+val)
        if(cmd==='node')return this.chooseNode(val)
        if(cmd==='camp')return this.camp(val)
        if(cmd==='event')return this.resolveEvent(+val)
        if(cmd==='shop')return this.shop(val)
        if(cmd==='drink')return this.usePotion(+val)
        if(cmd==='edit')return this.editCard(+val)
        if(cmd==='restart')return this.startNewRun(val)
        this.panel=cmd==='close'?null:cmd==='pile'?val:cmd
        this.render()
      }
    })
    const here=this.root.querySelector('.road-column.here')
    if(here){
      const scroller=here.closest('.road-scroll')
      scroller.scrollLeft=here.offsetLeft-(scroller.clientWidth-here.offsetWidth)/2
    }
    this.root.onkeydown=e=>{if(e.key==='Escape'&&this.panel){this.panel=null;this.render()}}
  }
  render() {
    const st = this.state
    const cfg = this.config
    if(!this.root)return
    this.root.dataset.style=cfg.meta.styleKey
    this.root.dataset.phase=st.phase
    this.onStageChange(st.floor,st.phase)
    const bgUrl = this.artUrls.bg || ''
    const backdrop='<div class="arena-bg">'+(bgUrl?'<img src="'+bgUrl+'" alt="">':worldPic(cfg.meta.themeKey))+'</div><div class="arena-scrim"></div>'
    if(['event','map','camp','shop','relic','mystery'].includes(st.phase)){
      this.root.innerHTML=backdrop+this.runbar()+this.nodeView()+this.panelView()
      this.bindCommands()
      return
    }
    const heroArt = this.artUrls.hero
    const enemyArt = st.enemy.useCustomArt ? this.artUrls.boss : null
    const intentObj = this.formatIntent(this.currentIntent())

    const previous=[...this.root.querySelectorAll('.hp-fill,.meter em')].map(el=>el.style.width)
    const heroHpPct = Math.round((st.hero.hp / st.hero.maxHp) * 100)
    const enemyHpPct = Math.round((st.enemy.hp / st.enemy.maxHp) * 100)

    const shieldPill=unit=>unit.block>0?'<span class="shield-pill">盾 '+unit.block+'</span>':''
    const statusPills = unit => [
      unit.poison > 0 ? `<span class="buff-pill poison">中毒 ${unit.poison}</span>` : '',
      unit.vulnerable > 0 ? `<span class="buff-pill vuln">易伤 ${unit.vulnerable}</span>` : ''
    ].join('')

    let overlayHtml = ''
    if (st.phase === 'reward') {
      overlayHtml = `
        <div class="arena-overlay">
          <h3>第 ${st.floor} 层 · 战利品</h3>
          <p>${escapeText(st.log)}　·　持有 ${st.gold} 金</p>
          <div class="reward-row">
            ${st.rewardChoices.map((c, i) => this.renderCardHtml(c, i, false)).join('')}
          </div>
          <div class="overlay-actions">
            ${this.command('skip','','跳过选卡 · +15 金','btn ghost')}
            ${this.command('refresh','',st.refreshed?'已刷新':'刷新三选一 · 15 金','btn accent',st.refreshed||st.gold<15)}
          </div>
        </div>
      `
    } else if (st.phase === 'victory') {
      overlayHtml = `
        <div class="arena-overlay">
          <div class="grade">${st.grade}</div><h3>八层通关 · ${escapeText(cfg.meta.title)}</h3>
          <p>${MODES[st.mode]}　·　${st.turns} 回合　·　剩余 ${st.hero.hp} / ${st.hero.maxHp} 生命</p>
          <p>${st.path.map(k=>NODES[k]).join(' → ')}</p>
          <p>牌库 ${st.masterDeck.length} 张　·　遗物 ${st.relics.map(r=>r.name).join('、')||'无'}</p>
          <div class="overlay-actions">
            ${this.command('endless','','继续无尽爬塔 · 第 9 层','btn primary')}
            <button type="button" class="btn accent" data-action="export">导出游戏</button>
            <button type="button" class="btn ghost" data-action="restart">再玩一局</button>
          </div>
        </div>
      `
    } else if (st.phase === 'defeat') {
      overlayHtml = `
        <div class="arena-overlay">
          ${st.floor>8?'<h3>无尽战报 · 最高到达第 '+st.floor+' 层</h3><p>击败 '+st.wins+' 名敌人　·　'+st.turns+' 回合　·　'+st.relics.length+' 件遗物</p>':''}
          <h3>${st.defeatReason||'战败于「'+st.enemy.name+'」'}</h3>
          <p>${st.defeatReason?st.rule.summary:'观察敌人的攻击预告，重击前留出能量打出护盾。'}</p>
          <div class="overlay-actions">
            <button type="button" class="btn primary" data-action="restart">重新挑战</button>
          </div>
        </div>
      `
    }

    this.root.innerHTML = `
      ${backdrop}${this.runbar()}
      <div class="perk">${PERKS[cfg.meta.archetypeKey]} · ${cfg.fieldRule.desc}</div>
      ${st.enemy.transformed?'<div class="awaken"><strong>二阶段</strong>「'+st.enemy.phase2.quote+'」'+(st.enemy.awakening?' · 塞入「'+cfg.curseCard.name+'」':'')+'</div>':''}
      <div class="arena-stage">
        <div class="combatant" data-side="hero">
          <div class="intent-badge defend hero-tag">${escapeText(cfg.hero.title)}</div>
          <div class="portrait-frame">
            ${heroArt ? `<img src="${escapeText(heroArt)}" alt="${escapeText(cfg.hero.name)}" />` : this.illustration('hero')}
          </div>
          <div class="stat-plate">
            <div class="name-line"><strong>${escapeText(cfg.hero.name)}</strong></div>
            <div class="health-row"><div class="hp-bar"><div class="hp-fill hero" style="width:${heroHpPct}%"></div><div class="hp-text">${st.hero.hp} / ${st.hero.maxHp}</div><i style="width:${Math.min(100,st.hero.block*100/st.hero.maxHp)}%"></i></div>${shieldPill(st.hero)}</div>
            ${this.ruleBar()}
            <div class="status-row">${st.rule?.scaling?.stat!=='attack_bonus'?this.attackTag():''}${statusPills(st.hero)}</div>
          </div>
        </div>

        <div class="vs-center">
          <span class="turn-badge">第 ${st.turn} 回合</span>
          <div role="status" class="battle-log-line">${escapeText(st.log).replace(/(?:造成|获得|施加|回复|抽) [+-]?\d+ (?:伤害|层中毒|中毒|生命|护盾|牌)|\d+ × \d+/g,m=>'<span class="stat-text">'+m+'</span>')}</div>
        </div>

        <div class="combatant" data-side="enemy">
          <div class="intent-badge ${intentObj.cls}">${intentObj.text}</div>
          <div class="portrait-frame ${st.enemy.tier === 'boss' ? 'boss' : ''}">
            ${enemyArt ? `<img src="${escapeText(enemyArt)}" alt="${escapeText(st.enemy.name)}" />` : this.illustration('boss',st.stageIndex)}
          </div>
          <div class="stat-plate">
            <div class="name-line"><strong>${escapeText(st.enemy.name)}</strong></div>
            <div class="health-row"><div class="hp-bar"><div class="hp-fill" style="width:${enemyHpPct}%"></div><div class="hp-text">${st.enemy.hp} / ${st.enemy.maxHp}</div><i style="width:${Math.min(100,st.enemy.block*100/st.enemy.maxHp)}%"></i></div>${shieldPill(st.enemy)}</div>
            <div class="status-row">${statusPills(st.enemy)}</div>
            <div class="trait">${[st.enemy.trait.label,...st.enemy.affixes.map(k=>AFFIXES[k])].map(label=>'<button type="button" data-cmd="traits" title="'+label+'">'+label.split(' · ')[0]+'</button>').join('')}</div>
          </div>
        </div>
      </div>

      <div class="hand-dock">
        <div class="energy-box">
          <div class="energy-orb">${st.hero.energy}/${st.hero.capacity}</div>
          ${this.command('pile','drawPile','抽牌堆 '+st.drawPile.length,'pile-text')}
        </div>

        <div class="hand-cards" style="--count:${Math.max(1,st.hand.length)}">
          ${st.hand.map((c, i) => this.renderCardHtml(c, i, st.phase !== 'player' || c.cost > st.hero.energy,{inHand:true})).join('')}
        </div>

        <div class="end-turn-wrap">
          <button type="button" class="end-turn-btn" data-action="endTurn" ${st.phase !== 'player' ? 'disabled' : ''}>结束回合</button>
          ${this.command('pile','discardPile','弃牌堆 '+st.discardPile.length,'pile-text')}
        </div>
      </div>

      ${overlayHtml}
      ${this.panelView()}
    `

    this.bindCommands()
    this.root.querySelectorAll('.hp-fill,.meter em').forEach((bar,i)=>{
      if(previous[i]&&previous[i]!==bar.style.width){
        bar.animate([{width:previous[i]},{width:bar.style.width}],{duration:330,easing:'ease-out'})
        if(bar.closest('.meter'))bar.closest('.meter').animate([{filter:'brightness(2)'},{filter:'none'}],420)
      }
    })
    this.flushEffects()
    // Bind events
    if (st.phase === 'reward') {
      this.root.querySelectorAll('.reward-row [data-card-idx]').forEach(btn => {
        btn.addEventListener('click', () => this.pickReward(Number(btn.dataset.cardIdx)))
      })
    } else {
      this.root.querySelectorAll('.hand-cards [data-card-idx]').forEach(btn => {
        const index=Number(btn.dataset.cardIdx),offset=index-(st.hand.length-1)/2
        btn.style.setProperty('--angle',4*offset/Math.max(1,(st.hand.length-1)/2)+'deg')
        btn.style.setProperty('--lift',Math.abs(offset)*4+'px')
        if(btn.disabled)return
        const play=()=>{this.launchCard(btn);this.playCard(index)}
        let moved=false,startY=0
        btn.onpointerdown=e=>{
          if(e.button!==0||!e.isPrimary)return
          startY=e.clientY;moved=false
          btn.setPointerCapture(e.pointerId)
        }
        btn.onpointermove=e=>{
          if(!btn.hasPointerCapture(e.pointerId))return
          const delta=e.clientY-startY
          if(delta < -9 || moved){
            moved=true
            btn.classList.add('drag')
            btn.style.translate='0 '+Math.min(0,delta)+'px'
          }
        }
        btn.onpointercancel=()=>{btn.style.translate='';btn.classList.remove('drag');moved=true}
        btn.onpointerup=e=>{
          btn.style.translate='';btn.classList.remove('drag')
          if(moved && startY-e.clientY>52)play()
        }
        btn.onclick=e=>{if(!moved||e.detail===0)play()}
      })
    }

    const endBtn = this.root.querySelector('[data-action="endTurn"]')
    if (endBtn) endBtn.addEventListener('click', () => this.endTurn())
    const restartBtn = this.root.querySelector('[data-action="restart"]')
    if (restartBtn) restartBtn.addEventListener('click', () => this.openRestart())
    const exportBtn = this.root.querySelector('[data-action="export"]')
    if (exportBtn) exportBtn.addEventListener('click', () => this.onExport())
  }
}
