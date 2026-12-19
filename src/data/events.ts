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

export type EventCategory = 'all' | 'workshop' | 'hackathon' | 'seminar' | 'competition' | 'networking'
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
