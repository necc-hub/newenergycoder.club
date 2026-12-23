import { TeamMember } from '../types/translations';
import djiLogo from '@/image/sponsor/dji.svg?url';
import unitreeLogo from '@/image/sponsor/unitree.svg?url';
import citLogo from '@/assets/CIT_PV_Logo.png?url';

export type SponsorLevel = 'strategic' | 'gold' | 'silver' | 'bronze' | 'partner';

export interface SponsorSupport {
  item: string;
  quantity?: string;
}

/**
 * 赞助商的不可译元数据。可译字段（role/bio/tags/supports）在 zh.ts / en.ts 的 team.sponsors 中按 id 提供。
 * 这样可以为每个语言独立维护文案，避免中文公司名硬编码在常量里。
 */
export interface SponsorMeta {
  id: string;
  name: string;
  level: SponsorLevel;
  image?: string;
  website?: string;
}

export interface Sponsor extends TeamMember {
  level: SponsorLevel;
  supports: SponsorSupport[];
  website?: string;
}

export const maintainers: TeamMember[] = [
  {
    id: 'darrenpig',
    name: 'DarrenPig',
    role: '现任维护者 · Club Founder & BSP 嵌软工程师',
    bio: 'Renewable energy researcher with a focus on AI applications for energy optimization.',
    bioCollapsedByDefault: true,
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/DarrenPig.jpg',
    tags: ['AI', 'BSP', '嵌入式', 'ROBOCON', '能源监测', 'openEuler'],
    skills: [
  { name: 'AI', level: 92 },
  { name: 'BSP', level: 88 },
  { name: '嵌入式', level: 85 },
  { name: '能源监测', level: 90 }
    ],
    projects: [
  { id: '3', name: '20241201人形机器人主线', role: '项目发起人', url: '/whitepapers/NEC新能源开发者社区-机器人.pdf' },
  { id: '1', name: '20250319流体工作站', role: '技术负责人', url: 'https://github.com/Darrenpig/5-axis-fluid-workstation' }
    ],
    gitee: 'https://gitee.com/darrenpig',
    github: 'https://github.com/Darrenpig',
    bonjour: 'https://bonjour.bio/darrenpig',
    email: 'darrenpig@newenergycoder.club'
  },
  {
    id: 'lu-wangchun',
    name: '卢王淳',
    role: '现任维护者 · 项目管理',
    bio: '25RC 项管，参与机械与电控协作。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/卢王淳.jpg',
    tags: ['项目管理', '机械设计', '电控学习', 'ROBOCON', '团队协调', '25RC'],
    github: 'https://github.com/luwangchun'
  },
  {
    id: 'chong-yao',
    name: '崇瑶',
    role: '现任维护者 · 赛事领队',
    bio: '负责 NEC 赛事统筹与领队工作，牵头赛前组织、现场协调与赛后复盘。',
    roboconSeasons: [2025, 2026],
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/崇瑶.jpg',
    tags: ['赛事领队', '赛事统筹', '现场协调', '赛后复盘']
  },
  {
    id: 'huang-yi',
    name: '黄奕',
    role: '现任维护者 · 合规运营',
    bio: '负责赞助与商务合规对接，参与数据分析、数学建模等工作。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/黄奕.jpeg',
    tags: ['合规运营', '数据分析', '数学建模', '赞助对接', '商务合规']
  },
];

export const sigMaintainers: TeamMember[] = [
  {
    id: 'bi-weiting',
    name: '毕卫亭',
    role: 'SIG 维护者 · 机械 SIG',
    bio: 'NEC 机械组成员，参与机械图纸评审与场地搭建。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/毕卫亭.jpg',
    tags: ['机械 SIG', '机械设计', '图纸评审', '场地搭建']
  },
  {
    id: 'wei-wei',
    name: '魏卫',
    role: 'SIG 维护者 · 电控 SIG',
    bio: '野心大的半吊子全栈（不碰硬件版），负责电控方向。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/魏卫.jpg',
    tags: ['全栈开发', '电控 SIG', '嵌入式', '项目管理']
  },
  {
    id: 'guo-tongtong',
    name: '郭童童',
    role: 'SIG 维护者 · 视觉 SIG',
    bio: '专注于嵌入式、机器视觉与硬件研发，负责视觉方向。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/郭童童.jpg',
    tags: ['视觉 SIG', '嵌入式', '机器视觉', '硬件'],
    gitee: 'https://gitee.com/guo--tongtong'
  },
  {
    id: 'lu-yongjie',
    name: '卢永杰',
    role: 'SIG 维护者 · 视觉 SIG',
    bio: '目前专注算法部署优化及硬件底层逻辑协同设计，负责视觉方向。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/卢永杰-new.jpg',
    tags: ['视觉 SIG', '嵌入式开发', '运控算法', '算法部署', '协同设计', '算法优化'],
    github: 'https://github.com/luyongjie'
  },
];

