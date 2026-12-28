import {diffConfigs, applyCards, sanitizeHistory, sanitizeLiveState} from './assistant.js'
export {diffConfigs} from './assistant.js'
import {prototypeRule,RULE_IDS,isCompiledRule} from './rules.js'
import { ARCHETYPES, STYLE_LOCKS, THEMES } from './styles.js'
import { validateAndBalanceGame } from './balancer.js'
const pressure=()=>({...prototypeRule('overheat'),id:'stress',name:'压力',icon:'⚡',carryOver:true,
    triggers:[{on:'card_played',delta:6},{on:'turn_end',delta:4}],cardNames:['课间小憩','极限冲刺','释放压力']})
function localRevision(rule,text){
  if(/(换成|换为|改成|改为|切换到|启用).{0,6}(压力|岁月燃烧|寿命系统|过载引擎|理智深渊|黄金法则)/.test(text)){
    if(/压力/.test(text))return pressure()
    return prototypeRule(/黄金/.test(text)?'gold':/过载/.test(text)?'overheat':/理智/.test(text)?'sanity':'age_burn')
  }
  if(!rule||rule.scaling.mode==='gold')return
  const next=structuredClone(rule)
  if(/(年龄|寿命|热量|理智|压力|增长|增幅|每打|出牌|规则)/.test(text)&&/(慢一点|减慢|调慢|放慢|慢点)/.test(text)){
    for(const t of next.triggers)if(t.on==='card_played'||t.on==='turn_end')t.delta=Math.sign(t.delta)*Math.max(1,Math.abs(t.delta)-1)
    return next
  }
  if(/(过载|阈值|上限|临界).*(调宽|放宽|提高|加大)/.test(text)&&!/[0-9]/.test(text)){
    if(rule.threshold.at==='max')next.max=Math.min(next.min+120,next.max+10)
    else next.min=Math.max(0,next.min-10)
    if(next.min===rule.min&&next.max===rule.max)throw Error('已达到规则边界，可以改为调慢变化速度。')
    return next
  }
}

