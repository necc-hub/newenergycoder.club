/**
 * NEC 官网「活动」页数据（/events）。
 *
 * 数据原则（与 src/data/engineeringRecord.ts 一致）：
 * - 只收录有公开出处或群内可核验记录的活动；不编造名次、人数与日期。
 * - 2026 赛季条目依据主赛群「26常工院NEC-RC主赛」2026-05～08 记录、
 *   站内 ROBOCON 2026 参赛指南（public/docs/events/robocon-2026.md）与
 *   画廊素材整理；财务类群内信息不对外发布。
 * - 图片优先站内画廊素材；赛季仓链接指向 NEC 开源仓库真实目录。
 * - 新增条目时把依据写进下方注释，过期活动把 status 改为 'past' 而不是删除。
 */

export type EventCategory = 'all' | 'workshop' | 'hackathon' | 'seminar' | 'competition' | 'networking' | 'culture'
export type EventStatus = 'upcoming' | 'past'

export interface NecEvent {
  id: string
  title: string
  description: string
  image: string
  category: Exclude<EventCategory, 'all'>
  date: string
  time: string
  location: string
  participants: number
  maxParticipants?: number
  status: EventStatus
  registrationUrl?: string
  detailsUrl?: string
}

const RC2026_COVER =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2026_materials/%E7%B4%A0%E6%9D%90%E5%8C%85/0137e3b8ccc4dda2249fb7b4be93d5f5.jpg'
const RC2026_VENUE =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2026_venue/RC2026-venue-01.jpg'
const RC2025_COVER =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2025_official/0H1A4837-opq3795921227.jpg'
const RC2024_COVER =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2024_official/2024RC%203MB%2B%20%E7%B4%A0%E6%9D%90/1004668797205145.jpg'
const RC2025_ICLOUD =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2025_icloud/097a9e4cdbb1576c040f6c1ff553a68c.jpg'

