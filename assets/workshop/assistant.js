const equal=(a,b)=>a===b || (!!a && !!b && typeof a==='object' && typeof b==='object' && Array.isArray(a)===Array.isArray(b) && Object.keys(a).length===Object.keys(b).length && Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k])))

const record=v=>v&&typeof v==='object'&&!Array.isArray(v)
const clip=(s,n=80)=>typeof s==='string'?s.trim().slice(0,n):''
const list=(v,n=24)=>Array.isArray(v)?v.slice(0,n).map(s=>clip(s)).filter(Boolean):[]
const number=v=>Number.isFinite(v)?Math.max(-100000,Math.min(100000,v)):0

export function sanitizeHistory(items){
  if(!Array.isArray(items))return []
  return items.filter(x=>record(x)&&['user','assistant'].includes(x.role)&&clip(x.text))
    .slice(-6).map(({role,text})=>({role,text:clip(text,220)}))
}
export function sanitizeLiveState(v){
  if(!record(v))return null
  const {hero:h,enemy:e,rule:r,piles:p}=v
  const unit=u=>({hp:number(u.hp),maxHp:number(u.maxHp),block:number(u.block),poison:number(u.poison),vulnerable:number(u.vulnerable)})
  return {
    floor:number(v.floor),phase:clip(v.phase,20),mode:clip(v.mode,16),turn:number(v.turn),gold:number(v.gold),log:clip(v.log,120),
    hero:record(h)?{...unit(h),energy:number(h.energy),capacity:number(h.capacity)}:null,
    enemy:record(e)?{...unit(e),name:clip(e.name,24),intent:clip(e.intent),traits:list(e.traits,3)}:null,
    rule:record(r)?{name:clip(r.name,12),unit:clip(r.unit,5),min:number(r.min),max:number(r.max),value:number(r.value),bonusText:clip(r.bonusText,24)}:null,
    piles:{hand:list(p?.hand,8),drawPile:list(p?.drawPile),discardPile:list(p?.discardPile),masterDeck:list(p?.masterDeck),masterDeckCount:number(p?.masterDeckCount)},
    relics:list(v.relics,8),potions:list(v.potions,3)
  }
}

const rarities={starter:'初始牌',reward:'战利品',signature:'王牌'}
const difficulty={easy:'轻松',standard:'标准',hell:'地狱'}
const moves=stage=>stage.intents.filter(m=>m.type.startsWith('attack')||m.type==='charge').map(m=>m.value).join('/')
const effectText=(c,rule)=>c.effects.map(e=>{
  const v=e.value,n=rule?.name||'计量'
  return {damage:'伤害 '+v+(e.times>1?' × '+e.times:''),block:'护盾 +'+v,poison:'中毒 '+v+' 层',energy:'能量 +'+v,
    draw:'抽 '+v+' 张',vulnerable:'易伤 '+v+' 回合',heal:'回血 '+v,self_damage:'自损 '+v,meter:n+(v>0?' +':' ')+v,
    meter_damage:(rule?.scaling.mode==='below'?'已损':'')+n+' × '+Math.round(e.ratio*100)+'% 伤害'+(e.consume?'并重置':''),
    gold_damage:'花 '+e.goldCost+' 金打 '+v}[e.type]
}).join(' · ')+(c.once?' · 限一次':'')

