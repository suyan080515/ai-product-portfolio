const dates={qilu:'2026.12',robocup:'2026.11',dexhand:'2026.11'};

export const person = {
  partTime:{
    name:'YouMind',role:'AI 产品海外运营与增长（兼职）',
    body:'面向海外用户策划 AI 产品功能演示，剪辑产品短视频，负责多渠道发布与增长。'
  },
  projects:[
    {id:'qilu',name:'栖麓',sub:'Android 校园助手',date:dates.qilu,role:'个人项目',link:'https://github.com/suyan080515/qilu/releases/tag/v1.0.2',action:'下载体验',
     body:'独立设计并发布校园助手，支持查课、记作业、找空教室。学生能在桌面查看下一节课和待办，也能直接问「明天什么时候有空？」'},
    {name:'RoboCup 备赛教学网站',date:dates.robocup,link:'https://github.com/suyan080515/suyan-learning-home',action:'查看项目',
     body:'为新队员整理 6 个学习区、47 节课。把练习、预期结果和排错提示放在同一页，方便队员自查。'},
    {name:'灵巧手竞赛',sub:'场景生成工具',date:dates.dexhand,body:'制作 3 套可调整的虚拟场地，省去每轮手动摆放道具的时间。队员可检查球体与底座是否重叠或越界。'},
    {name:'大脑课堂',sub:'AI 学习力训练平台',date:'2025–2026 学年',body:'项目根据测评结果推荐课程和练习。我参与梳理教师选课与调整训练的流程。团队获「挑战杯」大学生创业计划竞赛院级二等奖。'}
  ],
  campus:[
    ['机器人社团','参与招新和社团活动，向新成员介绍竞赛规则与入门练习。'],
    ['科技支教','在东安县第三小学支教 12 天，带学生用站位和动作演示二进制加法的进位。']
  ]
};