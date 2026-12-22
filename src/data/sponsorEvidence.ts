export type SponsorEvidenceStatus =
  | 'team-record'
  | 'public-project'
  | 'details-pending'
  | 'in-discussion'

interface LocalizedText {
  zh: string
  en: string
}

export interface SponsorEvidenceLink {
  label: LocalizedText
  url: string
}

export interface SponsorEvidence {
  sponsorId: string
  status: SponsorEvidenceStatus
  usage: LocalizedText
  note: LocalizedText
  links?: SponsorEvidenceLink[]
}

export const SPONSOR_EVIDENCE_STATUS: Record<SponsorEvidenceStatus, LocalizedText> = {
  'team-record': { zh: '团队记录 · 凭证待公开', en: 'Team record · evidence pending' },
  'public-project': { zh: '公开项目 · 团队记录', en: 'Public project · team record' },
  'details-pending': { zh: '支持明细待确认', en: 'Support details pending' },
  'in-discussion': { zh: '接触 / 洽谈中', en: 'In discussion' },
}

// 公开项目链接只证明项目或内容存在，不自动证明资金、折扣或实物已经交付。
export const SPONSOR_EVIDENCE: SponsorEvidence[] = [
  {
    sponsorId: 'cubemars',
    status: 'team-record',
    usage: {
      zh: 'AK 系列电机与驱动套件用于竞赛机器人动力系统。',
      en: 'AK-series motors and driver kits are recorded for competition robot drivetrains.',
    },
    note: {
      zh: '支持与用途来自团队记录；具体型号、数量和交付凭证待补，赛季仓库不作为赞助交付证明。',
      en: 'Support and usage come from team records. Models, quantities and delivery evidence are pending; the season repository is not proof of sponsorship.',
    },
    links: [{
      label: { zh: 'ROBOCON 2026 赛季仓库', en: 'ROBOCON 2026 season repository' },
      url: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2026ROBOCON',
    }],
  },
  {
    sponsorId: 'gpufree',
    status: 'team-record',
    usage: {
      zh: 'GPU 算力额度用于视觉与 AI 模型训练、验证。',
      en: 'GPU credits are recorded for vision and AI model training and validation.',
    },
    note: {
      zh: '1000 元算力代金券来自团队记录；额度核销明细与对应训练任务待补。',
      en: 'The RMB 1,000 compute voucher comes from team records; redemption details and associated training jobs are pending.',
    },
  },
  {
    sponsorId: 'huaweicloud',
    status: 'team-record',
    usage: {
      zh: '开发板与云资源用于嵌入式开发和边缘计算验证。',
      en: 'Dev boards and cloud resources are recorded for embedded and edge-computing validation.',
    },
    note: {
      zh: '香橙派开发板与云服务器支持来自团队记录；型号、数量、资源周期和项目清单待补。',
      en: 'Orange Pi boards and cloud support come from team records; models, quantities, resource periods and project mapping are pending.',
    },
  },
  {
    sponsorId: 'huayi',
    status: 'team-record',
    usage: {
      zh: '碳纤维板加工与亚克力切割用于机器人结构件打样。',
      en: 'Carbon-fibre machining and acrylic cutting are recorded for robot structural prototypes.',
    },
    note: {
      zh: '加工支持来自团队记录；加工清单、优惠口径与对应整机照片待补。',
      en: 'Fabrication support comes from team records; job sheets, discount details and fitted photos are pending.',
    },
  },
  {
    sponsorId: 'ospp',
    status: 'public-project',
    usage: {
      zh: '开源项目名额、导师资源与项目资助用于学生开源实践。',
      en: 'Project places, mentoring and funding are recorded for student open-source practice.',
    },
    note: {
      zh: '公开报道可核对成员参与开源之夏；团队记录的 ¥12,000 及用途仍需协议或结项材料佐证。',
      en: 'Public reporting confirms member participation in OSPP. The recorded RMB 12,000 and its use still require an agreement or completion record.',
    },
    links: [{
      label: { zh: '开源之夏 2025 公开报道', en: 'OSPP 2025 public report' },
      url: 'https://mp.weixin.qq.com/s/v0Ps4ReM-hWwUAHjyEuTVw',
    }],
  },
  {
    sponsorId: 'cit-optoelectronics',
    status: 'public-project',
    usage: {
      zh: '实验室场地、竞赛指导与学科实践场景支持团队备赛。',
      en: 'Laboratory space, competition mentoring and interdisciplinary practice support the team.',
    },
    note: {
      zh: '学院与战队公开报道用于核对团队背景；场地和具体资源投入仍以学院记录为准。',
      en: 'Public institute and team reports establish context; venues and specific resource commitments remain subject to institute records.',
    },
    links: [{
      label: { zh: 'ROBOCON 官方战队采访（个人主页存档）', en: 'ROBOCON team interview (personal archive)' },
      url: 'https://mp.weixin.qq.com/s?__biz=Mzg4MjUyNjc5Mw==&mid=2247523641&idx=1&sn=3f23a0682d5256ae0ce6df34546d233a',
    }],
  },
  {
    sponsorId: 'manifold',
    status: 'team-record',
    usage: {
      zh: '空间记忆模组与技术咨询用于三维重建相关课题。',
      en: 'Spatial-memory modules and consulting are recorded for 3D reconstruction work.',
    },
    note: {
      zh: '支持来自团队记录；模组型号、数量、交付状态与对应课题成果待补。',
      en: 'Support comes from team records; module models, quantities, delivery status and project outcomes are pending.',
    },
  },
  {
    sponsorId: 'oshwhub',
    status: 'team-record',
    usage: {
      zh: '控制板、驱动板打样和元器件采购用于硬件原型迭代。',
      en: 'Control and driver-board fabrication and component sourcing support hardware iterations.',
    },
    note: {
      zh: '2026-06 发票 840.88 元及打样券为团队记录；票据与领用明细待公开，采购金额不等同赞助金额。',
      en: 'The RMB 840.88 June 2026 invoice and fabrication credits are team records; receipts and redemption details are pending. Purchases are not sponsorship totals.',
    },
    links: [{
      label: { zh: 'ROBOCON 2026 公开工程', en: 'ROBOCON 2026 public engineering' },
      url: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2026ROBOCON',
    }],
  },
  {
    sponsorId: 'myactuator',
    status: 'team-record',
    usage: {
      zh: 'RMD 电机采购额度与驱动技术支持用于机器人伺服系统。',
      en: 'RMD motor purchase credit and driver support are recorded for robotic servo systems.',
    },
    note: {
      zh: '1 万元采购额度来自团队记录；协议、额度核销和对应电机清单待补。',
      en: 'The RMB 10,000 purchase credit comes from team records; the agreement, redemptions and motor list are pending.',
    },
  },
  {
    sponsorId: 'radish',
    status: 'team-record',
    usage: {
      zh: '精密螺丝刀与焊接工具用于实验室装配和维修。',
      en: 'Precision screwdrivers and soldering tools are recorded for laboratory assembly and repair.',
    },
    note: {
      zh: '工具支持来自团队记录；具体套装、数量、交付状态和实物照片待补。',
      en: 'Tool support comes from team records; sets, quantities, delivery status and photos are pending.',
    },
  },
  {
    sponsorId: 'amass',
    status: 'team-record',
    usage: {
      zh: 'XT30 / MR30 系列连接器用于机器人电源回路与快速维护。',
      en: 'XT30 / MR30 connectors are recorded for robot power rails and rapid maintenance.',
    },
    note: {
      zh: '2024-11 协议、971 件 / 994.28 元采购及交付照片为团队记录；采购金额与 600 元免费支持分列，公开凭证待补。',
      en: 'The November 2024 agreement, 971 pieces / RMB 994.28 procurement and delivered photos are team records. Purchases are separate from RMB 600 of free support; public evidence is pending.',
    },
  },
  {
    sponsorId: 'ebaina',
    status: 'public-project',
    usage: {
      zh: '星闪开发小车、技术资料与社区问答用于手柄联调和嵌入式学习。',
      en: 'The NearLink car, documentation and community Q&A support controller integration and embedded learning.',
    },
    note: {
      zh: '星闪小车与 openEuler 打板经费为团队记录；公开仓库用于核对工程，不作为经费凭证。',
      en: 'The NearLink car and openEuler fabrication budget are team records. The public repository documents the engineering, not the funding.',
    },
    links: [{
      label: { zh: '星闪手柄公开仓库', en: 'NearLink controller repository' },
      url: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/projects/星闪手柄',
    }],
  },
  {
    sponsorId: 'benq',
    status: 'details-pending',
    usage: {
      zh: '曾进行约 2 周显示器众测并发布公开体验博客；长期赞助明细与持续交付状态仍待确认。',
      en: 'A ~2-week monitor review trial with a public blog post is documented; ongoing sponsorship details and continued delivery remain unconfirmed.',
    },
    note: {
      zh: '2025-06 CSDN 公开众测体验帖可核对实验室调试场景；众测不等同长期赞助，具体型号、数量与后续支持明细待确认。',
      en: 'The June 2025 CSDN review verifies lab trial usage; a review trial does not equal ongoing sponsorship, and models, quantities and support details remain to be confirmed.',
    },
    links: [{
      label: { zh: '明基显示器众测体验（CSDN）', en: 'BenQ monitor review (CSDN)' },
      url: 'https://blog.csdn.net/m0_74037814/article/details/148781911',
    }],
  },
  {
    sponsorId: 'dji',
    status: 'team-record',
    usage: {
      zh: '2025–2026 赛季教育优惠用于竞赛与工程实践设备采购。',
      en: 'The 2025–2026 education discount is recorded for competition and engineering equipment purchases.',
    },
    note: {
      zh: '教育优惠来自团队确认记录；优惠资格、适用产品和订单明细待补，不扩展为现金或免费产品支持。',
      en: 'The education discount comes from confirmed team records. Eligibility, covered products and order details are pending; it is not presented as cash or free products.',
    },
  },
  {
    sponsorId: 'unitree',
    status: 'in-discussion',
    usage: {
      zh: '已发布品牌笔记并对接教育价、样品与物料露出方案。',
      en: 'A brand note has been published; education pricing, samples and placement options are under discussion.',
    },
    note: {
      zh: '团队另自费购买 8010 关节电机，未确认产品赞助。品牌笔记只代表已发布内容，不作为赞助证明。',
      en: 'The team separately purchased an 8010 joint motor; product sponsorship is unconfirmed. The brand note documents published content, not sponsorship.',
    },
    links: [{
      label: { zh: '小红书品牌笔记（页面信息待复核）', en: 'Xiaohongshu brand note (metadata pending)' },
      url: 'https://www.xiaohongshu.com/discovery/item/6a01e6590000000038020ac2?type=video',
    }],
  },
  {
    sponsorId: 'wera',
    status: 'in-discussion',
    usage: {
      zh: '围绕精密工具、团队装配与维护需求进行对接。',
      en: 'Discussions cover precision tools and team assembly and maintenance needs.',
    },
    note: {
      zh: '当前没有已确认的产品支持，不计入已获赞助；Wera 案例仅作为页面叙事与视觉参考。',
      en: 'No product support is confirmed or counted as received. The Wera case is used only as editorial and visual reference.',
    },
  },
  {
    sponsorId: 'rt-thread',
    status: 'public-project',
    usage: {
      zh: 'RT-Thread 作为 MICA 混合关键部署的实时域，用于人形机器人控制验证。',
      en: 'RT-Thread is validated as the real-time domain of the MICA mixed-criticality deployment for humanoid control.',
    },
    note: {
      zh: 'RT-Thread 官方账号公开发布项目视频，可核对技术案例；该视频不作为资金或实物赞助凭证。',
      en: 'The project video was published by the official RT-Thread account and verifies the technical case; it is not evidence of funding or donated equipment.',
    },
    links: [
      {
        label: { zh: 'RT-Thread 官方项目视频', en: 'Official RT-Thread project video' },
        url: 'https://www.bilibili.com/video/BV13vMczoEGP/',
      },
      {
        label: { zh: 'MICA 验证工程', en: 'MICA validation project' },
        url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/projects/research-horizontal/mica-validation',
      },
    ],
  },
]
