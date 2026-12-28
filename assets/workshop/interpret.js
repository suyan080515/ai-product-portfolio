import { prototypeRule, normalizeMechanic } from './rules.js';

// 只识别可预览的规则原型与每次出牌变化量，不把任意输入作为可执行代码。
export function interpret({ruleId,twist}) {
  const text=twist.trim()
  if(!text)return normalizeMechanic(prototypeRule(ruleId))
  const kind=/杂音|噪音|噪声/.test(text)?'noise':/压力/.test(text)?'stress':/寿命|年龄|岁|衰老/.test(text)?'age_burn':
    /热量|过热|过载|升温/.test(text)?'overheat':/理智/.test(text)?'sanity':/黄金|金币/.test(text)?'gold':null
  if(!kind)return null
  const r=prototypeRule(['noise','stress'].includes(kind)?'overheat':kind)
  if(kind==='noise'){
    Object.assign(r,{id:kind,name:'杂音',cardNames:['降噪','破音','调频'],triggers:[{on:'card_played',delta:7}]})
    Object.assign(r.scaling,{stat:'block_bonus',value:2,per:15})
    Object.assign(r.threshold,{damage:8,message:'耳机过载，杂音清零'})
  }
  if(kind==='stress')Object.assign(r,{id:kind,name:'压力',carryOver:true,cardNames:['课间小憩','极限冲刺','释放压力'],triggers:[{on:'card_played',delta:6},{on:'turn_end',delta:4}]})
  const gain=text.replace(/一岁/g,'1岁').match(/(?:出[^，。]{0,4}牌|打出[^，。]{0,3}牌)[^\d，。]{0,7}?(?<!满)(\d{1,3})(?!\d)/)
  if(gain && r.triggers.length)r.triggers[0].delta=Math.sign(r.triggers[0].delta)*Number(gain[1])
  return normalizeMechanic(r)
}
