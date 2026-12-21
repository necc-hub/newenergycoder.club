/**
 * NEC 宣传与流媒体资料（/events 页面底部「宣传资料」区块）。
 *
 * 数据原则（与 src/data/events.ts、mediaCoverage.ts 一致）：
 * - 只放已在站内验证过的真实素材：CDN 赛场视频、画廊封面图、现有文档与官方入口。
 * - 抖音 / 小红书目前没有站内可核验的官方账号链接：CHANNELS 中抖音、视频号
 *   的 url 为空，SponsorsPage 也已按空链接自动隐藏。因此本文件不编造账号主页，
 *   只提供可直接复制发布的文案；补上真实链接后，把 CHANNELS 填上即可自动出现。
 * - 图片的竖版封面（抖音/小红书主流比例）由组件层用 object-cover 裁切呈现，
 *   数据层只给真实原图 URL，不伪造现成尺寸的图片文件。
 */

export type PromoPlatform = 'douyin' | 'xiaohongshu' | 'bilibili' | 'wechat'

export interface PromoCopyItem {
  id: string
  platform: PromoPlatform
  title: string
  body: string
}

export interface PromoImageItem {
  id: string
  title: string
  src: string
  /** 对应画廊相册 id，跳转 /gallery 时可定位到来源相册 */
  albumId: string
  sourceLabel: string
}

export const PROMO_SITE_URL = 'https://www.newenergycoder.club'

/** 与画廊封面一致的 CDN 原图（见 src/data/gallery.json、src/data/events.ts） */
const COVER_2026 =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2026_materials/%E7%B4%A0%E6%9D%90%E5%8C%85/0137e3b8ccc4dda2249fb7b4be93d5f5.jpg'
const VENUE_2026 =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2026_venue/RC2026-venue-01.jpg'
const COVER_2025 =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2025_official/0H1A4837-opq3795921227.jpg'
const COVER_2024 =
  'https://cdn.newenergycoder.club/images/gallery/robocon/RC2024_official/2024RC%203MB+%20%E7%B4%A0%E6%9D%90/1004668797205145.jpg'

/** 可直接拿去发布的图片（竖版展示由 object-cover 裁切，原图不改） */
export const PROMO_IMAGES: PromoImageItem[] = [
  {
    id: 'promo-2026-materials',
    title: 'ROBOCON 2026 素材包封面',
    src: COVER_2026,
    albumId: 'RC2026_materials',
    sourceLabel: '2026 ROBOCON 素材包',
  },
  {
    id: 'promo-2026-venue',
    title: 'ROBOCON 2026 赛场现场',
    src: VENUE_2026,
    albumId: 'RC2026_venue',
    sourceLabel: '2026 ROBOCON 赛场素材',
  },
  {
    id: 'promo-2025-official',
    title: 'ROBOCON 2025 官方照片',
    src: COVER_2025,
    albumId: 'RC2025_official',
    sourceLabel: '2025 ROBOCON 官方照片',
  },
  {
    id: 'promo-2024-official',
    title: 'ROBOCON 2024 官方素材',
    src: COVER_2024,
    albumId: 'RC2024_official',
    sourceLabel: '2024 ROBOCON 官方素材',
  },
]

/**
 * 一键复制的发布文案。标签只使用站内已有事实：赛事名、A416、R1/R2、
 * 「武林探秘」主题与官网地址；不写未公布的名次与人数。
 */
export const PROMO_COPIES: PromoCopyItem[] = [
  {
    id: 'douyin-robocon-2026',
    platform: 'douyin',
    title: '抖音 · ROBOCON 2026 国赛出征',
    body: [
      'ROBOCON 2026「武林探秘」国赛，我们在南理工江阴赛场 🏆',
      'R1/R2 双车 + 机器人排球队伍，从常州工学院玉衡楼 A416 一路打到国赛现场。',
      '赛场视频和队伍日常都在主页，欢迎来看机器人是怎么炼成的 🤖',
      '',
      '官网：https://www.newenergycoder.club/events',
      '#ROBOCON #机器人大赛 #常州工学院 #新能源编程俱乐部 #大学生竞赛',
    ].join('\n'),
  },
  {
    id: 'xiaohongshu-robocon-2026',
    platform: 'xiaohongshu',
    title: '小红书 · ROBOCON 2026 武林探秘现场',
    body: [
      '【ROBOCON 2026「武林探秘」国赛现场】',
      '',
      '第 25 届全国大学生机器人大赛 ROBOCON 暨 ABU ROBOCON 2026 国内选拔赛，7 月在南京理工大学江阴校区开赛。',
      '',
      '我们是常州工学院的新能源编程俱乐部（NEC），带 R1/R2 双车和机器人排球队伍出征——从 A416 实验室的台架测试、板材切割，到赛场检录、场地适应、封箱返程，完整走完一整个赛季。',
      '',
      '想看赛场视频和备赛日常，官网活动页都整理好了 👉 https://www.newenergycoder.club/events',
      '',
      '#ROBOCON #全国大学生机器人大赛 #机器人竞赛 #常州工学院 #大学生竞赛 #机器人排球',
    ].join('\n'),
  },
  {
    id: 'bilibili-robocon-2026',
    platform: 'bilibili',
    title: 'Bilibili · ROBOCON 2026 赛场视频',
    body: [
      'ROBOCON 2026「武林探秘」国内选拔赛 · NEC 赛场记录',
      '第 25 届全国大学生机器人大赛 ROBOCON 暨 ABU ROBOCON 2026，南京理工大学江阴校区。',
      'R1/R2 双车与机器人排球，A416 实验室备赛全流程。',
      '官网活动页（含赛场视频）：https://www.newenergycoder.club/events',
      '#ROBOCON #机器人大赛 #常州工学院 #新能源编程俱乐部',
    ].join('\n'),
  },
  {
    id: 'wechat-robocon-2026',
    platform: 'wechat',
    title: '互换群发送版 · 一句能转发的通用文案',
    body: [
      'NEC 新能源编程俱乐部 ROBOCON 2026 国赛记录整理好了：赛场视频、官方照片和参赛指南都在官网活动页，欢迎转发给想了解机器人竞赛的同学 👉',
      'https://www.newenergycoder.club/events',
    ].join('\n'),
  },
]

export const PROMO_PLATFORM_LABELS: Record<PromoPlatform, string> = {
  douyin: '抖音',
  xiaohongshu: '小红书',
  bilibili: 'Bilibili',
  wechat: '通用文案',
}
