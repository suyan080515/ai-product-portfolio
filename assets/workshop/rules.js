// Only data crosses the compiler boundary. No model-authored script or markup.
const keys=['card_played','turn_end','hero_damaged','enemy_defeated']
const names=['每出一张非干扰牌','回合末','受伤时','击败敌人时']
const stats={attack_bonus:'每段攻击',block_bonus:'每次出盾',poison_bonus:'每次下毒'}
const ends=['instant_defeat','overheat_reset','spawn_curse','burst_awaken','none']
const text=(v,d,n=12)=>typeof v==='string'&&v.trim()?Array.from(v.replace(/[<>"'&\x00-\x1f]/g,'').trim()).slice(0,n).join('')||d:d
const number=(v,low,high,d)=>typeof v==='number'&&Number.isFinite(v)?Math.min(high,Math.max(low,v)):d
const integer=(...args)=>Math.round(number(...args))
const base=(id,name,unit,icon,accent,initial,carryOver,delta,mode,per,cap,at,effect,cardNames,message)=>({
 id,name,unit,icon,accent,initial,min:0,max:100,carryOver,cardNames,
 triggers:delta.flatMap((n,i)=>n?[{on:keys[i],delta:n}]:[]),
 scaling:{mode,baseline:initial,per,stat:'attack_bonus',value:id==='age_burn'?2:1,cap},
 threshold:{at,effect,damage:10,warningRatio:.8,message}
})
const presets={
 age_burn:base('age_burn','寿命','岁','⏳','#f4bb61',20,true,[3,2],'above',15,10,'max','instant_defeat',['返老还童','岁月斩','流年回溯'],'寿元耗尽，化作岁月尘埃。'),
 overheat:base('overheat','热量','点','🔥','#ff8858',0,false,[16],'above',16,8,'max','overheat_reset',['极速散热','熔核倾泻','热浪冲击'],'过热，热量重置'),
 sanity:base('sanity','理智','点','🧠','#cd99ff',100,true,[-6,0,-9],'below',18,7,'min','spawn_curse',['静心冥想','疯魔爆发','深渊回响'],'陷入疯狂，加入两张干扰牌'),
 gold:base('gold','财富','金','💰','#ffda6e',120,true,[],'gold',40,4,'max','none',['开源节流','撒币重击','金库齐射'],'')
}
export const RULE_IDS=Object.keys(presets)
export function prototypeRule(id){
 return structuredClone(presets[Object.hasOwn(presets,id)?id:'age_burn'])
}
export function ruleSummary(r){
 const a=r.scaling,t=r.threshold
 const gain=a.mode==='gold'?'每持有 '+a.per+' 金':(a.mode==='above'?'高于':'低于')+a.baseline+r.unit+'，每差 '+a.per+r.unit
 const parts=a.mode==='gold'?['开局 120 金，商店八折']:r.triggers.map(d=>names[keys.indexOf(d.on)]+' '+(d.delta>0?'+':'')+d.delta+r.unit)
 parts.push(gain+'，'+stats[a.stat]+' +'+a.value+'（上限 +'+a.cap+'）')
 if(t.effect!=='none'){
   const outcome={instant_defeat:'立即战败',overheat_reset:'承受 '+t.damage+' 点可格挡伤害并重置',spawn_curse:'加入 2 张干扰牌并回弹 30%',burst_awaken:'下回合 +1 能量、+10 盾并重置'}
   parts.push('达到 '+r[t.at]+r.unit+' 时'+outcome[t.effect])
 }
 if(a.mode!=='gold')parts.push(r.carryOver?'跨层保留':'每场重置')
 return parts.join('。')+'。'
}

export function isCompiledRule(m){
 return !!(m&&typeof m==='object'&&!Array.isArray(m)&&typeof m.name==='string'&&/^\p{Script=Han}{1,7}$/u.test(m.name.trim())&&
   (['above','below','gold'].includes(m.scaling?.mode)||ends.includes(m.threshold?.effect)||Array.isArray(m.triggers)&&m.triggers.length))
}
export function normalizeMechanic(input,notes=[]){
 if(!input||typeof input!=='object'||Array.isArray(input))return null
 const a=input.scaling||{},t=input.threshold||{}
 const id=typeof input.id==='string'&&/^[a-z][a-z0-9_]{0,23}$/.test(input.id)?input.id:'custom'
 const decreasing=t.at==='min'||(!t.at&&Array.isArray(input.triggers)&&input.triggers.some(d=>d?.delta<0))
 const mode=['above','below','gold'].includes(a.mode)?a.mode:decreasing?'below':'above'
 const gold=mode==='gold',low=t.at==='min'||(!t.at&&mode==='below')
 const effect=gold?'none':ends.includes(t.effect)?t.effect:'none'
 const min=gold?0:integer(input.min,0,100,0)
 const max=gold?120:integer(input.max,min+50,min+120,min+100)
 const span=max-min,carryOver=gold||input.carryOver===true
 const guard=effect==='instant_defeat'?Math.ceil(span*.55):effect==='none'?0:Math.ceil(span*.15)
 const initial=gold?120:integer(input.initial,min+(low?guard:0),max-(low?0:guard),low?max:min)
 const scaling={mode,baseline:integer(a.baseline,min,max,initial),per:integer(a.per,gold?20:5,gold?100:span,gold?40:15),
    stat:typeof a.stat==='string'&&Object.hasOwn(stats,a.stat)?a.stat:'attack_bonus',value:integer(a.value,1,4,1),cap:integer(a.cap,4,12,8)}
 const threshold={at:low?'min':'max',effect,damage:integer(t.damage,6,14,10),warningRatio:number(t.warningRatio,.55,.95,.8),
   message:text(t.message,({instant_defeat:'触及极限，冒险结束。',overheat_reset:'过载重置',burst_awaken:'觉醒',spawn_curse:'受到干扰'})[effect]||'',40)}
 const triggers=[]
 const list=Array.isArray(input.triggers)?input.triggers.slice(0,12):[]
 if(!gold){
   for(const [i,on] of keys.entries()){
     const d=list.find(x=>x?.on===on)
     if(!d)continue
     const limit=effect==='instant_defeat'?[4,3,3,4][i]:[24,20,16,30][i]
     const delta=integer(d.delta,-limit,limit,0)
     if(delta)triggers.push({on,delta})
     if(d.delta!==delta)notes.push('已限制'+names[i]+'的数值变化至 '+delta)
   }
   if(!triggers.length){
     triggers.push({on:'card_played',delta:(low?-1:1)*(effect==='instant_defeat'?3:8)})
     notes.push('已补充出牌触发条件')
   }
 }
 if(max!==input.max||initial!==input.initial||scaling.cap!==a.cap||effect!==t.effect||list.length!==triggers.length)
    notes.push('已校准规则范围、初始值、触发条件或收益上限')
 const fallback=gold?presets.gold: Object.hasOwn(presets,id)?presets[id]:null
 const name=gold?'财富':text(input.name,'能量',7)
 const cardNames=(fallback?.cardNames||['调息回拉',name+'爆发',name+'回响']).map((d,i)=>text(Array.isArray(input.cardNames)?input.cardNames[i]:null,d,10))
 const rule={id:gold?'gold':id,name,unit:gold?'金':text(input.unit,'点',3),icon:text(input.icon,'✦',3),
   accent:typeof input.accent==='string'&&/^#[0-9a-f]{6}$/i.test(input.accent)?input.accent:'#efbc65',
   initial,min,max,carryOver,triggers,scaling,threshold,cardNames}
 rule.summary=ruleSummary(rule)
 return rule
}

// Three stable card IDs let revisions preserve upgrades, clones and deck position.
export function linkedCards(r){
 const [safe,burst,echo]=r.cardNames
 const meter=value=>({type:'meter',value})
 const strike=(ratio,consume)=>({type:'meter_damage',ratio,consume})
 const pay=(goldCost,value)=>({type:'gold_damage',goldCost,value})
 const shield={type:'block',value:6}
 const gold=r.scaling.mode==='gold',low=r.threshold.at==='min'
 const offset=(low?1:-1)*Math.round((r.max-r.min)*(r.id==='overheat' ? .35 : r.id==='sanity' ? .24 : .18))
 const rows=gold?[[safe,1,[meter(10),shield]],[burst,1,[pay(25,20)]],[echo,2,[pay(40,30)]]]:
   [[safe,1,[meter(offset),shield]],[burst,1,[strike(.28,r.id==='overheat')]],
    [echo,2,[strike(.36,r.threshold.effect!=='burst_awaken'),{type:'block',value:4}]]]
 return rows.map(([name,cost,effects],i)=>({id:'rule_'+i,name,cost,effects,role:i?'reward':'control',rarity:i?'reward':'starter',
   starterCount:i?0:1,artSlot:null,once:gold&&!i,description:''}))
}
export function includeRuleLoot(world,r){
 const gold=r.scaling.mode==='gold',low=r.threshold.at==='min'
 world.relics.push({id:'rule_anchor',effect:'rule_anchor',name:'规则锚点',value:1,
   desc:gold?'金币必杀消耗减半，向上取整':'朝危险阈值变化的自动触发量减半，向上取整'})
 const cost=gold?30:Math.round((r.max-r.min)*.12)
 const label=gold?'交出 30 金':r.name+(low?' −':' +')+cost+r.unit
 world.events.push({id:'rule_altar',kind:'special',title:'规则祭坛',desc:'祭坛正在回应你的'+r.name+'。接受一笔交易，或谨慎离开。',choices:[
   {label:'挑选一件遗物',action:'altar_relic',info:label},
   {label:gold?'获得 45 金':'获得 50 金',action:'altar_gold',info:gold?'失去 8 生命':label},
   {label:'随机强化一张牌',action:'altar_upgrade',info:label}
 ]})
}

// A deck with extra attack on each hit benefits more from a rule than a
// poison deck. Budget that power only on first creation, before difficulty,
// never on a saved config or subsequent editor revisions.
export function balanceRuleEncounters(world,rule,school){
 const a=rule.scaling
 let bonus=0
 if(a.mode==='gold')bonus={combo:.4,shield:.35,cycle:.30,poison:.25}[school]
 else if(a.stat==='attack_bonus'){
   const curve=rule.threshold.effect==='instant_defeat'?
    {combo:.4,shield:0,cycle:.15,poison:0}:rule.threshold.effect==='overheat_reset'?
    {combo:.2,shield:.2,cycle:.1,poison:.05}:{combo:.32,shield:.2,cycle:.15,poison:.15}
   bonus=curve[school]*Math.min(1,a.cap/7)
 }
 for(const stage of world.stages){
   if(stage.tier==='normal')continue
   const boss=stage.tier==='boss'
   stage.maxHp=Math.min(260,Math.round(stage.maxHp*(1+bonus*(boss?1:.55))))
   for(const m of [...stage.intents,...(stage.phase2?.intents||[])]){
     if(m.type==='charge'||m.type.startsWith('attack'))m.value=Math.min(36,m.value+Math.round(bonus*(boss?10:6)))
   }
 }
}
