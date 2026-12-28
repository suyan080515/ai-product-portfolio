import { normalizeMechanic, linkedCards, includeRuleLoot, balanceRuleEncounters } from './rules.js'
import { buildAdventure, buildDeck } from './adventure.js'
import { ARCHETYPES, STYLE_LOCKS, THEMES } from './styles.js'

const VALID_EFFECT_TYPES = new Set([
  'damage',
  'block',
  'poison',
  'vulnerable',
  'draw',
  'energy',
  'heal',
  'self_damage','meter','meter_damage','gold_damage'
])


const clamp = (n, min, max) => Math.max(min, Math.min(max, Math.round(Number(n) || min)))
const cleanStr = (v, fallback, maxLen = 60) => {
  const s = typeof v === 'string' ? v.trim().replace(/[<>]/g, '').replace(/\s+/g, ' ') : ''
  return (s || fallback).slice(0, maxLen)
}

function describeEffect(e) {
  switch (e.type) {
    case 'meter':return '计量 '+(e.value>0?'+':'')+e.value
    case 'meter_damage':return '按计量的 '+Math.round(100*e.ratio)+'% 造成伤害'+(e.consume?'，重置计量':'')
    case 'gold_damage':return '花 '+e.goldCost+' 金造成 '+e.value+' 伤害，钱不足时造成 6 伤害'
    case 'damage':
      return e.times && e.times > 1 ? `造成 ${e.value} 点伤害 ${e.times} 次` : `造成 ${e.value} 点伤害`
    case 'block':
      return `获得 ${e.value} 点护盾`
    case 'poison':
      return `施加 ${e.value} 层中毒`
    case 'vulnerable':
      return `施加 ${e.value} 回合易伤`
    case 'draw':
      return `抽 ${e.value} 张牌`
    case 'energy':
      return `获得 ${e.value} 点能量`
    case 'heal':
      return `回复 ${e.value} 点生命`
    case 'self_damage':
      return `自损 ${e.value} 点生命`
    default:
      return ''
  }
}

function effectPower(e) {
  switch (e.type) {
    case 'damage':
      return e.value * (e.times || 1)
    case 'block':
      return e.value * 0.95
    case 'poison':
      return e.value * 2.2
    case 'vulnerable':
      return e.value * 3.2
    case 'draw':
      return e.value * 3.5
    case 'energy':
      return e.value * 4.5
    case 'heal':
      return e.value * 1.4
    case 'self_damage':
      return -e.value * 0.9
    default:
      return 0
  }
}

function normalizeEffects(rawEffects, cost, notes, cardName,rule) {
  const list = Array.isArray(rawEffects) ? rawEffects : []
  const effects = []
  for (const raw of list.slice(0, 3)) {
    if (!raw || !VALID_EFFECT_TYPES.has(raw.type)) continue
    const e = { type: raw.type }
    if (['meter','meter_damage','gold_damage'].includes(e.type)) {
      if(!rule||effects.some(x=>x.type===e.type))continue
      if(e.type==='meter'){
        if(!Number.isFinite(raw.value)||!Math.round(raw.value))continue
        const maxStep=rule.threshold.effect==='instant_defeat'?(rule.threshold.at==='max'?12:36):36
        e.value=Math.min(maxStep,Math.max(rule.threshold.effect==='instant_defeat'&&rule.threshold.at==='min'?-12:-36,Math.round(raw.value)))
      }else if(e.type==='meter_damage'){
        if(rule.scaling.mode==='gold')continue
        e.ratio=Number.isFinite(raw.ratio)?Math.max(.05,Math.min(.5,raw.ratio)):.25
        e.consume=raw.consume===true
      }else{
        e.goldCost=clamp(raw.goldCost,10,60);e.value=clamp(raw.value,8,32)
      }
    } else if (e.type === 'damage') {
      e.times = clamp(raw.times || 1, 1, 4)
      e.value = clamp(raw.value, 2, e.times > 1 ? 10 : 24)
    } else if (e.type === 'block') {
      e.value = clamp(raw.value, 3, 22)
    } else if (e.type === 'poison') {
      e.value = clamp(raw.value, 2, 8)
    } else if (e.type === 'vulnerable') {
      e.value = clamp(raw.value, 1, 3)
    } else if (e.type === 'draw') {
      e.value = clamp(raw.value, 1, 3)
    } else if (e.type === 'energy') {
      e.value = clamp(raw.value, 1, 2)
    } else if (e.type === 'heal') {
      e.value = clamp(raw.value, 3, 14)
    } else if (e.type === 'self_damage') {
      e.value = clamp(raw.value, 2, 8)
    }
    effects.push(e)
  }

  if (!effects.length) {
    effects.push({ type: 'damage', times:1, value: Math.max(5, cost * 6 + 2) })
    notes.push(`卡牌「${cardName}」缺少合法效果，已补默认伤害`)
  }

  // Cost-to-power sanity cap (prevents broken 0-cost 999-damage cards)
  const utility = cost===0 && effects.some(e=>e.type==='draw'||e.type==='energy')
  const maxPower = utility ? 11.5 : [8.5, 13.5, 22, 30][cost]
  const power = () => effects.reduce((sum, e) => sum + effectPower(e), 0)
  const floor={damage:2,block:3,heal:3,poison:2,vulnerable:1,draw:1,energy:1}
  // Respect small rounding differences and reach a stable value in one pass.
  if (power() > maxPower+1) {
    while(power()>maxPower+1) {
      const candidate=effects.filter(e=>e.value>floor[e.type]).sort((a,b)=>effectPower(b)-effectPower(a))[0]
      if(candidate)candidate.value--
      else {
        const multi=effects.find(e=>e.type==='damage'&&e.times>1)
        if(multi)multi.times--
        else if(effects.length>1)effects.pop()
        else break
      }
    }
    notes.push(`卡牌「${cardName}」已按 ${cost} 费强度调整`)
  }
  return effects
}

