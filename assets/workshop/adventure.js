// Only these mechanics are executable. Model output supplies names and bounded parameters.
const text=(v,def,n=30)=>typeof v==='string'&&v.trim()?v.replace(/[<>"'&]/g,'').trim().slice(0,n)||def:def
const num=(v,a,b,d)=>Number.isFinite(Number(v))?Math.min(b,Math.max(a,Math.round(Number(v)))):d
export const difficulties=['easy','standard','hell']
const worlds={
 campus:{
  foes:['夺命闹钟','午夜幽灵','巡考夜枭','终极教授'],curse:'走神发呆',field:'期末倒计时',
  lines:['点名 赖床 回笼觉','催交 拖延 焦虑','抽查 罚抄 红笔批注','随机点名 超纲压题 期末大题','附加题 答辩 通宵补考'],
  quote:'基础题到此为止，接下来全是超纲附加题！',relics:['二手机械键盘','学霸笔记','免早八假条'],
  events:[['深夜自习室','隔桌学长递来一份发黄的押题卷，要你帮他守夜。','接下夜班','只看重点','替他占座'],['天台上的猫','天台传来一声猫叫，它叼着一张校园卡。','追到楼顶','交换笔记','回宿舍休息']],
  gifts:['摸鱼蓄力','划掉错题','铃声反击','抢答','考前锦囊','交卷冲刺','满分笔记','小组协作']
 },
 xianxia:{
  foes:['守门石傀','赤炎剑修','九尾灵狐','执法长老'],curse:'心魔侵蚀',field:'丹火轮转',
  lines:['石拳 磐石 碎岩','流火 剑阵 破气','狐火 魅惑 灵袭','剑意威压 破防神识 万剑归宗','天劫 落雷 封山'],
  quote:'丹火将尽，你可接得住这一剑？',relics:['琉璃毒鼎','回春玉佩','护心丹印'],
  events:[['残炉夜火','山中传来药香，残炉里的丹火还差一味心头血。','以血炼丹','淬炼法器','卖掉灵药'],['灵泉试心','泉底压着一方玉印。取走它，寒气便会侵入经脉。','潜入寒潭','锤炼气息','饮一口泉水']],
  gifts:['灵蛇引','清心诀','玄火护体','以毒攻毒','封脉','紫府回元','草木皆兵','三昧真火']
 },
 cyberpunk:{
  foes:['巡逻蜂','重装壁虎','赤瞳追缉者','主脑·千眼'],curse:'信号干扰',field:'过载电网',
  lines:['电针 振翅 脉冲','磁轨炮 超载 锁定','猎杀协议 追踪 干扰波','能量场 扫描弱点 轨道重炮','天基轰炸 热熔弹 数据劫持'],
  quote:'投递权限已撤销。接下来，整座城市都会追捕你。',relics:['碳纤维护板','应急电容','超频芯片'],
  events:[['零点维修铺','技师能让你的引擎跑得更快，但他想抽走一部分生命电量。','接入电缆','改装引擎','送一单夜宵'],['无人回收站','失联的货箱里闪着蓝光。封锁倒计时已经开始。','强拆货箱','拆出零件','领取赏金']],
  gifts:['电磁回冲','脉冲刹车','偏转立场','跃迁','冷却协议','侧向撞击','扫频','镜像折返']
 },
 fantasy:{
  foes:['窃金地精','黑铁骑士','熔岩祭司','古龙王'],curse:'灰烬诅咒',field:'古堡残焰',
  lines:['割裂 偷袭 投掷','重剑 壁垒 冲锋','咒火 封印 灼烧','龙爪 震慑 吐息','焚城 龙息 烙印'],
  quote:'灰烬里才藏着我真正的名字。',relics:['暮色指环','狮鹫羽','荆棘勋章'],
  events:[['无名铁匠','熔炉快要熄灭了，铁匠在等一个敢把手伸进火里的人。','点燃炉火','重铸刀刃','搬运矿石'],['月光祭坛','穿过月光照亮的荆棘，祭坛上躺着一颗发光的宝石。','摘下宝石','研读石刻','向月光祈愿']],
  gifts:['流星坠','狮鹫之翼','漆黑斗篷','往日誓言','圣光祈祷','破灭冲击','星界漫游','静默咏唱']
 }
}
const effects={
 first_atk_plus:[3,'每回合首张攻击牌首段伤害 +3'],turn1_draw:[2,'每场起手多抽 2 张'],
 start_block:[8,'每场开战获得 8 盾'],hit_block:[5,'受伤后下回合获得 5 盾'],
 poison_plus:[1,'每次下毒额外 +1 层'],win_heal:[8,'每场胜利回复 8 生命'],
 retain_block:[.5,'下回合保留一半剩余护盾'],zero_cost_dmg:[4,'打出零费牌时额外造成 4 伤害'],
 every_4_combo:[4,'每回合每打出 4 张牌，抽 1 张并获得 4 盾'],energy_relic:[1,'每回合多 1 能量，少抽 1 张'],
 first_card_double:[2,'每场首张非限次牌结算两次'],thorns_hero:[4,'受攻击时反弹 4 伤害，先扣敌盾'],
 vuln_boost:[1.75,'攻击易伤敌人的伤害倍率提高至 1.75 倍'],gold_armor:[3,'开战时每 50 金提供 3 盾'],
 potion_belt:[1,'药水上限增至 3，立即获得一瓶随机药水']
}
const relicNames=['磨刀石','风羽','古铜镜','逆鳞','蛇牙','常青枝','不熄余烬','火花石','四叶结','过载核心','回声沙漏','荆棘甲','裂隙之眼','铸金鳞','炼金腰带']
function encounters(w){
 const choice=(action,label,info)=>({action,label,info})
 const list=[
  ['变异炉','炉口映出了两张旧牌的轮廓。',choice('mutate','投入两张基础牌','随机两张未升级的基础牌变为稀有牌')],
  ['命运硬币','一面刻着金山，一面刻着鲜血。',choice('coin','掷出硬币','各半概率获得金币翻倍和药水，或失去 8 生命并挑选遗物')],
  ['全员精炼','炉火尚旺，趁现在重铸整套装备。',choice('refine','付出 12 生命','升级所有基础攻击与防御牌')],
  ['禁忌交易','阴影中伸出两只手，每只手都握着一份礼物。',choice('trade','接受「'+w.curse+'」','永久加入一张干扰牌，连续挑选两件遗物')],
  ['复制镜','镜面浮现了你的整副牌。',choice('copy','挑选一张牌','复制所选牌，保留强化效果')],
  ['神秘炼金摊','摊主指了指两瓶颜色各异的药水。',choice('brew','支付 20 金','获得两瓶随机药水'),choice('rest','喝一碗热汤','免费回复 25% 生命')],
  ['失物招领','箱子底部压着一张收据。',choice('salvage','收下零钱','获得 35 金'),choice('distill','交换物资','获得一瓶随机药水')],
  ['遗忘之门','门后传来熟悉的声音，许诺让你卸下重担。',choice('forget','忘掉烦恼','删除一张永久干扰牌'),choice('rest','靠门小憩','回复 25% 生命')]
 ]
 return list.map(([title,desc,...choices])=>({id:'special_'+choices[0].action,kind:'special',title:w.field+' · '+title,desc,choices}))
}
const traits={thorns:[2,'荆棘 · 每段攻击反伤 2'],plated:[4,'铁甲 · 回合末 +4 盾'],enrage:[2,'激怒 · 每出 3 张牌攻击 +2'],curser:[2,'干扰 · 每 2 回合塞入干扰牌']}
const fields={tempo:'每过 3 回合，双方攻击 +1',ward:'偶数回合开始时双方获得 3 盾',rush:'每逢第 3 回合多获得 1 能量',mist:'每逢第 3 回合敌方中毒 +2'}
const tiers=['normal','strong','elite','boss']
const hp=[[38,48,46],[56,85,75],[74,110,98],[115,210,165]]
const atk=[[9,12,12],[11,20,18],[13,22,20],[14,27,16]]
const baseMoves=[['attack','attack_defend','attack'],['attack_defend','add_curse','attack'],['attack','debuff','attack_defend'],['attack_defend','attack_defend','attack','add_curse'],['charge','attack','attack_defend']]
function moves(list,i,labels,revision,second=false,bonus=0){
 const k=second?4:i
 const [a,limit,d]=atk[i]
 const b=i===3?22+bonus:limit
 const low=revision?5:a,high=revision?36:b
 const fallback=baseMoves[k]
 const source=Array.isArray(list)&&list.length?list.slice(0,4):fallback.map(type=>({type}))
 const result=source.map((m,j)=>{
   const type=['attack','attack_defend','add_curse','defend','buff','debuff',...(second?['charge']:[])].includes(m?.type)?m.type:'attack'
   const label=text(m?.label,j===3?'干扰':labels[j%3],7)
   if(type==='add_curse')return {type,label,value:1}
   if(type==='defend')return {type,label,value:num(m?.value,4,12,7)}
   if(type==='debuff')return {type,label,status:m?.status==='poison'?'poison':'vulnerable',value:num(m?.value,1,2,1)}
   if(type==='buff')return {type,label,value:num(m?.value,1,3,2)}
   const standard=i===3?(second?[22,21,20]:[20,19,22])[j%3]+bonus:null
   const value=num(m?.value,low,high,standard??Math.min(b,d+(j===2?2:0)))
   return {type,label,value,...(type==='attack_defend'?{block:num(m?.block,3,11,i===3?(second?9:10+j):4+i)}:{})}
 })
 if(!result.some(x=>x.type.startsWith('attack')))result.push({type:'attack',label:labels[1],value:d})
 if(second&&result[0].type!=='charge')result.unshift({type:'charge',value:b,label:labels[0]})
 for(const [j,m] of result.entries()){
   const next=result[(j+1)%result.length]
   if(!revision && m.value>=b && next.value>=b && next.type.startsWith('attack'))next.value=Math.max(a,b-2)
 }
 return result
}
export function makeEvent(input,def,index){
 const defaults=[
  {label:def[2],hpDelta:index%2?-8:-10,gainRelic:true},
  {label:def[3],upgradeCard:true,hpDelta:index%2?-6:0,upgrades:index%2?2:1},
  {label:def[4],hpDelta:6,goldDelta:32}
 ]
 const raw=Array.isArray(input?.choices)&&input.choices.length>=2?input.choices.slice(0,3):defaults
 const choices=raw.map((c,j)=>{
  const safe={label:text(c?.label,def[2+j],15),hpDelta:num(c?.hpDelta,-16,15,0),goldDelta:num(c?.goldDelta,-30,60,0),
   gainRelic:c?.gainRelic===true,upgradeCard:c?.upgradeCard===true,upgrades:num(c?.upgrades,1,2,1),potion:['heal','shield','energy'].includes(c?.potion)?c.potion:null}
  if(!safe.hpDelta&&!safe.goldDelta&&!safe.gainRelic&&!safe.upgradeCard&&!safe.potion)safe.goldDelta=32
  return safe
 })
 return {title:text(input?.title,def[0],18),desc:text(input?.desc,def[1],110),id:'evt_'+index,choices}
}
export function buildAdventure(raw,meta,revision){
 const w=worlds[meta.themeKey]
 const isV2=raw?.version>=2||raw?.stages?.length===4
 // Base encounters are shared across difficulties. Budget for extra energy and the
 // slower poison builds here, before difficulty scaling or editor adjustments.
 const type=Object.hasOwn(fields,raw?.fieldRule?.type)?raw.fieldRule.type:({campus:'tempo',xianxia:'mist',cyberpunk:'ward',fantasy:'rush'})[meta.themeKey]
 const school=meta.archetypeKey
 const [bossHp,bonus]=type==='mist'?[132,0]:
    type==='rush'&&['combo','shield'].includes(school)?[190,5]:
    school==='combo'?[180,3]:school==='poison'?[160,2]:[165,2]
 const stages=tiers.map((tier,i)=>{
   const src=raw?.stages?.[isV2?i:[0,1,-1,2][i]]||{}
   const [min,max,mid]=hp[i]
   const bossTrait={campus:'enrage',cyberpunk:'curser',fantasy:'enrage',xianxia:'plated'}[meta.themeKey]
   let traitType=Object.hasOwn(traits,src.trait?.type)?src.trait.type:['plated','enrage',meta.archetypeKey==='combo'?'curser':'thorns',bossTrait][i]
   if(i===3&&meta.archetypeKey==='combo'&&traitType==='thorns')traitType=bossTrait
   const [value,label]=traits[traitType]
   const name=text(src.name,w.foes[i],14)
   const s={stage:[1,2,3,8][i],tier,name,title:text(src.title,['前哨守卫','强敌','精英','首领'][i],14),icon:text(src.icon,tier,12),
      maxHp:num(isV2?src.maxHp:undefined,revision?18:min,revision?260:max,i===3?bossHp:mid),useCustomArt:i===3,
      trait:{type:traitType,value,label},imagePrompt:i===3?text(src.imagePrompt,name+'，压迫感十足的半身立绘',150):'',
      intents:moves(isV2?src.intents:null,i,w.lines[i].split(' '),revision,false,bonus)}
   if(i===3){
     const phase=src.phase2
     s.phase2={triggerRatio:num((phase?.triggerRatio??.5)*100,25,75,50)/100,quote:text(phase?.quote,w.quote,65),shield:num(phase?.shield,6,26,14),cleanseHalfPoison:phase?.cleanseHalfPoison!==false,
      intents:moves(phase?.intents,i,w.lines[4].split(' '),revision,true,bonus)}
   }
   return s
 })
 const keys={combo:['first_atk_plus','turn1_draw','win_heal'],poison:['poison_plus','win_heal','hit_block'],shield:['start_block','hit_block','first_atk_plus'],cycle:['turn1_draw','first_atk_plus','start_block']}[meta.archetypeKey]
 const used=new Set()
 const relics=keys.map((key,i)=>{
   const r=raw?.relics?.[i]
   const effect=[r?.effect,key,...keys].find(k=>Object.hasOwn(effects,k)&&!used.has(k))
   used.add(effect)
   return {id:'relic_'+i,name:text(r?.name,w.relics[i],14),effect,value:effects[effect][0],desc:effects[effect][1]}
 })
 for(const [i,[effect,[value,desc]]] of Object.entries(effects).entries()){
   if(!used.has(effect))relics.push({id:'relic_'+relics.length,name:relicNames[i],effect,value,desc})
 }
 const stories=Array.isArray(raw?.events)?raw.events.filter(ev=>ev?.kind!=='special').slice(0,4):[]
 const events=Array.from({length:Math.max(2,stories.length)},(_,i)=>makeEvent(stories[i],w.events[i%2],i))
 events.push(...encounters({...w,curse:text(raw?.curseCard?.name,w.curse,12)}).slice(0,10-events.length))
 const fieldRule={type,name:text(raw?.fieldRule?.name,w.field,12),desc:fields[type]}
 const endTurnDamage=num(raw?.curseCard?.endTurnDamage,0,5,meta.themeKey==='campus'?0:4)
 const curseCard={id:'curse_1',name:text(raw?.curseCard?.name,w.curse,12),cost:1,isCurse:true,once:true,endTurnDamage,effects:[],description:endTurnDamage?'回合末失去 '+endTurnDamage+' 血 · 1 费驱散':'占用手牌 · 1 费驱散'}
 return {version:3,difficulty:difficulties.includes(raw?.difficulty)?raw.difficulty:'standard',stages,relics,events,fieldRule,curseCard}
}

// Upgrade legacy decks once. A starter role belongs to one physical copy, independent of its illustration.
export function buildDeck(raw,meta){
 const input=Array.isArray(raw?.cards)?raw.cards.filter(Boolean):[]
 if(raw?.version>=2 && input.length>=12 && input.some(c=>c.role==='ace') && input.some(c=>c.role==='skill'))return input
 const w=worlds[meta.themeKey], school=meta.archetypeKey
 const defaults={
  combo:[[0,'damage',4,'draw',1],[1,'damage',4,'block',7],[0,'vulnerable',1,'damage',4],[1,'damage',5,'draw',1]],
  shield:[[1,'block',9,'draw',1],[1,'block',6,'damage',7],[0,'block',5,'draw',1],[1,'damage',7,'block',7]],
  poison:[[1,'poison',4,'block',4],[1,'damage',6,'poison',3],[0,'poison',2,'draw',1],[1,'poison',4,'damage',5]],
  cycle:[[0,'draw',2],[1,'damage',8,'draw',1],[0,'damage',4,'draw',1],[1,'damage',7,'draw',1,'energy',1]]
 }[school]
 const reserve=[[2,'damage',17,'draw',1],[1,'block',7,'heal',5],[1,'damage',8,'vulnerable',1],[1,'block',7,'damage',7],[0,'draw',1,'energy',1],[2,'damage',22]]
 const build=(i,values,name)=>{
   const [cost,...spec]=values
   return {id:'forge_'+i,name:name||w.gifts[i%w.gifts.length],cost,effects:Array.from({length:spec.length/2},(_,k)=>({type:spec[2*k],value:spec[2*k+1]}))}
 }
 const starters=input.filter(c=>c.rarity!=='reward'&&c.starterCount!==0)
 const ace=starters.find(c=>c.artSlot||c.rarity==='signature')
 const strike=starters.find(c=>c!==ace&&c.effects?.some(e=>e.type==='damage'))
 const guard=starters.find(c=>c!==strike&&c!==ace&&c.effects?.some(e=>e.type==='block'))
 const skill=starters.find(c=>![strike,guard,ace].includes(c))
 const deck=[strike||build(21,[1,'damage',8],'突击'),guard||build(22,[1,'block',7],'格挡'),skill||build(0,defaults[0]),ace||build(3,defaults[3])]
 for(let i=1;i<3;i++){
  const bonus=raw?.extraSkills?.[i-1]
  deck.push(bonus?.effects?.length?bonus:build(i,defaults[i]))
 }
 const rewards=input.filter(c=>c.rarity==='reward'||c.starterCount===0)
 while(rewards.length<6){
   const k=rewards.length
   rewards.push(build(k+10,reserve[k]))
 }
 const cards=[...deck,...rewards.slice(0,6)].map((c,i)=>({...c,starterCount:i<2?2:i<6?1:0,
   rarity:i===3?'signature':i>=6?'reward':'starter',role:i<2?'basic':i===3?'ace':i<6?'skill':'reward',artSlot:i===3?'card_1':i>=6?c.artSlot:null}))
 // Keep custom cards added in the V1 editor in addition to the eight-card opening deck.
 for(const c of starters){
   if(!deck.includes(c)&&cards.length<16)cards.push({...c,role:'skill',rarity:'starter',artSlot:null,starterCount:1})
 }
 const arts=cards.slice(6).filter(c=>c.artSlot)
 for(const c of cards.slice(6).reverse())if(c.rarity==='reward'&&!c.artSlot&&arts.length<2){c.artSlot='card_'+(arts.length+2);arts.push(c)}
 return cards
}