export function forge(d, picks){
  if(!Array.isArray(d?.hero)||!d.hero[0]||!d.foes?.[2]||!Array.isArray(d.names)||d.names.length<10) throw Error('策划数据不完整，请重试')
  const {themeKey,archetypeKey,styleKey}=picks
  const e=(type,value,times=1)=>({type,value,times})
  const hit=(v,n)=>e('damage',v,n), guard=v=>e('block',v),draw=n=>e('draw',n)
  const [skill,signature,final]={
    combo:[[0,hit(4),draw(1)],[1,hit(4,2),draw(1)],[2,hit(7,3)]],
    shield:[[1,guard(9),draw(1)],[1,guard(6),hit(7)],[2,guard(12),hit(10)]],
    poison:[[1,e('poison',4),guard(4)],[1,e('poison',4),hit(4)],[2,e('poison',6),guard(8)]],
    cycle:[[0,draw(2)],[1,hit(7),draw(1),e('energy',1)],[2,hit(8,2),draw(2)]]
  }[archetypeKey]
  const list=[[1,hit(8)],[1,guard(7)],skill,signature,[2,hit(19)],[1,e('heal',6),guard(5)],[0,e('vulnerable',2),hit(3)],[1,guard(8),hit(6)],[0,draw(1),e('energy',1)],final]
  for(let i=0;i<6;i++){
    const spec=d.specials?.[i]
    if(!Array.isArray(spec)||typeof spec[1]!=='string')continue
    if(spec[1]==='self_damage'&&(!spec[3]||spec[3]==='self_damage'))continue
    list[4+i]=[spec[0],e(spec[1],spec[2]),e(spec[3],spec[4])]
  }
  const cards=list.map(([cost,...effects],i)=>{
    const art=[3,4,9].indexOf(i)
    return {id:'skill_'+i,name:d.names[i],rarity:i<3?'starter':i===3?'signature':'reward',starterCount:[3,3,1,1][i]||0,cost,effects,artSlot:art>=0?'card_'+(art+1):null,imagePrompt:d.arts?.[art]}
  })
  const modern=Array.isArray(d.foes)&&d.foes.length>=5
  const types=[['attack','attack_defend','attack'],['attack_defend','add_curse','attack'],['attack','debuff','attack_defend'],['attack_defend','attack_defend','attack','add_curse']]
  const stages=types.map((actions,i)=>{
    const moves=d.moves?.[i]
    return {name:d.foes[i],maxHp:d.hp?.[i],imagePrompt:d.foes[4],trait:{type:moves?.[0]},
      intents:actions.map((type,j)=>({type,label:j===3?d.curse?.[0]:moves?.[j+1]})),phase2:{quote:d.quote}}
  })
  const outcomes={遗物:{hpDelta:-10,gainRelic:true},强化:{upgradeCard:true},补给:{hpDelta:8,goldDelta:25},药水:{potion:'energy',goldDelta:12},金币:{goldDelta:50},双升:{hpDelta:-8,upgradeCard:true,upgrades:2}}
  const events=Array.isArray(d.events)?d.events.filter(Array.isArray).map(row=>({title:row[0],desc:row[1],choices:[2,4,6].map(i=>({label:row[i],...outcomes[row[i+1]]}))})):[]
  const relics=Array.isArray(d.relics)?d.relics.map(r=>({name:r?.[0],effect:r?.[1]})):[]
  const raw={customMechanic:picks.customMechanic,meta:{title:d.title,tagline:d.tagline,themeKey,archetypeKey,styleKey},hero:{name:d.hero[0],title:d.hero[1],imagePrompt:d.hero[2],maxHp:70},backgroundPrompt:d.scene,
    stages:modern?stages:d.foes.slice(0,3).map(name=>({name,imagePrompt:d.foes[3]})),cards,events,relics,
    fieldRule:{name:d.field?.[0],type:d.field?.[1]},curseCard:{name:d.curse?.[0],endTurnDamage:d.curse?.[1]}}
  const result=validateAndBalanceGame(raw,picks)
  for(let i=0;i<2;i++){
    const name=d.names[10+i]
    if(typeof name==='string')result.config.cards[4+i].name=name.replace(/[<>"'&]/g,'').slice(0,10)||result.config.cards[4+i].name
  }
  return result
}

// Local templates keep the world and combat choices playable without credentials.
export function localGame({themeKey,archetypeKey,styleKey,ruleId,mechanic}){
  const roster={
    cyberpunk:['断电黎明','红隼','夜行黑客','侦察蜂','重装追猎者','终端主宰','霓虹雨夜','电弧斩','磁能壁','攻破防线','终端过载'],
    fantasy:['熔火之门','希娅','逐焰剑士','窃金地精','黑铁骑士','深渊之王','火山古堡','烈焰斩','黑曜盾','破城一击','烈火焚城'],
    xianxia:['踏云问道','青鸾','游侠','赤纹灵狐','黑袍护法','执法长老','绝壁云海','飞剑诀','金钟罩','剑气纵横','万剑归宗'],
    campus:['午夜自习室','小夏','值日生','暴走课本','午夜监考官','教务主任','午夜的旧教室','粉笔突袭','铁皮书包','飞踢课桌','下课铃声']
  }
  const [title,name,role,minor,elite,boss,scene,attack,defense,heavy,end]=roster[themeKey]
  const [skill,signature]={combo:['先手','疾风连斩'],shield:['稳守','以守为攻'],poison:['涂毒','腐蚀之刃'],cycle:['灵光','乘胜追击']}[archetypeKey]
  const data=forge({title,tagline:THEMES[themeKey].tagline,hero:[name,role,name+'，'+role],foes:[minor,elite,boss,boss+'，俯视战场'],names:[attack,defense,skill,signature,heavy,'喘息','看破弱点','反击','灵感涌现',end],scene,hp:[34,54,90]}, {themeKey,archetypeKey,styleKey,customMechanic:mechanic || prototypeRule(ruleId)})
  return {...data,local:true,ruleSource:data.config.customMechanic?'prototype':'classic'}
}

export function patchGame(cfg,p){
  const data=structuredClone(cfg)
  p={...p}
  const boss=data.stages[3]
  if(p.customMechanic&&typeof p.customMechanic==='object'&&!Array.isArray(p.customMechanic)){
    const part=p.customMechanic,prior=data.customMechanic
    const replaced=!prior||part.id&&part.id!==prior.id
    if(replaced)data.cards=data.cards.filter(c=>!/^rule_[012]$/.test(c.id))
    data.customMechanic=replaced?part:{
      ...prior,...part,scaling:{...prior.scaling,...part.scaling},threshold:{...prior.threshold,...part.threshold}}
  }
  p.phase2=p.phase2||p.bossPhase2||p.boss?.phase2||p.stages?.[3]?.phase2||(Array.isArray(p.stages)&&p.stages.find(s=>s?.phase2)?.phase2)
  if(['easy','standard','hell'].includes(p.difficulty))data.difficulty=p.difficulty
  if(p.phase2){
    for(const k of ['shield','quote','triggerRatio','cleanseHalfPoison'])if(p.phase2[k]!=null)boss.phase2[k]=p.phase2[k]
    if(p.phase2.chargeDamage)boss.phase2.intents[0].value=p.phase2.chargeDamage
  }
  if(p.event&&typeof p.event==='object'&&!Array.isArray(p.event)&&(p.event.title||p.event.desc||Array.isArray(p.event.choices))){
    data.events=data.events.filter(ev=>ev.kind!=='special')
    if(Number.isInteger(p.eventIndex)&&data.events[p.eventIndex])data.events[p.eventIndex]={...data.events[p.eventIndex],...p.event}
    else if(data.events.length<4)data.events.push(p.event)
    else data.events[0]=p.event
  }
  if(Number.isFinite(p.scale)&&p.scale>0){
    for(const stage of p.onlyBoss?[boss]:data.stages){
      stage.maxHp=Math.round(stage.maxHp*p.scale)
      for(const move of [...stage.intents,...(stage.phase2?.intents||[])])if(move.type.startsWith('attack')||move.type==='charge')move.value=Math.round(move.value*p.scale)
    }
  }
  if(typeof p.title==='string'&&p.title.trim())data.meta.title=p.title
  if(typeof p.heroName==='string'&&p.heroName.trim())data.hero.name=p.heroName
  if(Number.isFinite(p.heroHp))data.hero.maxHp=p.heroHp
  if(typeof p.bossName==='string'&&p.bossName.trim())boss.name=p.bossName
  if(Number.isFinite(p.bossHp))boss.maxHp=p.bossHp
  if(Number.isFinite(p.bossAttackDelta))for(const m of boss.intents)if(m.type.startsWith('attack'))m.value+=p.bossAttackDelta
  applyCards(data,p)
  const result=validateAndBalanceGame(data,cfg.meta,{revision:true})
  if(Number.isFinite(p.bossHp)&&p.bossHp!==result.config.stages[3].maxHp)result.balanceNotes.push('首领生命已校准至 '+result.config.stages[3].maxHp)
  const changes=diffConfigs(cfg,result.config)
  if(!changes.length)return {action:'answer',answer:'没有检测到可生效的改动。请说明具体卡名、效果或目标数值。',changes}
  return {action:'patch_config',...result,changes,summary:changes.join('。')}
}
const question=/怎么|如何|为何|为什么|哪[里个张儿]|在哪|是啥|什么|能否|吗[？?。]?$|[？?]$|建议|解释|玩法|帮我分析|该不该/

export function revise({currentConfig,instruction,liveState}){
    const text = String(instruction || '').trim()
    if (!text) throw new Error('请输入你想修改的内容')

    const rule=currentConfig.customMechanic
    const local=!question.test(text)&&localRevision(rule,text)
    if(local)return patchGame(currentConfig,{customMechanic:local})
    if(text==='当前规则怎么玩'&&rule)return {action:'answer',answer:rule.summary+'可以用「'+rule.cardNames[0]+'」调节。'}
    if(text==='加一张联动当前规则的新卡'&&rule){
      const effect=rule.scaling.mode==='gold'?{type:'gold_damage',goldCost:20,value:16}:{type:'meter_damage',ratio:.25,consume:false}
      return patchGame(currentConfig,{card:{id:'new',name:rule.name+'共鸣',cost:1,effects:[effect]}})
    }
    if(text==='调慢规则增长速度'&&rule?.scaling.mode==='gold')return patchGame(currentConfig,{customMechanic:{scaling:{per:rule.scaling.per+10}}})
    if(text==='敌人血量与伤害提高25%')return patchGame(currentConfig,{scale:1.25,summary:'敌人的生命与攻击提升 25%，受安全上限约束。'})
    if(text==='首领血量与伤害降低20%')return patchGame(currentConfig,{scale:.8,onlyBoss:true,summary:'首领生命与攻击降低 20%。'})
    if(text==='加入流派联动卡'){
      const [name,cost,effects]={
        combo:['风暴连打',1,[{type:'damage',value:4,times:3}]],shield:['折射壁垒',1,[{type:'block',value:10},{type:'damage',value:5}]],
        poison:['见血封喉',1,[{type:'poison',value:5},{type:'draw',value:1}]],cycle:['回旋飞刃',0,[{type:'damage',value:4},{type:'draw',value:2}]]
      }[currentConfig.meta.archetypeKey]
      return patchGame(currentConfig,{card:{name,cost,effects},summary:'加入「'+name+'」，下一次开局也可使用。'})
    }

  if(text==='新增主题奇遇'){
    const event={title:currentConfig.hero.name+'的行囊',desc:'行囊里藏着一张没有署名的契约，你决定如何处理？',choices:[{label:'签下契约',hpDelta:-9,gainRelic:true},{label:'卖掉契约',goldDelta:47}]}
    return patchGame(currentConfig,{event})
  }
  const say=answer=>({action:'answer',answer})
  if(!question.test(text)&&/加|来一张/.test(text)&&/毒|盾|攻击|伤害|抽牌/.test(text)){
    const [name,type,value]=/毒/.test(text)?['蚀骨','poison',5]:/盾/.test(text)?['壁垒','block',9]:/抽牌/.test(text)?['灵感','draw',2]:['重击','damage',10]
    return patchGame(currentConfig,{card:{id:'new',name,cost:1,effects:[{type,value}]}})
  }
  if(/中毒|毒牌|蚀骨/.test(text)){
    const where=Object.entries(liveState.piles).slice(0,3).map(([k,cs],i)=>{const cards=cs.filter(c=>/蚀骨|毒/.test(c));return cards.length?['手牌','抽牌堆','弃牌堆'][i]+'里有'+cards.join('、'):''}).filter(Boolean)
    return say((where.join('。')||'当前没找到带毒的牌')+'。中毒在你结束回合后、敌人行动前结算，扣除等同层数的生命，随后减少一层。')
  }
  if(/怎么打|手牌|建议|先出|打法|状态|在哪/.test(text)){
    const {enemy,hero,piles,rule:r}=liveState
    if(!enemy)return say('当前没有交战。可以在地图上挑选下一站。')
    const usable=piles.hand.filter(c=>Number(c.match(/\((\d+)费/)?.[1])<=hero.energy)
    const defense=usable.find(c=>/护盾|格挡/.test(c))
    return say(enemy.name+' · '+enemy.intent+'。你有 '+hero.energy+' 点能量，'+hero.block+' 点护盾。'+(r?r.name+' '+r.value+r.unit+'，'+r.bonusText+'。':'')+
      (!usable.length?'当前没有可用手牌，可以结束回合。':defense&&/攻|击|伤|打|撞|咬/.test(enemy.intent)?'如果要挡伤害，可出 '+defense+'。':'现在能打 '+usable.slice(0,2).join(' 或 ')+'。'))
  }
  if(/规则|怎么[玩用]|解释|触发/.test(text)&&rule)return say(rule.summary)
  return say('离线助手支持查看手牌和规则、调慢增长、加一张中毒卡或护盾卡。可以点上方的快捷指令。')
}