export function validateAndBalanceGame(raw, fallbackChoices = {}, {revision=false} = {}) {
  const notes = []
  const themeKey = Object.hasOwn(THEMES,raw?.meta?.themeKey) ? raw.meta.themeKey : (Object.hasOwn(THEMES,fallbackChoices.themeKey) ? fallbackChoices.themeKey : 'fantasy')
  const archetypeKey = Object.hasOwn(ARCHETYPES,raw?.meta?.archetypeKey) ? raw.meta.archetypeKey : (Object.hasOwn(ARCHETYPES,fallbackChoices.archetypeKey) ? fallbackChoices.archetypeKey : 'combo')
  const styleKey = Object.hasOwn(STYLE_LOCKS,raw?.meta?.styleKey) ? raw.meta.styleKey : (Object.hasOwn(STYLE_LOCKS,fallbackChoices.styleKey) ? fallbackChoices.styleKey : 'anime')

  const defaultPalette = THEMES[themeKey].palette
  const hexOk = s => typeof s === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.trim())

  const meta = {
    title: cleanStr(raw?.meta?.title, `${THEMES[themeKey].name}·牌局`, 22),
    tagline: cleanStr(raw?.meta?.tagline, THEMES[themeKey].tagline, 42),
    themeKey,
    archetypeKey,
    styleKey,
    palette: {
      primary: hexOk(raw?.meta?.palette?.primary) ? raw.meta.palette.primary.trim() : defaultPalette.primary,
      accent: hexOk(raw?.meta?.palette?.accent) ? raw.meta.palette.accent.trim() : defaultPalette.accent,
      surface: hexOk(raw?.meta?.palette?.surface) ? raw.meta.palette.surface.trim() : defaultPalette.surface
    }
  }

  const rawHeroHp = Number(raw?.hero?.maxHp)
  const heroMaxHp = raw?.version>=2?clamp(rawHeroHp || 64, 58, 76):(archetypeKey==='cycle'?68:64)
  if (raw?.version>=2 && rawHeroHp && Math.abs(rawHeroHp - heroMaxHp) >= 4) {
    notes.push(`主角血量已校准至 ${heroMaxHp}（原 ${rawHeroHp}）`)
  }

  const hero = {
    name: cleanStr(raw?.hero?.name, '无名冒险者', 14),
    title: cleanStr(raw?.hero?.title, ARCHETYPES[archetypeKey].name, 18),
    maxHp: heroMaxHp,
    energyPerTurn: 3,
    imagePrompt: cleanStr(raw?.hero?.imagePrompt, `${meta.title}主角，充满决心的战斗半身立绘`, 120)
  }

  const adventure = buildAdventure(raw,meta,revision)
  const rule=normalizeMechanic(raw?.customMechanic,notes)
  const rawCards=buildDeck(raw,meta).filter(c=>!rule||!/^rule_[012]$/.test(c.id))
  if (!raw?.cards?.length || raw.cards.length < 4)notes.push('已补充初始攻防、特色卡和奖励')
  if ((raw?.stages||[]).length!==4)notes.push('已扩展为八层冒险')
  const usedIds = new Set()
  const artSlots = ['card_1', 'card_2', 'card_3']
  let assignedArt = 0

  const cards = []
  for (let i = 0; i < rawCards.length && cards.length < 16; i++) {
    const c = rawCards[i]
    if (!c) continue
    let id = cleanStr(c.id, `card_${i + 1}`, 24).replace(/[^a-zA-Z0-9_-]/g, '_')
    while (usedIds.has(id)) id = `${id}_${i}`
    usedIds.add(id)

    const name = cleanStr(c.name, `技能牌 ${i + 1}`, 12)
    const cost = clamp(c.cost ?? 1, 0, 3)
    const rarity = ['starter', 'signature', 'reward'].includes(c.rarity) ? c.rarity : (i < 4 ? 'starter' : 'reward')
    const starterCount = rarity === 'reward' ? 0 : clamp(c.starterCount ?? (rarity === 'signature' ? 1 : 2), 1, 4)
    const effects = normalizeEffects(c.effects, cost, notes, name,rule)
    const refunded=effects.filter(e=>e.type==='energy').reduce((n,e)=>n+e.value,0)
    const once = cost===0 || effects.some(e=>e.type==='heal') || (refunded>0 && refunded>=cost && effects.some(e=>e.type==='draw'))
    const description = effects.map(describeEffect).join('，') + (once ? '。本场限用一次' : '。')

    let artSlot = null
    if (assignedArt < 3 && (c.artSlot || rarity === 'signature')) {
      artSlot = artSlots[assignedArt++]
    }

    cards.push({
      id,
      name,
      cost,
      rarity,
      role:['basic','skill','ace','reward'].includes(c.role)?c.role:'skill',
      starterCount,
      artSlot,
      imagePrompt: artSlot ? cleanStr(c.imagePrompt, `${name}，${description}的华丽技能特写画面`, 110) : '',
      once, description,
      effects
    })
  }

  // Ensure at least 3 signature art cards if AI didn't tag enough
  for (const c of cards) {
    if (assignedArt >= 3) break
    if (!c.artSlot && c.rarity !== 'starter') {
      c.artSlot = artSlots[assignedArt++]
      c.imagePrompt = cleanStr(c.imagePrompt, `${c.name}，${c.description}的华丽技能特写`, 110)
    }
  }
  for (const c of cards) {
    if (assignedArt >= 3) break
    if (!c.artSlot) {
      c.artSlot = artSlots[assignedArt++]
      c.imagePrompt = cleanStr(c.imagePrompt, `${c.name}，${c.description}的技能特写`, 110)
    }
  }

  // Preserve deck size. A revision that removes the last attacking/defending starter gets a basic effect.
  for(const [i,types,required] of [[0,['damage','poison'],3],[1,['block','heal'],2]]){
    const count=cards.reduce((n,c)=>n+(c.effects.some(e=>types.includes(e.type))?c.starterCount:0),0)
    if(count>=required)continue
    const candidates=cards.filter(c=>c.starterCount&&!c.effects.some(e=>types.includes(e.type)))
    const card=candidates.find(c=>c.role==='basic'&&!c.effects.some(e=>['block','heal','damage','poison'].includes(e.type)))||
      candidates.find(c=>c.role==='skill')||candidates[0]
    if(!card)continue
    card.effects=[{type:types[0],value:7,...(i===0?{times:1}:{})}]
    card.description=describeEffect(card.effects[0])+'。'
    card.once=false
    notes.push('已补足牌库的基础攻防')
  }

  if(rule){
    const linked=linkedCards(rule)
    const reverse=rule.threshold.at==='min'?1:-1
    const safe=cards.some(c=>c.starterCount&&c.cost<=1&&c.effects.some(e=>e.type==='meter'&&e.value*reverse>=Math.round((rule.max-rule.min)*.18)))
    if(!safe&&!raw?.cards?.some?.(c=>c?.id==='rule_0'))notes.push('已补齐规则保命牌「'+linked[0].name+'」')
    for(const c of linked){
      const edit=revision&&raw.cards?.find?.(x=>x?.id===c.id)
      if(edit){
        c.cost=clamp(edit.cost,0,3)
        if(c.role==='control'){
          if(c.cost>1||edit.rarity==='reward')notes.push('规则保命牌保留在初始牌库，费用最多为 1')
          c.cost=Math.min(1,c.cost)
        }else if(edit.rarity==='starter'){
          c.rarity='starter'
          c.starterCount=1
        }
        if(edit.editedRuleEffects){
          const requested=normalizeEffects(edit.effects,c.cost,notes,c.name,rule)
          const safeControl=requested.some(e=>e.type==='meter'&&(rule.scaling.mode==='gold'?e.value>0:e.value*reverse>=Math.round((rule.max-rule.min)*.18)))
          if(c.role!=='control'||safeControl){
            c.effects=requested
            c.editedRuleEffects=true
          }else notes.push('保留「'+c.name+'」的回拉效果，避免失去保命手段')
        }
      }
      c.effects=normalizeEffects(c.effects,c.cost,notes,c.name,rule)
      c.once=c.once||c.cost===0||c.effects.some(e=>e.type==='heal')||c.effects.some(e=>e.type==='draw')&&c.effects.some(e=>e.type==='energy'&&e.value>=c.cost)
      c.description=c.effects.map(describeEffect).join('，')
      if(!safe||c.role!=='control'||raw?.cards?.some?.(x=>x?.id==='rule_0'))cards.push(c)
    }
    includeRuleLoot(adventure,rule)
    if(!revision&&raw?.version!==4)balanceRuleEncounters(adventure,rule,archetypeKey)
    adventure.customMechanic=rule
    adventure.version=4
  }
  const backgroundPrompt = cleanStr(
    raw?.backgroundPrompt,
    `${meta.title}的宽屏战斗舞台背景，氛围层次分明`,
    120
  )

  return {
    config: { meta, hero, ...adventure, backgroundPrompt, cards },
    balanceNotes: notes
  }
}