export const necEvents: NecEvent[] = [
  // 依据：主赛群 2026-08-06 启动会通知（27 赛季总结 + 新规则介绍 + 分组梳理）
  {
    id: 'nec-27-season-kickoff',
    title: 'NEC 27 赛季启动会（线上）',
    description:
      '复盘 25–26 赛季，介绍新赛季规则并梳理机械、电控、视觉与运营各组分工。活动日常从这里重新开始，欢迎跨组同学旁听认领课题。',
    image: RC2026_VENUE,
    category: 'seminar',
    date: '2026-08-06',
    time: '20:30 - 21:00',
    location: '腾讯会议（线上）',
    participants: 0,
    status: 'past',
    detailsUrl: '/timeline',
  },
  // 依据：ROBOCON 2026 参赛指南 + 主赛群 2026-07-16「武林探秘 16 进 8」赛程动态；结果以组委会公布为准，此处不写名次
  {
    id: 'robocon-2026-finals',
    title: 'ROBOCON 2026「武林探秘」国赛 · 南理工江阴',
    description:
      '第 25 届全国大学生机器人大赛 ROBOCON 暨 ABU ROBOCON 2026 国内选拔赛。NEC 携 R1/R2 双车与机器人排球队伍出征江阴，完整经历报到、检录、场地适应与封箱返程全流程。',
    image: RC2026_COVER,
    category: 'competition',
    date: '2026-07-09',
    time: '赛程 7 月 9 日 - 7 月 15 日',
    location: '南京理工大学（江阴校区）赛场',
    participants: 0,
    status: 'past',
    detailsUrl: '/docs/events/robocon-2026',
  },
  // 依据：主赛群 2026-07-17 返程日程（青年工程师交流会、下午封箱装车、官方合照）
  {
    id: 'robocon-2026-youth-exchange',
    title: '青年工程师交流会与返程装车日',
    description:
      '完赛当日上午休整观赛、与各参赛队技术交流，下午封箱装车返常州；赛场外墙完成全队合照，晚间与友校互赠周边、记录交换瞬间。',
    image: RC2026_VENUE,
    category: 'networking',
    date: '2026-07-17',
    time: '上午交流 · 下午封箱装车',
    location: '南京理工大学（江阴校区）赛场',
    participants: 0,
    status: 'past',
    detailsUrl: '/gallery',
  },
  // 依据：主赛群 2026-06-27 赛季队服预定与 R2 状态同步、2026-06-28 南理工住宿登记
  {
    id: 'nec-2026-team-kit',
    title: '赛季队服定版与出征住宿登记',
    description:
      '赛季队服效果定版开启预定，R2 底盘电机座与 X 连接件同步推进；同步完成南理工赛期住宿人数登记与床位费用收集，为出征做最后准备。',
    image: RC2026_COVER,
    category: 'workshop',
    date: '2026-06-27',
    time: '2026 年 6 月底',
    location: '玉衡楼 A416 实验室',
    participants: 0,
    status: 'past',
    detailsUrl: '/team',
  },
  // 依据：主赛群 2026-05-30 台架测试、R2 测试与越南赛直播观摩记录；不写未公布名次
  {
    id: 'nec-2026-bench-test',
    title: '台架测试与越南赛观摩复盘',
    description:
      'R2 整车台架测试与联轴器等结构件故障排查，场边同步观看越南赛直播——63 秒全得分的高强度对抗，成为全队复盘速度与可靠性的参考样板。',
    image: RC2026_COVER,
    category: 'workshop',
    date: '2026-05-30',
    time: '2026 年 5 月 30 日',
    location: '玉衡楼 A416 实验室',
    participants: 0,
    status: 'past',
    detailsUrl: '/docs/events/robocon-2026',
  },
  // 依据：nec-wechat-sync 记录（中期材料 2026-04-20 提交、友校贺电、雕刻机 RU 板材切割）
  {
    id: 'robocon-2026-midterm',
    title: 'ROBOCON 2026 中期检测冲刺',
    description:
      '中期检测截止前完成主赛与机器人排球材料提交：SMT 贴片准备、R1 板材激光切割、整车测试与友校贺电视频收集，4 月 20 日晚正式提交并合照留念。',
    image: RC2026_VENUE,
    category: 'competition',
    date: '2026-04-20',
    time: '截止 23:59',
    location: '玉衡楼 A416 实验室',
    participants: 0,
    status: 'past',
    detailsUrl: '/timeline',
  },
  // 依据：主赛群 2026-01-22 建群、2026-03-01 开工、雕刻机与考勤制度记录
  {
    id: 'robocon-2026-kickoff',
    title: '2026 赛季开工：建群、雕刻机培训与考勤建立',
    description:
      '1 月主赛群建群启动报名，3 月正式开工：激光雕刻机实操培训、R1 板材切割与线下签到考勤机制同步建立，团队进入备赛节奏。',
    image: RC2026_VENUE,
    category: 'workshop',
    date: '2026-03-01',
    time: '2026 年 3 月开工',
    location: '玉衡楼 A416 实验室',
    participants: 0,
    status: 'past',
    detailsUrl: '/timeline',
  },
  // 依据：工程履历时间线 2025 赛季条目（STEP 图纸、M8010 驱动、赛季仓）
  {
    id: 'robocon-2025-season',
    title: 'ROBOCON 2025 赛季工程回顾',
    description:
      '2025 赛季形成机械、电控、视觉、运营四线协同的完整资产：机械 STEP 图纸、气动选型与控制原理、Unitree M8010 驱动与赛季仓持续开放。',
    image: RC2025_COVER,
    category: 'competition',
    date: '2025-07-15',
    time: '2025 赛季',
    location: '赛季仓持续开放',
    participants: 0,
    status: 'past',
    detailsUrl: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/2025-robocon',
  },
  // 依据：工程履历时间线 2024 赛季条目（按赛季工程目录模板）
  {
    id: 'robocon-2024-season',
    title: 'ROBOCON 2024 赛季：按赛季归档的起点',
    description:
      '建立按赛季组织的工程目录，沉淀电控代码、预算表与赛场素材；2024 赛季资料至今仍在仓库中，并作为新赛季的结构模板复用。',
    image: RC2025_COVER,
    category: 'competition',
    date: '2024-07-15',
    time: '2024 赛季',
    location: '赛季仓持续开放',
    participants: 0,
    status: 'past',
    detailsUrl: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/2024-robocon',
  },
  // 以下条目依据 NEC 微信大群「2026NEC仓库开发交流群」记录（2025-03 ~ 2026-12，成员约 188 人）
  // 依据：大群 2025-04-10 东一门合照通知与 20:00 材料提交确认、2025-04-30 中期检查通过消息
  {
    id: 'robocon-2025-midterm-photo',
    title: '2025 ROBOCON 中期检查冲刺与东一门全员合照',
    description:
      '中期检查前一周在玉衡楼 A416 连续调试与录制视频，4 月 10 日中午全员在东一门拍摄合照，当晚提交中期检测材料；4 月 30 日官方公布中期检查通过、队伍取得参赛资格。',
    image: RC2025_COVER,
    category: 'competition',
    date: '2025-04-10',
    time: '12:30 合照 · 20:00 材料提交',
    location: '东一门 / 玉衡楼 A416',
    participants: 0,
    status: 'past',
    detailsUrl: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/2025-robocon',
  },
  // 依据：大群 2025-08-13 飞书会议邀请与「仓库例会」通知
  {
    id: 'nec-2025-summer-meeting',
    title: 'NEC 2025 暑期线上仓库例会',
    description:
      '暑假期间保持仓库开发与开源协作节奏，通过飞书线上例会同步各仓库进展、讨论下一阶段计划。',
    image: RC2025_ICLOUD,
    category: 'seminar',
    date: '2025-08-13',
    time: '10:30 左右',
    location: '线上（飞书会议）',
    participants: 0,
    status: 'past',
  },
  // 依据：大群 2025-10-29 通知「25-26 第一次线下工作会议」
  {
    id: 'nec-2526-first-meeting',
    title: '25-26 赛季第一次线下工作会议',
    description:
      '召开 25-26 赛季第一次线下工作会议，议题包括 26 赛季规划、招商方案、队长选拔、仓库运营情况与考核方案确认。',
    image: RC2024_COVER,
    category: 'seminar',
    date: '2025-10-30',
    time: '21:00 - 21:30',
    location: '玉衡楼 A416',
    participants: 0,
    status: 'past',
  },
  // 依据：大群 2025-12-31「NEC年度唠嗑开始啦」「恢复NEC传统」及红包接力消息
  {
    id: 'nec-2025-nye-chat',
    title: 'NEC 年度唠嗑与跨年红包传统',
    description:
      '跨年夜开启「NEC 年度唠嗑」，大家线上回顾一年的趣事；按老传统在群里发红包，手气最佳者接力发红包，成为每年保留节目。',
    image: RC2025_COVER,
    category: 'culture',
    date: '2025-12-31',
    time: '19:55 - 23:59',
    location: '线上（NEC 大群）',
    participants: 0,
    status: 'past',
  },
  // 依据：大群 2026-01-01「NEC新年A416活动--元旦特辑」「梅花林1.0」
  {
    id: 'nec-2026-ny-a416',
    title: 'NEC 新年 A416 活动 · 元旦特辑',
    description:
      '元旦当天在玉衡楼 A416 搭场地开展新年活动，成员一起拆装 R1、布置场地并发布「梅花林 1.0」，用动手实践开启新的一年。',
    image: RC2026_COVER,
    category: 'culture',
    date: '2026-01-01',
    time: '18:56 - 21:00',
    location: '玉衡楼 A416',
    participants: 0,
    status: 'past',
  },
  // 依据：大群 2026-01-14 宣传小分队招募、2026-02-07 宣传账号投票、2026-02-09 备战 vlog
  {
    id: 'nec-promo-team-launch',
    title: 'NEC 宣传小分队与宣传矩阵启动',
    description:
      '开放招募 NEC 宣传小分队并组织线上技术分享；启动 B 站、小红书、公众号、Bonjour 等宣传账号建设投票，发布《机队日常——常州工 NEC 战队备战 vlog》。',
    image: RC2025_COVER,
    category: 'culture',
    date: '2026-02-07',
    time: '12:14',
    location: '线上（NEC 大群）',
    participants: 0,
    status: 'past',
  },
  // 依据：大群 2026-02-16 除夕「RC干饭群跨年闲聊」「RC干饭群-干饭年会」
  {
    id: 'nec-2026-rc-food-party',
    title: 'RC 干饭群 · 干饭年会',
    description:
      '除夕当晚 RC 干饭群开启「干饭年会」跨年闲聊，大家晒年夜饭、抢红包、互道新年祝福，延续 NEC 的干饭与唠嗑文化。',
    image: RC2025_ICLOUD,
    category: 'culture',
    date: '2026-02-16',
    time: '18:00 - 23:00',
    location: '线上（RC 干饭群）',
    participants: 0,
    status: 'past',
  },
  // 依据：大群 2026-05-21 中期检查结果链接、2026-05-22「A416国赛备赛版」
  {
    id: 'nec-2026-finals-prep',
    title: '2026 ROBOCON 中期结果公布与国赛备赛启动',
    description:
      '5 月 21 日全国大学生机器人大赛 ROBOCON 中期检查结果公布，次日团队在群内同步开启 A416 国赛备赛版，进入国赛冲刺阶段。',
    image: RC2026_COVER,
    category: 'competition',
    date: '2026-05-22',
    time: '20:03',
    location: '玉衡楼 A416',
    participants: 0,
    status: 'past',
    detailsUrl: '/docs/events/robocon-2026',
  },
  // 依据：大群 2026-05-22 开启招募、2026-06-11 NEC 公众号招新推文
  {
    id: 'nec-2627-recruitment',
    title: 'NEC 26-27 赛季战队招新',
    description:
      '5 月 22 日启动 26-27 赛季招募，6 月 11 日 NEC 公众号发布《常州工 NEC | RC 26-27 赛季战队招新》推文，面向全校招募机械、电控、视觉与运营新成员。',
    image: RC2025_ICLOUD,
    category: 'networking',
    date: '2026-06-11',
    time: '10:00 推文发布',
    location: '线上（NEC 公众号）',
    participants: 0,
    status: 'past',
    detailsUrl: '/join',
  },
  // 依据：大群 2026-07-07 文档站开源链接、2026-07-10 开源之夏 2026 启动
  {
    id: 'nec-docs-opensource-2026',
    title: 'NEC 文档站开源与开源之夏 2026',
    description:
      '7 月 7 日 NEC 文档站 docs.newenergycoder.club 开源，7 月 10 日团队关注开源之夏 2026 启动，持续把仓库资料与开发经验回馈开源社区。',
    image: RC2024_COVER,
    category: 'workshop',
    date: '2026-07-10',
    time: '16:56',
    location: '线上（docs.newenergycoder.club）',
    participants: 0,
    status: 'past',
    detailsUrl: 'https://docs.newenergycoder.club/',
  },
  // 依据：预备群 2026-08-23 分享《女娲补天竞技赛规则V0.docx》与 ABU 2027 规则视频；2026-09-02 官方赛务助手发布规则 V0 并征集意见
  {
    id: 'robocon-2027-rule-study',
    title: '2027 赛季 ROBOCON「女娲补天」规则研读',
    description:
      '第 26 届全国大学生机器人大赛「女娲补天」竞技赛规则 V0 已发布并公开征集问题与修改建议。团队围绕国内赛 V0 规则与 ABU ROBOCON 2027 国际赛规则开展组内研读、方案讨论与技术预研。',
    image: RC2026_VENUE,
    category: 'competition',
    date: '2026-12-23',
    time: '规则 V0 研读 · 持续推进',
    location: '线上 / 玉衡楼 A416',
    participants: 0,
    status: 'upcoming',
    detailsUrl: 'https://www.bilibili.com/video/BV1Wk8b6wEp3/',
  },
  // 依据：CURC2027ROBOCON/README.md「赛季目标」表（机械/电控/视觉/运营基线验收标准，状态随版本文件链接更新）与 2026-11 仓库提交
  {
    id: 'robocon-2027-baseline',
    title: 'CURC 2027 四线 SIG 工程基线建设',
    description:
      '按赛季仓基线验收表推进机械（装配版本、图纸、BOM）、电控（硬件清单、固件版本、烧录说明）、视觉（依赖与最小推理 Demo）、运营（赛务清单、素材与授权索引）基线沉淀，正式竞赛目标待 27 赛季规划会议确认。',
    image: RC2026_COVER,
    category: 'workshop',
    date: '2026-12-23',
    time: '进行中 · 按基线验收表推进',
    location: 'CURC2027ROBOCON 赛季仓 / A416',
    participants: 0,
    status: 'upcoming',
    detailsUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2027ROBOCON',
  },
  // 依据：赛季仓 2026-11-24「登记首批 Good First Issue 链接」「补齐核心入口、贡献流程与资产规范」提交及 open issues（#28–#34）
  {
    id: 'robocon-2027-onboarding-gfi',
    title: '27 赛季新人 Onboarding 与入门任务认领',
    description:
      '新人学习区已上线学习资源汇总、学习记录模板与提交教程；仓库持续开放 good first issue（赛季文档链接修复、Quickstart 验证记录等）与文档质量 CI，欢迎新同学从第一次提交开始认领任务。',
    image: RC2025_COVER,
    category: 'workshop',
    date: '2026-12-23',
    time: '长期开放 · 学习记录计入考核',
    location: '线上（赛季仓 Issues）/ A416',
    participants: 0,
    status: 'upcoming',
    detailsUrl: 'https://github.com/necc-hub/new_energy_coder_club/issues',
  },
  // 依据：机构SIG/电控组 README（STM32 三阶段学习路线、电控独立仓、2026-09-04 USART 串口 Hex/文本数据包收发完成记录）
  {
    id: 'robocon-2027-elec-training',
    title: '电控组：STM32 与通信基础训练推进',
    description:
      '新人按「STM32 基础 → 中科大 RM 电控课 → 项目与通信协议面试准备」路线学习；近期已完成串口 Hex/文本数据包收发等记录并持续更新每日工作，电控独立开发仓同步开放，后续将支撑整车嵌入式联调。',
    image: RC2026_COVER,
    category: 'seminar',
    date: '2026-12-23',
    time: '进行中 · 学习路线与每日进度记录',
    location: '玉衡楼 A416 / 电控组仓库',
    participants: 0,
    status: 'upcoming',
    detailsUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2027ROBOCON',
  },
  // 依据：机构SIG/机械组 README（SW2025 学习路线、Day1–Day8 线下实操与装配出图记录、2026-11-14 两次 README 更新）
  {
    id: 'robocon-2027-mech-training',
    title: '机械组：线下装车实操与出图训练',
    description:
      '机械组统一使用 SolidWorks 2025 学习出图，线下从零件分类、继电器接线焊接、木工切割、气动布线到 3D 打印机维修与 CAD 出图持续训练；新成员可直接联系组长参与打螺丝、装车与加工工具实操。',
    image: RC2025_ICLOUD,
    category: 'workshop',
    date: '2026-12-23',
    time: '进行中 · 联系组长参与装车',
    location: '玉衡楼 A416 实验室',
    participants: 0,
    status: 'upcoming',
    detailsUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2027ROBOCON',
  },
  // 依据：视觉SIG/视觉组 README（Python/C++、OpenCV 核心操作、工业相机与 Linux 学习路线）与 CURC2027ROBOCON README 视觉基线要求
  {
    id: 'robocon-2027-vision-training',
    title: '视觉组：OpenCV、工业相机与最小推理 Demo',
    description:
      '视觉方向学习路线开放：Python/C++ 生态、OpenCV 核心操作、工业相机曝光/增益/触发特性与 Linux 基础，配套参考 26 赛季视觉 SIG 资料；按赛季基线要求沉淀「一条命令可运行」的最小推理 Demo。',
    image: RC2026_VENUE,
    category: 'seminar',
    date: '2026-12-23',
    time: '进行中 · 学习路线开放认领',
    location: '玉衡楼 A416 / 线上协作',
    participants: 0,
    status: 'upcoming',
    detailsUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2027ROBOCON',
  },
  // 常态活动：每周二 A416 组会（原页面既有条目，保留并修正为日常节奏描述）
  {
    id: 'a416-weekly-meeting',
    title: '每周二 A416 组会',
    description:
      'A416 实验室的固定节奏：进度同步、技术讨论与课题认领，欢迎研究生与本科生旁听。27 赛季启动后继续按周举行，议题在群内接龙收集。',
    image: RC2026_VENUE,
    category: 'seminar',
    date: '2026-08-11',
    time: '每周二晚',
    location: '玉衡楼 A416 实验室',
    participants: 0,
    status: 'upcoming',
    detailsUrl: '/team',
  },
]
