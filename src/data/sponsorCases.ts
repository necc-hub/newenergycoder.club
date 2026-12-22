// 赞助与合作伙伴案例数据
// 页面 /sponsors 与团队页赞助商区块共用这份数据

export type SponsorCategory = 'funding' | 'technology' | 'platform';

export interface SponsorLink {
  label: string;
  url: string;
}

export interface SponsorCase {
  /** 合作方与本地案例共用 ID；页面为本地案例的 DOM 锚点添加 record- 前缀 */
  id: string;
  name: string;
  tier: string;
  category: SponsorCategory;
  logo: string;
  website: string;
  intro: string;
  support: string[];
  landing: string;
  links?: SponsorLink[];
}

export const SPONSOR_CATEGORY_LABELS: Record<SponsorCategory, string> = {
  funding: '资金赞助',
  technology: '技术与物资',
  platform: '算力与平台',
};

export const SPONSOR_CASES: SponsorCase[] = [
  {
    id: 'ospp',
    name: '开源之夏',
    tier: '金牌赞助 · ¥12,000',
    category: 'funding',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/开源之夏Logo.png',
    website: 'https://summer-ospp.ac.cn/',
    intro:
      '由中国科学院软件研究所、华为技术有限公司、中科南京软件技术研究院联合主办的开源活动，面向高校学生提供真实的开源项目实践机会。',
    support: [
      '资金赞助 ¥12,000，定向支持学生参与开源项目与备赛',
      '开源项目通道与社区导师资源',
      '结项记录，为成员的工程履历提供背书',
    ],
    landing:
      '俱乐部成员以学生身份在开源之夏提交项目提案，在导师指导下完成开发与结项。赞助资金按项目阶段投入开发板、样机与联调所需物料。',
    links: [{ label: '开源之夏官网', url: 'https://summer-ospp.ac.cn/' }],
  },
  {
    id: 'oshwhub',
    name: '立创开源硬件平台',
    tier: '银牌赞助 · ¥8,000',
    category: 'funding',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/立创开源广场.png',
    website: 'https://oshwhub.com/explore',
    intro:
      '嘉立创旗下的开源硬件社区，提供 EDA 工具、PCB 打样与元器件供应链，以及开源硬件项目的发布与交流平台。',
    support: [
      '资金赞助 ¥8,000，支持硬件类项目的打样迭代',
      'PCB 打样与元器件采购渠道',
      '开源硬件项目的发布与展示位',
    ],
    landing:
      '团队电路板从设计到打样走立创生态：原理图与 PCB 在立创 EDA 中完成，打样验证后再把可复用的板卡资料整理成开源项目发布到立创开源广场。',
    links: [{ label: '立创开源广场', url: 'https://oshwhub.com/explore' }],
  },
  {
    id: 'gpufree',
    name: 'GPUfree 算力自由',
    tier: '算力伙伴',
    category: 'platform',
    logo: 'https://cdn.newenergycoder.club/images/src/image/logo_GPU_Free.png',
    website: 'https://gpufree.org/',
    intro:
      '面向高校与科研团队的 GPU 算力平台，为学生项目提供训练与推理所需的算力支持。',
    support: [
      '免费 GPU 算力额度',
      '模型训练与推理运行环境',
      '面向学生团队的算力支持计划',
    ],
    landing:
      '视觉识别与算法调参在本地算力不足时，使用 GPUfree 提供的算力完成模型训练与验证，把从数据到可部署模型的周期压缩到比赛节奏之内。',
    links: [{ label: 'GPUfree 官网', url: 'https://gpufree.org/' }],
  },
  {
    id: 'myactuator',
    name: '脉塔智能',
    tier: '技术与物资支持',
    category: 'technology',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/脉塔智能.png',
    website: 'https://www.myactuator.cn/',
    intro:
      '专注机器人关节与执行器方案的厂商，产品集成无刷电机、驱动器与减速器，覆盖协作机器人、四足与移动机器人等场景。',
    support: [
      '机器人关节与执行器选型支持',
      '电机、驱动器样品与调试支持',
      '控制协议对接与参数整定建议',
    ],
    landing:
      '机器人关节对体积、扭矩与响应有硬性要求。团队在关节方案选型与联调阶段与脉塔对接，把执行器参数纳入机械结构与电控设计，缩短样机迭代周期。',
    links: [{ label: '脉塔智能官网', url: 'https://www.myactuator.cn/' }],
  },
  {
    id: 'amass',
    name: '艾迈斯',
    tier: '技术与物资支持',
    category: 'technology',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/Amass.png',
    website: 'https://www.china-amass.com/',
    intro:
      '高电流连接器与线束品牌，产品用于航模、机器人与新能源装备等大电流场景。',
    support: [
      '高电流连接器与插头物资',
      '线束与电源分配方案建议',
      '大电流回路的安全选型支持',
    ],
    landing:
      '机器人底盘与主电源回路需要稳定的大电流连接。团队在电源分配设计中采用艾迈斯连接器方案，降低接触电阻与插拔失效风险，便于赛前快速拆装维护。',
    links: [{ label: '艾迈斯官网', url: 'https://www.china-amass.com/' }],
  },
  {
    id: 'ebaina',
    name: '易百纳社区',
    tier: '平台与社区支持',
    category: 'platform',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/易百纳.png',
    website: 'https://www.ebaina.com/',
    intro:
      '嵌入式与国产 SoC 技术社区，提供开发板资料、教程、方案交流与技术支持。',
    support: [
      '嵌入式开发板与技术资料',
      '社区教程与技术问答资源',
      '国产 SoC 方案交流渠道',
    ],
    landing:
      '视觉与上位机方案选型时，团队参考易百纳社区的板卡资料与落地案例，社区问答缩短了驱动适配与外设调试的时间。',
    links: [{ label: '易百纳社区', url: 'https://www.ebaina.com/' }],
  },
  {
    id: 'benq',
    name: '明基',
    tier: '设备支持 · 明细待确认',
    category: 'technology',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/benq-logo.png',
    website: 'https://www.benq.com.cn/',
    intro:
      '显示设备品牌，产品覆盖专业显示器、投影与交互显示方案。当前仅保留公开合作方记录。',
    support: [
      '拟对接：调试与展示用显示设备',
      '支持物品与交付状态待双方确认',
    ],
    landing:
      '具体型号、数量、是否已交付及实际使用场景，待双方确认后补充。',
    links: [{ label: '明基官网', url: 'https://www.benq.com.cn/' }],
  },
];
