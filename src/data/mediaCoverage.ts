// 媒体报道与视频档案
// 公众号文章与视频链接集中在此维护，页面只消费数据，不写死 URL

export interface PressItem {
  source: string
  title: string
  date: string
  url: string
}

export type ClipPlatform = 'bilibili' | 'douyin' | 'xiaohongshu' | 'wechat'

export type ClipKind = 'sponsor-content' | 'season' | 'project'

export interface ClipItem {
  id: string
  kind: ClipKind
  title: string
  titleEn: string
  platform: ClipPlatform
  url: string
  date?: string
  author?: string
  note: string
  noteEn: string
  sponsorId?: string
}

export const PLATFORM_LABELS: Record<ClipPlatform, string> = {
  bilibili: 'Bilibili',
  douyin: '抖音',
  xiaohongshu: '小红书',
  wechat: '视频号',
}

export interface ChannelItem {
  label: string
  platform: ClipPlatform
  url: string
}

// 官方账号入口：留空则不展示，补上链接即自动出现在档案区块
// 链接均由俱乐部提供；带 ?from_tab_name=main 的抖音主页做归一化处理
export const CHANNELS: ChannelItem[] = [
  { label: 'Bilibili 主页', platform: 'bilibili', url: 'https://space.bilibili.com/438904165' },
  { label: '小红书主页', platform: 'xiaohongshu', url: 'https://www.xiaohongshu.com/user/profile/651ac9730000000023027fa' },
  { label: '抖音主页', platform: 'douyin', url: 'https://www.douyin.com/user/MS4wLjABAAAAhq6wkvU5rhYytLUQpQEoCSI4b4rSSlElEjNLRBlbtGY' },
  { label: '抖音贺电视频作者', platform: 'douyin', url: 'https://www.douyin.com/user/MS4wLjABAAAAvp31hKFGqnsXN-lukTIWoJ_pQJB3gVHDffEEvTQBOwSLa6xQCY70FSXJ4x0KEWeG' },
  { label: '视频号', platform: 'wechat', url: '' },
]

// 公众号报道：来源 / 标题 / 日期，按时间倒序
export const PRESS_ITEMS: PressItem[] = [
  {
    source: 'OpenAtom openEuler',
    title: 'openEuler开源之夏2025中选名单公示！55位开发者即将启程',
    date: 'July 2025',
    url: 'https://mp.weixin.qq.com/s/v0Ps4ReM-hWwUAHjyEuTVw',
  },
  {
    source: 'CIT Official WeChat',
    title: '第二十一届校园读书节获奖名单新鲜出炉！',
    date: 'July 2025',
    url: 'https://mp.weixin.qq.com/s/gUCjDRYt_55663VysYEw8Q',
  },
  {
    source: 'CIT Official WeChat',
    title: '学院印象•光电工程学院 | 加入我们，下一束光由你点亮！',
    date: 'June 2025',
    url: 'https://mp.weixin.qq.com/s/-lBn2jt8QdHkVogfTi3m2A',
  },
  {
    source: 'Jiangsu Provincial Department of Education',
    title: '31人获奖！祝贺他们！',
    date: 'April 2025',
    url: 'https://mp.weixin.qq.com/s/wUN05wo-FP1zVrztjwNLSw',
  },
  {
    source: 'CIT Weekly News',
    title: '一周要闻 | 常州工学院一周要闻速览（4月7日-4月13日）',
    date: 'April 2025',
    url: 'https://mp.weixin.qq.com/s/7OLatB4orUE8Mcm6_e3Y1w',
  },
  {
    source: 'CIT Admissions Guide',
    title: '活动分享|竞赛经验分享会，助力学生成长',
    date: 'April 2025',
    url: 'https://mp.weixin.qq.com/s/YFxmkSbWqgqoIhQIg6OSzg',
  },
  {
    source: 'CIT Undergraduate Admissions',
    title: '导学青思下午茶|第四期：光电工程学院\'规划起航 职引未来\'开展大学生职业生涯规划指导',
    date: 'April 2025',
    url: 'https://mp.weixin.qq.com/s/RCQtIhWjG45xyiFKs-1NMA',
  },
  {
    source: 'CIT Official Website',
    title: '光电工程学院举办\'导学青思下午茶\'进社区活动',
    date: 'April 2025',
    url: 'https://mp.weixin.qq.com/s/Nj-0yqOnxyZFykoRLqNgLw',
  },
  {
    source: 'ROBOCON Official WeChat · 个人主页存档',
    title: '【一个萝卜一个坑】常州工学院，临时起意？一拍即合！一声号响，八方来援！',
    date: 'February 2025',
    url: 'https://mp.weixin.qq.com/s?__biz=Mzg4MjUyNjc5Mw==&mid=2247523641&idx=1&sn=3f23a0682d5256ae0ce6df34546d233a',
  },
]

