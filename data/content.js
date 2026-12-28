const dates={qilu:'2026.12',cardforge:'2026.12',robocup:'2026.11',dexhand:'2026.11'};

export const person = {
  name:'李智博', phone:'19570128289', email:'1846882094@qq.com', github:'https://github.com/suyan080515',
  partTime:{
    name:'YouMind',role:'AI 产品海外运营与增长（兼职）',
    body:'负责海外平台产品短视频剪辑、功能演示策划与多渠道发布增长。|积累面向海外用户的 AI 产品表达与内容转化经验。'
  },
  projects:[
    {name:'CardForge',sub:'零门槛卡牌创作工坊',date:dates.cardforge,role:'个人作品',link:'demo.html',action:'试玩作品',
     body:'独立设计并上线零门槛卡牌创作工坊。|一句话生成规则、插画与卡组，开局后可对话加牌。V5.1 提供 4 个离线样局。'},
    {name:'Kimi 浏览器助手体验报告',date:'',link:'kimi-report.html',action:'查看报告',
     body:'围绕学生查论文、找网课、查开源项目等高频场景录制实操视频。|实测 7 个网站，制作跨页续录、运行前确认、可变条件选择 3 个交互原型。'},
    {id:'qilu',name:'栖麓',sub:'Android 校园助手',date:dates.qilu,role:'个人项目',link:'https://github.com/suyan080515/qilu/releases/tag/v1.0.2',action:'下载体验',
     body:'独立完成从想法到打包发布，解决查课、记作业、找空教室等校园高频需求。|桌面上能看下一节课和待办，也能直接问「明天什么时候有空？」'},
    {name:'RoboCup 备赛教学网站',date:dates.robocup,link:'https://github.com/suyan080515/suyan-learning-home',action:'查看项目',
     body:'新队员第一次训练，常常不知道自己做对了没有。|我把练习、预期结果和排错提示放在同一页，整理了 6 个学习区、47 节课。'},
    {name:'灵巧手竞赛',sub:'场景生成工具',date:dates.dexhand,body:'为了省去每轮手动摆放道具的时间，我做了 3 套可调整的虚拟场地。|队员改完尺寸和位置就能检查球体与底座是否重叠或越界。'},
    {name:'大脑课堂',sub:'AI 学习力训练平台',date:'2025–2026 学年',body:'项目根据测评结果推荐课程和练习。我参与梳理教师选课与调整训练的流程。|团队获「挑战杯」大学生创业计划竞赛院级二等奖。'}
  ],
  campus:[
    ['机器人社团','参与招新和社团活动，向新成员介绍竞赛规则与入门练习。'],
    ['科技支教','在东安县第三小学支教 12 天，带学生用站位和动作演示二进制加法的进位。']
  ]
};