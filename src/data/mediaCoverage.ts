// 媒体报道与视频档案
// 公众号文章与视频链接集中在此维护，页面只消费数据，不写死 URL

export interface PressItem {
  source: string
  title: string
  date: string
  url: string
}

export type ClipPlatform = 'bilibili' | 'douyin' | 'xiaohongshu' | 'wechat'

export interface ClipItem {
  title: string
  platform: ClipPlatform
  url: string
  note: string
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

]

// 视频片段：抖音与视频号链接补充后填入即可
export const CLIPS: ClipItem[] = [
  {
    title: '战队赞助｜如有神助（宇树电机品牌笔记）',
    platform: 'xiaohongshu',
    url: 'https://www.xiaohongshu.com/discovery/item/6a01e6590000000038020ac2?type=video',
    note: '官方品牌笔记 · 出处：2026-12-14 队内新媒体资产表（#6）',
  },
  {
    title: '常州工 NEC 发来贺电（2026-07-08）',
    platform: 'douyin',
    url: 'https://v.douyin.com/VRgZOjjpeX0/',
    note: '官方已发布视频 · 出处：队内新媒体资产表（#8），2026-07-08',
  },
  {
    title: 'BB8 机器人制作过程',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV1PV4y197Zo/',
    note: '结构搭建与调试记录',
  },
  {
    title: '2024 ROBOCON 赛场',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV19KHQejEms/',
    note: '赛季现场片段',
  },
  {
    title: 'SYD 横向项目',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV1hgHQeCEQu/',
    note: '项目交付演示',
  },
  {
    title: 'Duma 人形机器人',
    platform: 'bilibili',
    url: 'https://www.bilibili.com/video/BV13vMczoEGP',
    note: '步态与整机演示',
  },
]