export function diffConfigs(before,after){
  const changes=[]
  const diff=(label,a,b)=>{if(a!==b)changes.push(label+' '+a+' → '+b)}
  diff('标题',before.meta.title,after.meta.title)
  diff('主角',before.hero.name,after.hero.name)
  diff('生命上限',before.hero.maxHp,after.hero.maxHp)
  diff('难度',difficulty[before.difficulty],difficulty[after.difficulty])
  after.stages.forEach((b,i)=>{
    const a=before.stages[i],who=['守卫','强敌','精英','首领'][i]
    diff(who,a.name,b.name)
    diff(who+'生命',a.maxHp,b.maxHp)
    diff(who+'攻击',moves(a),moves(b))
    if(b.phase2){
      const x=a.phase2,y=b.phase2
      diff('二阶段护盾',x.shield,y.shield)
      diff('变身血线',Math.round(100*x.triggerRatio)+'%',Math.round(100*y.triggerRatio)+'%')
      diff('二阶段台词',x.quote,y.quote)
      diff('变身清除半数中毒',x.cleanseHalfPoison?'是':'否',y.cleanseHalfPoison?'是':'否')
      diff('二阶段攻击',moves(x),moves(y))
    }
  })
  for(const c of after.cards){
    const old=before.cards.find(x=>x.id===c.id),label='「'+c.name+'」'
    if(!old){
      changes.push('新增'+label+'（'+c.cost+' 费 · '+effectText(c,after.customMechanic)+'）'+(c.rarity==='reward'?'，已加入战利品池':''))
      continue
    }
    diff('卡名',old.name,c.name)
    diff(label+'费用',old.cost,c.cost)
    diff(label+'类别',rarities[old.rarity],rarities[c.rarity])
    if(!equal(old.effects,c.effects)||old.once!==c.once)diff(label+'效果',effectText(old,before.customMechanic),effectText(c,after.customMechanic))
  }
  for(const c of before.cards)if(!after.cards.some(x=>x.id===c.id))changes.push('移除「'+c.name+'」')
  for(const ev of after.events.filter(x=>!x.kind)){
    const old=before.events.find(x=>x.id===ev.id)
    if(!old)changes.push('新增奇遇「'+ev.title+'」')
    else if(!equal(old,ev))changes.push('更新奇遇「'+ev.title+'」的'+['title','desc','choices'].flatMap((k,i)=>equal(old[k],ev[k])?[]:[['标题','情节','选项与结果'][i]]).join('、'))
  }
  const a=before.customMechanic,b=after.customMechanic
  if(!equal(a,b)){
    if(!a||!b||a.id!==b.id)changes.push(b?'启用「'+b.name+'」'+b.summary:'关闭特殊规则')
    else {
      const changesByKey={name:'名称',unit:'单位',initial:'初值',min:'下限',max:'上限',triggers:'触发',scaling:'收益',threshold:'临界效果',carryOver:'跨层保留',accent:'颜色',icon:'图标',cardNames:'专属卡名'}
      const fields=Object.keys(changesByKey).filter(k=>!equal(a[k],b[k])).map(k=>changesByKey[k])
      if(fields.length)changes.push('「'+b.name+'」调整'+fields.join('、')+'。'+b.summary)
    }
  }
  return changes
}

export function applyCards(data,p){
  const entries=[p.card,...(Array.isArray(p.cards)?p.cards:[])].filter(record).slice(0,3)
  for(const edit of entries){
    const existing=data.cards.find(c=>c.id===edit.id)
    const rarity=['starter','reward'].includes(edit.rarity)?edit.rarity:null
    const effects=Array.isArray(edit.effects)?edit.effects.filter(e=>record(e)&&(
      ['damage','block','poison','vulnerable','energy','heal','draw','self_damage'].includes(e.type)&&Number.isFinite(e.value)||
      data.customMechanic&&(e.type==='meter'&&Number.isFinite(e.value)&&Math.round(e.value)!==0||
        e.type==='meter_damage'&&data.customMechanic.scaling?.mode!=='gold'&&Number.isFinite(e.ratio)||
        e.type==='gold_damage'&&Number.isFinite(e.goldCost)&&Number.isFinite(e.value))
    )):[]
    if(existing){
      if(clip(edit.name)){
        existing.name=edit.name
        if(/^rule_[012]$/.test(existing.id)&&Array.isArray(data.customMechanic?.cardNames))data.customMechanic.cardNames[Number(existing.id.at(-1))]=edit.name
      }
      if(Number.isFinite(edit.cost))existing.cost=edit.cost
      if(effects.length){
        existing.effects=effects
        if(/^rule_[012]$/.test(existing.id))existing.editedRuleEffects=true
      }
      if(rarity&&rarity!==existing.rarity){
        existing.rarity=rarity
        existing.starterCount=rarity==='starter'?Math.max(1,existing.starterCount):0
      }
    }else if((edit.id==='new'||!edit.id)&&clip(edit.name)&&effects.length){
      const base=data.cards.filter(c=>!/^rule_[012]$/.test(c.id))
      if(base.length>=16)throw Error('牌组最多支持 16 种基础牌，请改一张已有的牌。')
      let i=base.length
      while(base.some(c=>c.id==='bonus_'+i))i++
      data.cards.push({id:'bonus_'+i,name:edit.name,effects,cost:Number.isFinite(edit.cost)?edit.cost:1,
        role:rarity==='reward'?'reward':'skill',rarity:rarity||'starter',starterCount:rarity==='reward'?0:1})
    }
  }
}