// Bilibili 标题、作者与日期已于 2026-12-22 通过公开视频页核对。
// 抖音、小红书暂以队内新媒体记录标识，访问受限时不推断作者或赞助关系。
export const CLIPS: ClipItem[] = [
  {
    id: 'unitree-brand-note',
    kind: 'sponsor-content',
    title: '战队赞助｜如有神助（宇树电机品牌笔记）',
    titleEn: 'Team partnership content | Unitree motor brand note',
    platform: 'xiaohongshu',
    url: 'https://www.xiaohongshu.com/discovery/item/6a01e6590000000038020ac2?type=video',
    note: '队内品牌内容记录 · 公开页面作者与日期待复核，不作为产品赞助证明',
    noteEn: 'Team content record. Public author and date are pending verification; this is not proof of product sponsorship.',
    sponsorId: 'unitree',
  },
  {
    id: 'nec-2026-greeting',
    kind: 'sponsor-content',
    title: '常州工 NEC 发来贺电',
    titleEn: 'Greetings from CIT NEC',
    platform: 'douyin',
    url: 'https://v.douyin.com/VRgZOjjpeX0/',
    date: '2026-07-08',
    note: '队内新媒体记录 · 短链公开访问待复核',
    noteEn: 'Team media record. Public access to the short link is pending verification.',
  },
  {
    id: 'ev3-course-project',
    kind: 'project',
    title: '大学生的劳动作业居然还在用 EV3',
    titleEn: 'A university course project built with EV3',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV1PV4y197Zo/',
    date: '2023-03-26',
    author: 'DarrenPig',
    note: '早期课程作业 · EV3 机器人记录 · 公开视频页已核对',
    noteEn: 'Early course assignment · EV3 robot record',
  },
  {
    id: 'robocon-2024-national',
    kind: 'season',
    title: '全国机器人大赛 Robocon 常州工学院团队首战国三',
    titleEn: 'CIT team’s first national ROBOCON appearance and national third prize',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV19KHQejEms/',
    date: '2024-09-06',
    author: 'DarrenPig',
    note: '2024 赛季国赛记录 · 公开视频页已核对',
    noteEn: '2024 national competition record · verified on the public video page',
  },
  {
    id: 'sydney-design-exchange',
    kind: 'project',
    title: '常工院星闪节能团队参加悉尼大学设计交流项目',
    titleEn: 'CIT NearLink energy-saving team at the University of Sydney design exchange',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV1hgHQeCEQu/',
    date: '2024-09-06',
    author: 'DarrenPig',
    note: '现代工业设计交流项目 · 公开视频页已核对',
    noteEn: 'Modern industrial design exchange · verified on the public video page',
  },
  {
    id: 'mica-humanoid-rt-thread',
    kind: 'project',
    title: '基于 openEuler 和 RT-Thread 的 MICA 混合关键性部署设计的低成本小人形机器人',
    titleEn: 'Low-cost miniature humanoid using an openEuler and RT-Thread MICA mixed-criticality deployment',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV13vMczoEGP/',
    date: '2025-06-12',
    author: 'RT-Thread官方账号',
    note: '公开技术案例 · 不作为资金或实物赞助证明',
    noteEn: 'Public technical case · not evidence of funding or donated equipment',
    sponsorId: 'rt-thread',
  },
]