export const earlyFounders: TeamMember[] = [
  {
    id: 'yin-tongchuang',
    name: '殷统创',
    role: '早期发起者 · Club Founder & BSP Expert',
    bio: '专注于AI在能源优化应用的可再生能源研究员。',
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/殷统创.jpg',
    tags: ['早期发起', 'AI', 'BSP', '能源优化', '可再生能源', '华为云AI'],
    skills: [
  { name: 'AI', level: 90 },
  { name: 'BSP', level: 95 },
  { name: '能源优化', level: 93 },
  { name: '华为云AI', level: 85 }
    ],
    projects: [
  { id: '1', name: '20250319流体工作站', role: 'BSP 顾问', url: 'https://github.com/Darrenpig/5-axis-fluid-workstation' },
  { id: '7', name: 'MICA混合关键系统验证', role: '系统验证', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/research-horizontal/mica-validation' }
    ],
    github: 'https://github.com/yintongchuang'
  },
  {
    id: 'xu-longyi',
    name: '许珑译',
    role: '早期发起者 · 机器人算法工程师',
    bio: '专注于机器人算法研发部署以及业务逻辑设计。',
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/许珑译.jpg',
    tags: ['早期发起', '机器人算法', 'ROBOCON', '人形机器人', '算法部署', 'ROS'],
    skills: [
  { name: '机器人算法', level: 94 },
  { name: 'ROS', level: 88 },
  { name: '算法部署', level: 90 },
  { name: 'ROBOCON', level: 86 }
    ],
    projects: [
  { id: '3', name: '20241201人形机器人主线', role: '算法负责人', url: '/whitepapers/NEC新能源开发者社区-机器人.pdf' },
  { id: '6', name: '人形机器人UMI低成本灵巧手', role: '算法部署', url: 'https://gitee.com/darrenpig/new_energy_coder_club/blob/master/projects/research-horizontal/dexterous-hand.md' }
    ],
    github: 'https://github.com/xulongyi'
  },
  {
    id: 'wen-zhiwei',
    name: '闻志伟（和尚）',
    role: '早期发起者 · 社区赞助者',
    bio: '做的比较杂，除了机械，其他基本都做。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/闻志伟.jpg',
    tags: ['早期发起', '技术赞助', '项目支持', '社区建设', '人才培养']
  },
  {
    // 唯一身份：早期发起者，曾短暂合并到贡献者组，现按团队结构放回 Early Founders
    id: 'zhang-wangwang',
    name: '张旺旺',
    role: '早期发起者 · 机器人运行时工程师',
    bio: '负责项目的核心技术攻坚，保障电控系统的稳定运行。',
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/张旺旺.png',
    tags: ['早期发起', '电控系统', '运行时', 'ROBOCON', '嵌入式', '系统稳定性'],
    skills: [
      { name: '电控系统', level: 93 },
      { name: '运行时', level: 91 },
      { name: '嵌入式', level: 87 },
      { name: '系统稳定性', level: 92 }
    ],
    projects: [
      { id: '3', name: '20241201人形机器人主线', role: '电控/运行时', url: '/whitepapers/NEC新能源开发者社区-机器人.pdf' },
      { id: '4', name: '20241115飞控通讯', role: '飞控通讯开发', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/robotics/飞控通讯' }
    ],
    github: 'https://github.com/zhangwangwang'
  },
];

export const developers: TeamMember[] = [
  {
    id: 'bian-leling',
    name: '卞乐凌',
    role: '嵌入式学习贡献者',
    bio: '嵌入式学习中',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/卞乐凌.jpg',
    tags: ['嵌入式学习', '开源贡献', '社区建设', 'STM32', '硬件开发'],
    github: 'https://github.com/bianleiling'
  },
  {
    id: 'sun-shirui',
    name: '孙诗睿',
    role: '贡献者',
    bio: '准备AIC',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/孙诗睿.jpeg',
    tags: ['嵌入式硬件', '单片机', 'AIC', '工业视觉', 'SIG', '硬件开发'],
    github: 'https://github.com/sunshirui'
  },
  { id: 'meng-jie', name: '孟洁', role: '嵌入式开发工程师', bio: '嵌入式开发工程师', image: 'https://cdn.newenergycoder.club/images/src/image/developers/孟洁.jpg' },
  { id: 'wen-yuting', name: '文钰婷', role: '嵌入式开发工程师', bio: '嵌入式开发工程师', image: 'https://cdn.newenergycoder.club/images/src/image/developers/文钰婷.JPEG' },
  { id: 'li-changchang', name: '李畅畅', role: '嵌入式开发工程师', bio: '电控，场地', image: 'https://cdn.newenergycoder.club/images/src/image/developers/李畅畅.jpg' },
  {
    id: 'li-shuo',
    name: '李硕',
    role: '硬件系统架构师',
    bio: '专注于硬件系统架构设计和技术选型，为项目提供技术指导。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developer/李硕.png',
    tags: ['系统架构', '技术选型', '分布式系统', '性能优化', '云原生', 'Kubernetes'],
    projects: [
      { id: '6', name: '人形机器人UMI低成本灵巧手', role: '硬件架构', url: 'https://gitee.com/darrenpig/new_energy_coder_club/blob/master/projects/research-horizontal/dexterous-hand.md' }
    ],
    github: 'https://github.com/lishuo'
  },
  { id: 'wang-yixi', name: '汪奕希', role: '视觉开发工程师', bio: '目前在视觉岗位', image: 'https://cdn.newenergycoder.club/images/src/image/developers/汪奕希.jpeg' },
  { id: 'wang-xinyi', name: '王欣怡', role: '嵌入式开发工程师', bio: '学习过51，32单片机以及sw建模', image: 'https://cdn.newenergycoder.club/images/src/image/developers/王欣怡.jpg' },
  {
    id: 'xia-wangxi',
    name: '夏汪禧',
    role: '仓库早期维护者',
    bio: '仓库早期维护者，2024-2025 期间深度参与基线工程与竞赛资料整理',
    roboconSeasons: [2024, 2025],
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/夏汪禧.jpeg',
    tags: ['仓库维护', '嵌入式', 'ROBOCON', '基线工程'],
    gitee: 'https://gitee.com/xia-wangxi'
  },
  {
    id: 'cai-ruijie',
    name: '蔡睿杰',
    role: '贡献者',
    bio: 'RC 排球机器人设计装配',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/蔡睿杰.jpg',
    tags: ['机械设计', '机器人', 'RC', '装配']
  },
  {
    id: 'ling-minfei',
    name: '凌敏菲',
    role: '贡献者',
    bio: '硬件组成员',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/凌敏菲.jpeg',
    tags: ['硬件组', '贡献者', 'NEC社区', '项目贡献']
  },
  {
    id: 'liu-yingqi',
    name: '刘英琪',
    role: '嵌入式开发工程师',
    bio: '专注于现代机器人技术栈，致力于构建高性能的机器人界面。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developer/刘英琪.png',
    tags: ['React', 'TypeScript', 'Vue', '前端架构', 'UI/UX', 'Vite'],
    github: 'https://github.com/liuyingqi'
  },
  {
    id: 'cui-zhengyang',
    name: '崔正阳',
    role: '开发者 · 赞助者',
    bio: '24年华为云iot大赛加入实验室，24RC全国机器人大赛正式接触机器人，25RC全程参与备赛 主要技能掌握为上位机控制，算法，仿真模型，',
    roboconSeasons: [2024, 2025],
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/崔正阳.jpg',
    tags: ['上位机控制', '算法开发', '仿真模型', 'ROBOCON', '华为云IoT', '机器人竞赛'],
    github: 'https://github.com/cuizhengyang'
  },
  {
    id: 'xiao-changting',
    name: '肖长婷',
    role: '视觉贡献者',
    bio: '做视觉',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/肖长婷.jpg',
    tags: ['视觉', '贡献者', 'NEC社区']
  },
  {
    id: 'jiang-chengjiao',
    name: '蒋骋娇',
    role: '机械组贡献者',
    bio: '绘图，采购，装配',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/蒋骋娇.jpeg',
    tags: ['机械设计', '绘图', '采购选型', '装配', '气动']
  },
  {
    id: 'hong-jiayue',
    name: '洪嘉悦',
    role: 'SIG 维护者 · 机械 SIG',
    bio: '机械设计制造，CURC2027 机构 SIG 机械组成员，牵头新人任务分配与任务认领。',
    roboconSeasons: [2027],
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/洪嘉悦.jpg',
    tags: ['机械设计', '机械制造', 'CURC2027', 'ROBOCON', '机械 SIG']
  },
  {
    id: 'xu-haiting',
    name: '徐海婷',
    role: 'SIG 维护者 · 运营 SIG（2025-2026）',
    bio: '2025-2026 赛季运营组 maintainer，前届由李一楠担任；同时负责财务流程与数据支撑。',
    roboconSeasons: [2025, 2026],
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/徐海婷.jpg',
    tags: ['运营 SIG', '财务管理', '预算控制', '风险防控', '数据分析', '流程优化', '成本管控']
  },
];

export const designers: TeamMember[] = [
  {
    id: 'xiux',
    name: 'Xiux',
    role: 'UI/UX设计师 & 仓库PM',
    bio: '专注于开发者体验设计和界面优化，为可持续仓库创造美观易用的界面。',
    image: 'https://cdn.newenergycoder.club/images/src/image/designer/xiux.jpg',
    tags: ['UI设计', 'UX设计', 'Figma', 'Sketch', '原型设计', '用户研究']
  },
  {
    id: 'ikkoooo',
    name: 'ikkOoOo',
    role: '工业/产品设计师',
    bio: '专注于创意设计和视觉表达，为项目提供独特的设计视角。',
    image: 'https://cdn.newenergycoder.club/images/src/image/designer/ikkOoOo.jpg',
    tags: ['创意设计', '视觉表达', '设计创新', '艺术指导', '品牌设计', '视觉传达']
  },
  {
    id: 'zhang-yanhao',
    name: '张岩皓',
    role: '摄影&数据可视化&设计师&运营博主',
    bio: '会摄影，学艺术设计，做漂亮餐',
    image: 'https://cdn.newenergycoder.club/images/src/image/designers/张岩皓.jpeg',
    imagePosition: 'left top',
    tags: ['摄影', '数据可视化', '艺术设计', '运营博主', '视觉传达', '内容创作']
  },
  {
    id: 'zhang-ruolu',
    name: '张若璐',
    role: '视觉设计师&财务分析师',
    bio: '专注于品牌落地和财务分析，为项目提供专业的财务视角可行性落地设计。',
    image: 'https://cdn.newenergycoder.club/images/src/image/designer/张若璐.jpg',
    tags: ['品牌设计', 'Power BI', 'Logo设计', '色彩搭配']
  },
  {
    id: 'li-yinan',
    name: '李一楠',
    role: '运营组维护者（2024-2025 届）',
    bio: '为NEC小队宣传以及主持，负责团队运营和对外宣传工作。',
    image: 'https://cdn.newenergycoder.club/images/src/image/designer/李一楠.jpg',
    tags: ['团队运营', '宣传策划', '活动主持', 'NEC小队', '对外联络', '品牌推广']
  },
  {
    id: 'li-xiang',
    name: '李想',
    role: 'UX设计师',
    bio: '一直在探索技术与设计边界的路上，以用户为中心，以体验为驱动。',
    image: 'https://cdn.newenergycoder.club/images/src/image/designer/李想.jpg',
    tags: ['UX设计', '用户体验', '设计思维', 'Figma', '用户旅程', '信息架构']
  },
  {
    id: 'wang-yanjun',
    name: '王彦君',
    role: '工业/产品设计师',
    bio: '致力于通过设计解决实际问题，以更开放的态度寻找更多可能性。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/王彦君.jpg',
    tags: ['工业设计', '产品设计', 'SolidWorks', 'Rhino', '3D建模', '材料工艺']
  },
  {
    id: 'wei-cairi',
    name: '韦彩日',
    role: '工业产品设计师',
    bio: '负责对接需求',
    image: 'https://cdn.newenergycoder.club/images/src/image/designers/韦彩日.jpeg',
    tags: ['工业设计', '产品设计', '需求对接', '设计解决方案', '用户体验', '产品规划']
  },
  { id: 'yin-shuyao', name: '印书瑶', role: '工业/产品设计师', bio: 'solidworks建模', image: 'https://cdn.newenergycoder.club/images/src/image/designers/印书瑶.jpg', tags: ['实习生'] },
  {
    id: 'han-qiran',
    name: '韩祺冉',
    role: '贡献者',
    bio: '数据分析师',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/韩祺冉.jpg',
    tags: ['数据分析', '数据处理', '统计分析', '数据可视化', '业务分析'],
    github: 'https://gitee.com/han-qiran'
  },
];

export const contributors: TeamMember[] = [
  {
    id: 'yan-wenying', name: '严文颖', role: '贡献者', bio: '数据库，运营', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/严文颖.jpg' },
  {
    id: 'yu-haoming',
    name: '余浩铭',
    role: '机器人日志运营编辑',
    bio: '专注于宣传和文字编辑，让NEC的每一份理念都能被看见',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/余浩铭.jpg',
    tags: ['文艺工作', '运营编辑', '宣传策划', '文字编辑', 'NEC理念', '内容创作'],
    github: 'https://github.com/yuhaoming'
  },
  {
    id: 'shan-guangzhi',
    name: '单广志',
    role: '嵌入式开发工程师',
    bio: '嵌入式开发工程师 机器人行业电控驱动开发以及硬件电路设计',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/单广志.JPEG',
    tags: ['嵌入式开发', '电控驱动', '硬件电路设计', '机器人', 'STM32', 'PCB设计'],
    avatarStyle: 'bilevel',
    projects: [
  { id: '2', name: '20250426星闪手柄', role: '电控驱动开发', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/星闪手柄' }
    ],
    github: 'https://github.com/shanguangzhi'
  },
  { id: 'wu-mengting', name: '吴梦婷', role: '贡献者', bio: '在做大创的汽车发动机初创项目', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/吴梦婷.jpg' },
  {
    id: 'wu-luobin',
    name: '吴洛斌',
    role: '开源贡献者&气动自动化专家',
    bio: '积极参与开源项目，为社区贡献代码商业化文档。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/吴洛斌.jpg',
    tags: ['气动自动化', '开源贡献', '工业控制', 'PLC', '自动化系统'],
    github: 'https://github.com/wuluobin'
  },
  {
    id: 'zhou-zhi',
    name: '周志',
    role: '全栈开发工程师',
    bio: '具备前后端开发能力，致力于端到端的解决方案开发。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developer/周志.png',
    tags: ['全栈开发', 'JavaScript', 'Python', 'React', 'Node.js', '项目管理'],
    projects: [
  { id: '5', name: 'NEC 横向项目', role: '全栈开发', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/research-horizontal' }
    ],
    github: 'https://github.com/zhouzhi'
  },
  {
    id: 'sun-rujie',
    name: '孙如婕',
    role: '灵巧手横向开发贡献者',
    bio: '灵巧手的横向开发',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/孙如婕.jpeg',
    tags: ['灵巧手开发', '横向开发', '技术创新', '开发支持', '项目贡献', '技术解决方案'],
    github: 'https://github.com/sunrujie'
  },
  { id: 'yue-tianjun', name: '岳添俊', role: 'C 语言贡献者', bio: 'c语言', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/岳添俊.jpg' },
  { id: 'zhuang-haojun', name: '庄皓钧', role: '机械结构设计贡献者', bio: '负责机械结构设计与装配', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/庄皓钧.jpg' },
  { id: 'xu-kang', name: '徐康', role: '3D打印与建模贡献者', bio: '3D打印，建模', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/徐康.jpg' },
  { id: 'zhu-liangying', name: '朱靓颖', role: '数据分析贡献者', bio: '数据预测，数据分析，数学建模', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/朱靓颖.jpeg' },
  { id: 'li-jiahan', name: '李嘉涵', role: '机械设计贡献者', bio: '获得过国家奖学金，会solidworks，CATIA等软件，目前在做大创', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/李嘉涵.jpg' },
  {
    id: 'yang-litao',
    name: '杨力涛',
    role: '星闪手柄开发工程师',
    bio: '做过星闪手柄，熟悉stm32+rtos 和c语言编程',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/杨力涛.JPG',
    tags: ['星闪手柄', 'STM32', 'RTOS', 'C语言', '嵌入式开发', '硬件控制'],
    avatarStyle: 'bilevel',
    projects: [
  { id: '2', name: '20250426星闪手柄', role: '核心开发', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/星闪手柄' }
    ],
    github: 'https://github.com/yanglitao'
  },
  {
    id: 'yang-caini',
    name: '杨彩妮',
    role: '贡献者',
    bio: 'AIC工业视觉',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/杨彩妮.jpg',
    tags: ['工业视觉', 'AIC', 'SIG', 'pre-sponsor', '视觉技术', '技术研究'],
    github: 'https://github.com/yangcaini'
  },
  {
    id: 'yang-xinhai',
    name: '杨鑫海',
    role: '开发者',
    bio: 'ardiuno，esp32等代码',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/杨鑫海.jpg',
    tags: ['Arduino', 'ESP32', '代码例程', '嵌入式开发', '物联网', '开发板'],
    avatarStyle: 'bilevel',
    github: 'https://github.com/yangxinhai'
  },
  { id: 'liang-xinlei', name: '梁新雷', role: '队员', bio: '毫无经验的一只小白', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/梁新雷.jpeg' },
  {
    id: 'yin-zihao',
    name: '殷子豪',
    role: '开发者 · 文艺工作者',
    bio: '运营宣传与文字编辑',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/殷子豪.jpeg',
    tags: ['运营宣传', '文字编辑', '内容创作', '团队传播', '文案策划', '品牌建设'],
    github: 'https://github.com/yinzihao'
  },
  {
    id: 'niu-liangxu',
    name: '牛良旭',
    role: 'DevOps电池管理工程师',
    bio: '负责项目的持续集成和部署，保障开发流程的高效运行。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developer/牛良旭.jpg',
    tags: ['DevOps', 'CI/CD', 'Docker', 'Kubernetes', 'GitHub Actions', '自动化部署'],
    projects: [
  { id: '7', name: 'MICA混合关键系统验证', role: 'DevOps/验证', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/research-horizontal/mica-validation' }
    ],
    github: 'https://github.com/niuliangxu'
  },
  {
    id: 'wang-yuhao',
    name: '王于豪',
    role: '成型组组长',
    bio: '调试3D打印机帮助团队打印物品',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/王于豪.jpg',
    tags: ['3D打印', '成型技术', '团队管理', '技术支持', '设备调试', '物品制作'],
    github: 'https://github.com/wangyuhao'
  },
  { id: 'wang-hao', name: '王浩', role: '贡献者', bio: 'FA、睿抗在职队员，熟练运用 SolidWorks', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/王浩.jpg' },
  { id: 'bai-yiming', name: '白逸鸣', role: '机器人竞赛贡献者', bio: 'RC 全国机器人大赛', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/白逸鸣.jpg' },
  {
    id: 'xu-zihan',
    name: '许子涵',
    role: '产品经理',
    bio: '负责产品规划和需求分析，推动项目向正确方向发展。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/许子涵.png',
    tags: ['产品规划', '需求分析', '用户研究', 'Axure', '原型设计', '数据分析'],
    github: 'https://github.com/xuzihan'
  },
  {
    id: 'zheng-shaokai',
    name: '郑绍恺',
    role: '算法竞赛选手',
    bio: '专注于算法研究以及最优化问题',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/郑邵凯.png',
    tags: ['算法研究', '最优化', '竞赛选手', '问题求解', '算法优化', '数学建模'],
    github: 'https://github.com/zhengshaokai'
  },
  {
    id: 'zheng-qinwen',
    name: '郑钦文',
    role: '机电一体化开发工程师',
    bio: '专注于机电设计开发，为用户提供优质的移动端体验。',
    image: 'https://cdn.newenergycoder.club/images/src/image/developer/郑钦文.jpg',
    tags: ['React Native', 'Flutter', 'iOS', 'Android', '移动端优化', '跨平台开发'],
    avatarStyle: 'bilevel',
    projects: [
  { id: '6', name: '人形机器人UMI低成本灵巧手', role: '机电一体化', url: 'https://gitee.com/darrenpig/new_energy_coder_club/blob/master/projects/research-horizontal/dexterous-hand.md' }
    ],
    github: 'https://github.com/zhengqinwen'
  },
  { id: 'lu-yuhao', name: '陆宇豪', role: '学生', bio: '读研', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/陆宇豪.jpeg' },
  { id: 'sun-wenyan', name: '孙雯艳', role: '工业/产品设计师', bio: '对机械方面了解较多，熟练sw建模参加过3d设计大赛和农业智能装备大赛，目前在准备机创赛，自学单片机', image: 'https://cdn.newenergycoder.club/images/src/image/designers/孙雯艳.jpg', tags: ['实习生'] },
  { id: 'huang-yuwen', name: '黄宇雯', role: '三维建模贡献者', bio: '运用三维建模软件进行机构设计、动画演示', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/黄宇雯.jpg' },
  {
    id: 'han-yitong',
    name: '韩依彤',
    role: '视觉贡献者',
    bio: '视觉',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/韩依彤.jpg',
    tags: ['视觉', '贡献者', 'NEC社区']
  },
  {
    id: 'lu-jiahao',
    name: '陆家豪',
    role: '排球队机械组',
    bio: '排球接球和发球的底盘设计。anasys仿真，edem颗粒，recurdyn',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/陆家豪.jpg',
    tags: ['机械设计', 'ROBOCON', '仿真', 'EDEM', 'RecurDyn']
  },
  {
    id: 'tan-huifang',
    name: '谭惠方',
    role: '贡献者',
    bio: 'NEC小白',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/谭惠方.jpg',
    tags: ['贡献者', 'NEC社区']
  },
  {
    id: 'xiang-jixin',
    name: '相积欣',
    role: '机械组贡献者',
    bio: 'RC小白 机械组成员',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/相积欣.jpg',
    tags: ['机械组', 'ROBOCON', '贡献者']
  },
  {
    id: 'zhang-chengjun',
    name: '张成俊',
    role: '排球机械师',
    bio: '具备绘图及拼装相关技能。',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/张成俊.jpg',
    tags: ['机械设计', '绘图', '装配', 'ROBOCON']
  },
  {
    id: 'shi-zhengqing',
    name: '史正清',
    role: '贡献者',
    bio: '大一，初步学习了solid work，对竞赛很有兴趣',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/史正清.jpeg',
    tags: ['SolidWorks', '机器人竞赛', '贡献者', 'NEC社区']
  },
  {
    id: 'liu-xiaoyu',
    name: '刘小榆',
    role: '贡献者',
    bio: 'AI agent skill 开源，基于 stm32 开发等',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/刘小榆.jpg',
    tags: ['AI Agent', 'STM32', '嵌入式', '开源', '实习生']
  },
  { id: 'gu-jiaxin', name: '顾佳欣', role: '贡献者', bio: '数据库与unity传导', image: 'https://cdn.newenergycoder.club/images/src/image/contributors/顾佳欣.jpg', tags: ['实习生'] },
  {
    id: 'peng-keying',
    name: '彭柯尹',
    role: '机械R1机器人开发者',
    bio: '画过图，拧过螺丝',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/彭柯尹.jpg',
    tags: ['新成员', '项目开发', '学习成长', 'Web开发', 'JavaScript', '团队协作'],
    avatarStyle: 'bilevel',
    projects: [
  { id: '3', name: '20241201人形机器人主线', role: '机械开发', url: '/whitepapers/NEC新能源开发者社区-机器人.pdf' }
    ],
    github: 'https://github.com/pengkeying'
  },
  { id: 'chen-chunlin', name: '陈春林', role: '视觉算法工程师', bio: '高二拿过奥林匹克化学广西赛区市级二等奖，RC27预备队员', image: 'https://cdn.newenergycoder.club/images/src/image/developers/陈春林.jpeg', roboconSeasons: [2027] },
];

// 赞助商元数据 —— 仅保留不可译字段。显示文案（role/bio/tags/supports）见 zh.ts / en.ts 中的 team.sponsors
export const sponsorMetas: SponsorMeta[] = [
  {
    id: 'cubemars',
    name: 'CubeMars',
    level: 'gold',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/CubeMars.png',
    website: 'https://www.cubemars.com/'
  },
  {
    id: 'gpufree',
    name: 'GPUfree',
    level: 'silver',
    image: 'https://cdn.newenergycoder.club/images/src/image/logo_GPU_Free.png',
    website: 'https://gpufree.org/'
  },
  {
    id: 'huaweicloud',
    name: 'Huawei Cloud (华为云)',
    level: 'silver',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/华为云.png',
    website: 'https://www.huaweicloud.com/'
  },
  {
    id: 'huayi',
    name: '华艺塑业',
    level: 'bronze',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/华艺塑业.png',
    website: 'https://m.tb.cn/h.7C6uKBnRQ1NxAMB'
  },
  {
    id: 'ospp',
    name: 'OSPP (开源之夏)',
    level: 'strategic',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/开源之夏Logo.png',
    website: 'https://summer-ospp.ac.cn/'
  },
  {
    id: 'cit-optoelectronics',
    name: '常州工学院光电工程学院',
    level: 'strategic',
    image: citLogo,
    website: 'https://www.cit.edu.cn/'
  },
  {
    id: 'manifold',
    name: 'Manifold Tech (留形科技)',
    level: 'gold',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/留形科技.png',
    website: 'https://www.manifoldtech.cn/'
  },
  {
    id: 'oshwhub',
    name: '嘉立创 JLC · OSHWHUB (立创开源硬件平台)',
    level: 'gold',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/立创开源广场.png',
    website: 'https://oshwhub.com/explore'
  },
  {
    id: 'myactuator',
    name: '脉塔智能',
    level: 'silver',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/脉塔智能.png',
    website: '#'
  },
  {
    id: 'radish',
    name: '萝卜小酱',
    level: 'silver',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/萝卜小酱.png',
    website: '#'
  },
  // 以下为 2026-12 整理的往期赞助记录：材料明确区分「已签协议 / 实物有据 / 申请接触中」。
  // 大疆与宇树归入银牌/铜牌分组展示，维拉等洽谈方保留在 partner 跟踪；具体支持明细以卡片与证据记录为准。
  {
    id: 'amass',
    name: '艾迈斯 Amass',
    level: 'silver',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/Amass.png',
    website: 'https://www.china-amass.com/'
  },
  {
    id: 'ebaina',
    name: '易百纳 EBaina',
    level: 'partner',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/易百纳.png',
    website: 'https://www.ebaina.com/'
  },
  {
    id: 'benq',
    name: '明基 BenQ',
    level: 'partner',
    image: 'https://cdn.newenergycoder.club/images/src/image/sponsor/benq-logo.png',
    website: 'https://www.benq.com.cn/'
  },
  {
    id: 'dji',
    name: '大疆 DJI',
    level: 'silver',
    image: djiLogo,
    website: 'https://www.dji.com/cn'
  },
  {
    id: 'unitree',
    name: '宇树 Unitree（接触中）',
    level: 'silver',
    image: unitreeLogo,
    website: 'https://www.unitree.com/cn/'
  },
  {
    id: 'wera',
    name: 'Wera 维拉工具（洽谈中）',
    level: 'partner',
    website: 'https://www.wera.de/'
  },
  {
    id: 'rt-thread',
    name: 'RT-Thread',
    level: 'partner',
    website: 'https://www.rt-thread.org/'
  },
];

// 兼容旧代码：保留 sponsors 名称但标记废弃，引导使用 t.team.sponsors
// 新的 TeamPage 通过 mergeSponsors(t.team.sponsors, sponsorMetas) 合并出完整数据
/** @deprecated 改用 zh.ts/en.ts 中的 team.sponsors 配合 sponsorMetas */
export const sponsors: Sponsor[] = sponsorMetas.map(meta => ({
  id: meta.id,
  name: meta.name,
  role: '',
  bio: '',
  image: meta.image ?? '',
  level: meta.level,
  supports: [],
  website: meta.website,
}));

// NEC Home GIF 资源引用