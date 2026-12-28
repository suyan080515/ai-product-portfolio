/**
 * 创意选项元数据与 4 套经过调优的“画风锁（Style Lock）”
 * 保证同一款游戏里背景、主角、Boss、3 张王牌卡的笔触与色调高度一致。
 */

export const THEMES = {
  cyberpunk: {
    key: 'cyberpunk',
    name: '赛博霓虹都市',
    tagline: '雨夜摩天楼、黑客终端与失控无人机',
    example: '参照：《赛博朋克2077》街头黑客对决',
    palette: { primary: '#06b6d4', accent: '#f43f5e', surface: '#0f172a' }
  },
  fantasy: {
    key: 'fantasy',
    name: '异世界奇幻地牢',
    tagline: '勇者、古龙遗迹、圣剑与元素魔导',
    example: '参照：《杀戮尖塔》地牢冒险氛围',
    palette: { primary: '#8b5cf6', accent: '#f59e0b', surface: '#17132a' }
  },
  xianxia: {
    key: 'xianxia',
    name: '东方修仙秘境',
    tagline: '御剑破阵、丹炉炼气与宗门试炼',
    example: '参照：《弈仙牌》国风修仙对决',
    palette: { primary: '#10b981', accent: '#f59e0b', surface: '#0f1f1c' }
  },
  campus: {
    key: 'campus',
    name: '校园奇谈日常',
    tagline: '早八警报、通宵实验室与期末终极考官',
    example: '参照：轻喜剧奇幻校园冒险',
    palette: { primary: '#6366f1', accent: '#fb923c', surface: '#15182c' }
  }
}

export const ARCHETYPES = {
  combo: {
    key: 'combo',
    name: '连击爆发流',
    tagline: '低费多段连打 + 挂易伤，越打越疼',
    example: '爽点：一回合甩出 4 张快攻牌秒杀对手'
  },
  shield: {
    key: 'shield',
    name: '叠甲反伤流',
    tagline: '叠满护盾硬抗 Boss 大招，稳扎稳打反杀',
    example: '爽点：护盾拉满零掉血，反手一锤定音'
  },
  poison: {
    key: 'poison',
    name: '毒伤消耗流',
    tagline: '持续叠加毒素层数，每回合结束自动掉血',
    example: '爽点：看着 Boss 头顶 15 层剧毒慢慢融化'
  },
  cycle: {
    key: 'cycle',
    name: '抽牌循环流',
    tagline: '疯狂过牌 + 回复能量，每回合秀出长连招',
    example: '爽点：牌越打越多、费越用越爽'
  }
}

export const STYLE_LOCKS = {
  dark_ink: {
    key: 'dark_ink',
    name: '暗黑手绘厚涂',
    tagline: '哥特质感、强光影对比与史诗氛围',
    example: '视觉气质：《暗黑地牢》式手绘厚涂',
    swatch: ['#1e1b2e', '#d97706', '#dc2626'],
    prefix: '暗黑哥特手绘厚涂卡牌游戏原画风格，粗砺戏剧性笔触，强烈冷暖光影对比，深邃暗紫与鎏金配色，电影级质感，'
  },
  anime: {
    key: 'anime',
    name: '日系明快二次元',
    tagline: '赛璐璐清透线条、高饱和灵动角色',
    example: '视觉气质：日系精良卡牌手游立绘',
    swatch: ['#312e81', '#38bdf8', '#f472b6'],
    prefix: '精致日系二次元赛璐璐卡牌游戏插画风格，干净利落线稿，通透明快光影，高饱和协调配色，画面充满活力，'
  },
  pixel: {
    key: 'pixel',
    name: '复古像素风',
    tagline: '16-bit 精致点阵颗粒感，经典独立游戏味',
    example: '视觉气质：精致 16-bit 独立像素卡牌',
    swatch: ['#111827', '#22c55e', '#facc15'],
    prefix: '精致 16-bit 复古像素艺术游戏原画风格，清晰像素点阵纹理，高辨识度经典独立游戏色彩，干净像素构图，'
  },
  ink_wash: {
    key: 'ink_wash',
    name: '国风水墨工笔',
    tagline: '宣纸留白、泼墨写意与朱砂青绿点缀',
    example: '视觉气质：新国风水墨卡牌插画',
    swatch: ['#132a26', '#14b8a6', '#e11d48'],
    prefix: '新东方国风水墨工笔卡牌游戏原画风格，宣纸纹理与潇洒水墨晕染，青绿朱砂与金箔细节点缀，意境悠远，'
  }
}

export const IMAGE_HARD_SUFFIX =
  '。严禁出现任何文字、汉字、英文字母、数字、水印、对话框或游戏UI边框，构图居中主体清晰完整。'

export function buildLockedPrompt(styleKey, rawPrompt, slot) {
  const lock = STYLE_LOCKS[styleKey] || STYLE_LOCKS.anime
  const slotHint =
    slot === 'bg'
      ? '宽屏 16:9 战斗舞台场景背景，画面中下区域适当留白以突出前方角色，'
      : slot === 'hero' || slot === 'boss'
        ? '卡牌游戏角色半身战斗立绘，深色简洁氛围背景突出角色剪影，'
        : '卡牌核心技能特写插画，视觉冲击力强，构图饱满，'
  const reinforcement=styleKey==='pixel'?'严格 16-bit 复古像素点阵，人物与背景都用可见的方形像素、硬边阶梯轮廓及有限色板。禁止平滑渐变、厚涂、照片光影与 3D 渲染。':
    styleKey==='ink_wash'?'坚持东方水墨工笔与宣纸纹理，干湿墨色、飞白留白与青绿朱砂点染，禁止写实摄影、油画厚涂、3D 渲染。':''
  return `${reinforcement}${lock.prefix}${slotHint}${String(rawPrompt || '').trim()}${reinforcement}${IMAGE_HARD_SUFFIX}`
}
