/**
 * NEC 官网「工程履历」数据。
 *
 * 数据原则：
 * - 只收录仓库里已有出处的赛季、项目、发布与交付；不编造奖项、名次或未确认的毕业去向。
 * - alumni 目前以「早期发起人 / 贡献者」身份归档，去向待本人确认后替换 pending 文案。
 * - 所有链接优先指向站内真实路由或项目仓库，外部链接保留原始 URL。
 */

export type AlumniTrack = 'mechanical' | 'electronics' | 'vision' | 'operations' | 'system'

export interface AlumniEntry {
  id: string
  name: string
  /** 赛季/届别标签，例如 2024 ROBOCON 赛季 */
  cohort: string
  track: AlumniTrack
  role: string
  image: string
  /** 已公开的代表作链接；没有则留空 */
  workUrl?: string
  /** 团队内可核验的贡献说明 */
  contribution: string
  /** 去向：未确认时用「待本人确认」，不要编造 */
  destination: string
  /** 去向补充链接（个人主页等），需本人同意 */
  destinationUrl?: string
  /** 未确认标记，用于界面提示 */
  pending?: boolean
}

export const TRACK_LABELS: Record<AlumniTrack, string> = {
  mechanical: '机械 / 机构',
  electronics: '电控 / 嵌入式',
  vision: '视觉 / 算法',
  operations: '运营 / 宣发',
  system: '系统 / 架构',
}

export const alumni: AlumniEntry[] = [
  {
    id: 'yin-tongchuang',
    name: '殷统创',
    cohort: '创社期',
    track: 'system',
    role: '早期发起人 · BSP Expert',
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/殷统创.jpg',
    workUrl: 'https://github.com/Darrenpig/5-axis-fluid-workstation',
    contribution: 'BSP 与能源优化方向联合创始人，参与 5 轴流体工作站与 MICA 验证项目。',
    destination: '待本人确认',
    pending: true,
  },
  {
    id: 'xu-longyi',
    name: '许珑译',
    cohort: '创社期',
    track: 'vision',
    role: '早期发起人 · 机器人算法工程师',
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/许珑译.jpg',
    workUrl: '/whitepapers/NEC新能源开发者社区-机器人.pdf',
    contribution: '负责机器人算法与 ROS 方向，参与人形机器人主线与低成本灵巧手项目。',
    destination: '待本人确认',
    pending: true,
  },
  {
    id: 'wen-zhiwei',
    name: '闻志伟（和尚）',
    cohort: '创社期',
    track: 'system',
    role: '早期发起人 · 社区赞助者',
    image: 'https://cdn.newenergycoder.club/images/src/image/developers/闻志伟.jpg',
    contribution: '早期社区发起者与支持者，参与团队技术方向建设。',
    destination: '待本人确认',
    pending: true,
  },
  {
    id: 'zhang-wangwang',
    name: '张旺旺',
    cohort: '2024–2026',
    track: 'electronics',
    role: '机器人运行时工程师',
    image: 'https://cdn.newenergycoder.club/images/src/image/maintainer/张旺旺.png',
    workUrl: '/team/member/zhang-wangwang-maintainer',
    contribution: '负责电控系统、运行时与系统稳定性，参与人形机器人与飞控通讯项目。',
    destination: '现役成员 · 去向待确认',
    pending: true,
  },
  {
    id: 'lu-wangchun',
    name: '卢王淳',
    cohort: '2025–2026',
    track: 'operations',
    role: '现任维护者 · 项目管理',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributer/卢王淳.jpg',
    contribution: '负责团队项目管理与社区运营，参与赞助与合作对接。',
    destination: '现役成员 · 去向待确认',
    pending: true,
  },
  {
    id: 'chong-yao',
    name: '崇瑶',
    cohort: '2025–2026',
    track: 'operations',
    role: '现任维护者 · 仓库运营',
    image: 'https://cdn.newenergycoder.club/images/src/image/contributors/崇瑶.jpg',
    contribution: '负责仓库运营与文档整理，支撑多个开源项目的资料沉淀。',
    destination: '现役成员 · 去向待确认',
    pending: true,
  },
]

export type MilestoneKind = 'competition' | 'release' | 'delivery' | 'community'

export interface MilestoneEntry {
  id: string
  date: string
  /** 日期展示文案（中英同用） */
  dateLabel: string
  kind: MilestoneKind
  titleZh: string
  titleEn: string
  descriptionZh: string
  descriptionEn: string
  /** 仅写有公开出处的结果，不写未核实的名次 */
  outcomeZh: string
  outcomeEn: string
  links: Array<{ label: string; url: string }>
}

export const MILESTONE_LABELS: Record<MilestoneKind, { zh: string; en: string }> = {
  competition: { zh: '赛事赛季', en: 'Competition' },
  release: { zh: '开源发布', en: 'Release' },
  delivery: { zh: '项目交付', en: 'Delivery' },
  community: { zh: '社区建设', en: 'Community' },
}

export const milestones: MilestoneEntry[] = [
  {
    id: 'robocon-2024',
    date: '2024',
    dateLabel: '2024',
    kind: 'competition',
    titleZh: 'ROBOCON 2024 赛季起步',
    titleEn: 'ROBOCON 2024 season begins',
    descriptionZh: '建立按赛季组织的工程目录，沉淀电控代码、预算表与赛场素材。',
    descriptionEn: 'Established a season-based engineering archive with electronics code, budgets and field footage.',
    outcomeZh: '2024 赛季资料仍在仓库中，可作为新赛季的结构模板。',
    outcomeEn: '2024 assets remain in the repo as a reusable season template.',
    links: [
      {
        label: '2024 赛季仓',
        url: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/2024-robocon',
      },
      { label: '赛场照片', url: '/gallery' },
    ],
  },
  {
    id: 'robocon-2025',
    date: '2025',
    dateLabel: '2025',
    kind: 'competition',
    titleZh: 'ROBOCON 2025 赛季工程扩展',
    titleEn: 'ROBOCON 2025 engineering expands',
    descriptionZh: '加入机械 STEP 图纸、气动装置选型与控制原理、Unitree M8010 驱动与电控组代码。',
    descriptionEn: 'Added mechanical STEP drawings, pneumatic selection and control notes, Unitree M8010 drivers and electronics code.',
    outcomeZh: '形成机械 / 电控 / 视觉 / 运营四个方向协同的完整赛季资产。',
    outcomeEn: 'A complete season archive organised across mechanical, electronics, vision and operations tracks.',
    links: [
      {
        label: '2025 赛季仓',
        url: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/2025-robocon',
      },
    ],
  },
  {
    id: 'fluid-workstation',
    date: '2025-03-19',
    dateLabel: '2025.03',
    kind: 'delivery',
    titleZh: '5 轴流体工作站立项',
    titleEn: '5-axis fluid workstation kick-off',
    descriptionZh: '基于树莓派 5、Modbus RTU 与 Qt/QML 的实验室设备研发，探索真实命题交付路径。',
    descriptionEn: 'Lab equipment development on Raspberry Pi 5, Modbus RTU and Qt/QML, exploring real-world delivery workflows.',
    outcomeZh: '仓库持续维护，成为横向项目与嵌入式工程的教学案例。',
    outcomeEn: 'Actively maintained as a teaching case for embedded engineering and commissioned work.',
    links: [
      { label: '项目仓库', url: 'https://github.com/Darrenpig/5-axis-fluid-workstation' },
      { label: '项目档案', url: '/projects' },
    ],
  },
  {
    id: 'ospp-2025',
    date: '2025-07',
    dateLabel: '2025.07',
    kind: 'community',
    titleZh: '开源之夏 2025 中选公示',
    titleEn: 'OSPP 2025 selections announced',
    descriptionZh: '社区成员参与开源之夏，相关中选名单由 OpenAtom openEuler 公开发布。',
    descriptionEn: 'Community members joined Summer of Open Source; selections were published by OpenAtom openEuler.',
    outcomeZh: '外部报道与中选公示可在媒体档案中核对。',
    outcomeEn: 'The public announcement is archived in the media coverage section.',
    links: [{ label: '媒体档案', url: '/sponsors#archive' }],
  },
  {
    id: 'robocon-2026',
    date: '2026',
    dateLabel: '2026',
    kind: 'competition',
    titleZh: 'CURC ROBOCON 2026 赛季工程',
    titleEn: 'CURC ROBOCON 2026 season engineering',
    descriptionZh: '机构 / 视觉 / 运营 SIG 协同，公开 M3508 电机 STM32H7 驱动工程与完整赛季目录。',
    descriptionEn: 'Mechanism, vision and operations SIGs collaborate, publishing an M3508 STM32H7 driver project and the full season tree.',
    outcomeZh: '赛季工程按目录开放，2026 赛季仍在进行中。',
    outcomeEn: 'Season material is open by directory; the 2026 season is still in progress.',
    links: [
      {
        label: '2026 赛季仓',
        url: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2026ROBOCON',
      },
    ],
  },
  {
    id: 'nec-hub',
    date: '2026-06-01',
    dateLabel: '2026.06',
    kind: 'release',
    titleZh: 'nec-hub 团队 AI 中台上线',
    titleEn: 'nec-hub team AI platform launched',
    descriptionZh: 'Cloudflare Workers + Vue 3 + MCP + D1/KV/R2 的工具中台，接入飞书 OAuth。',
    descriptionEn: 'A Cloudflare Workers + Vue 3 + MCP + D1/KV/R2 tool platform with Feishu OAuth.',
    outcomeZh: '提供在线服务与 MCP 接入指南，成为团队内部工具的新基座。',
    outcomeEn: 'Live service and MCP setup guide now form the base for internal tooling.',
    links: [
      { label: '在线平台', url: 'https://hub.newenergycoder.club/' },
      { label: 'MCP 指南', url: 'https://hub.newenergycoder.club/mcp' },
    ],
  },
  {
    id: 'solarglyph',
    date: '2026',
    dateLabel: '2026',
    kind: 'release',
    titleZh: 'SolarGlyph 光伏储能设计平台独立发布',
    titleEn: 'SolarGlyph released as a standalone product',
    descriptionZh: '从社区仓拆出的主线产品，覆盖阵列排布、8760 逐时仿真、IRR/NPV 与报告导出。',
    descriptionEn: 'A standalone product with array layout, 8760-hour simulation, IRR/NPV analysis and report export.',
    outcomeZh: '线上可直接体验，形成从勘测到投决报告的完整闭环。',
    outcomeEn: 'Available online with a complete flow from site survey to investment report.',
    links: [{ label: '项目档案', url: '/projects' }],
  },
]

/** 赞助致谢：把 i18n 中的赞助支持与具体项目/仓库关联；没有确认关联的项目留空。 */
export interface SponsorCredit {
  sponsorId: string
  projectLabel: string
  projectUrl?: string
  noteZh: string
  noteEn: string
}

export const sponsorCredits: SponsorCredit[] = [
  {
    sponsorId: 'ospp',
    projectLabel: '开源之夏 / OSPP',
    noteZh: '年度开源项目名额与导师资源，用于孵化和指导学生开源项目。',
    noteEn: 'Annual open-source project slots and mentor resources for student projects.',
  },
  {
    sponsorId: 'oshwhub',
    projectLabel: '开源硬件 / PCB 打样',
    noteZh: 'PCB 打样券与元器件采购支持，用于硬件项目原型验证。',
    noteEn: 'PCB prototyping credits and component sourcing for hardware prototypes.',
  },
  {
    sponsorId: 'cubemars',
    projectLabel: 'ROBOCON 赛季工程',
    projectUrl: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2026ROBOCON',
    noteZh: 'AK 系列电机与驱动套件，用于竞赛机器人动力系统。',
    noteEn: 'AK-series motors and driver kits for competition robot drivetrains.',
  },
  {
    sponsorId: 'huaweicloud',
    projectLabel: '嵌入式开发 / 边缘计算',
    noteZh: '开发板与云计算资源，用于嵌入式与边缘计算项目验证。',
    noteEn: 'Dev boards and cloud resources for embedded and edge-computing validation.',
  },
  {
    sponsorId: 'gpufree',
    projectLabel: '视觉算法 / 模型训练',
    noteZh: 'GPU 算力额度，用于视觉与 AI 模型训练任务。',
    noteEn: 'GPU compute credits for vision and AI model training.',
  },
  {
    sponsorId: 'huayi',
    projectLabel: 'ROBOCON 结构件',
    noteZh: '碳纤维板加工与亚克力切割，用于机器人结构件打样。',
    noteEn: 'Carbon-fibre machining and acrylic cutting for robot structural prototypes.',
  },
  {
    sponsorId: 'manifold',
    projectLabel: '空间感知模组',
    noteZh: '空间记忆模组与技术支持，用于三维重建相关课题。',
    noteEn: 'Spatial-memory modules and technical support for 3D reconstruction topics.',
  },
  {
    sponsorId: 'myactuator',
    projectLabel: 'RMD 电机 / 伺服系统',
    noteZh: '电机采购额度与驱动技术支持，用于机器人伺服系统。',
    noteEn: 'Motor purchase credits and driver support for robotic servo systems.',
  },
  {
    sponsorId: 'radish',
    projectLabel: '装配工具',
    noteZh: '精密螺丝刀与焊接工具，作为实验室装配标配。',
    noteEn: 'Precision screwdrivers and soldering tools as standard lab kit.',
  },
]

export type HardwareCategory = 'pcb' | 'structure' | 'firmware' | 'documentation'

export const HARDWARE_LABELS: Record<HardwareCategory, { zh: string; en: string }> = {
  pcb: { zh: 'PCB / 板卡', en: 'PCB / boards' },
  structure: { zh: '结构件 / 机械', en: 'Structure / mechanical' },
  firmware: { zh: '固件 / 软件', en: 'Firmware / software' },
  documentation: { zh: '文档 / 规范', en: 'Documentation' },
}

export interface HardwareEntry {
  id: string
  name: string
  category: HardwareCategory
  status: { zh: string; en: string }
  summary: { zh: string; en: string }
  tags: string[]
  repoUrl: string
  image?: string
}

export const hardwareModules: HardwareEntry[] = [
  {
    id: 'nearlink-controller',
    name: '星闪手柄（WS63）',
    category: 'pcb',
    status: { zh: '开发中', en: 'In development' },
    summary: {
      zh: '基于 WS63 模组的无线手柄工程，覆盖 OpenHarmony / LiteOS 与 SDK 配置。',
      en: 'Wireless controller project built on the WS63 module, covering OpenHarmony / LiteOS and SDK setup.',
    },
    tags: ['WS63', 'NearLink', 'OpenHarmony'],
    repoUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/projects/星闪手柄',
    image: '/images/projects/nearlink-controller.jpg',
  },
  {
    id: 'robocon-drive',
    name: 'M3508 电机 STM32H7 驱动',
    category: 'firmware',
    status: { zh: '2026 赛季', en: '2026 season' },
    summary: {
      zh: 'CURC ROBOCON 2026 赛季公开的电机驱动工程，可直接查看底盘控制代码。',
      en: 'Motor driver project published for the CURC ROBOCON 2026 season, with chassis control code.',
    },
    tags: ['STM32H7', 'M3508', 'ROBOCON'],
    repoUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions/CURC2026ROBOCON',
    image: '/images/projects/robocon-chassis.jpg',
  },
  {
    id: 'fluid-workstation',
    name: '5 轴流体工作站控制栈',
    category: 'firmware',
    status: { zh: '活跃维护', en: 'Actively maintained' },
    summary: {
      zh: '树莓派 5 + Modbus RTU + Qt/QML 的实验室设备控制栈，可复用到自动化实验平台。',
      en: 'Raspberry Pi 5 + Modbus RTU + Qt/QML control stack for lab equipment, reusable for automation platforms.',
    },
    tags: ['Raspberry Pi 5', 'Modbus RTU', 'Qt/QML'],
    repoUrl: 'https://github.com/Darrenpig/5-axis-fluid-workstation',
    image: '/images/projects/fluid-workstation.jpg',
  },
  {
    id: 'dexterous-hand',
    name: 'UMI 低成本灵巧手',
    category: 'structure',
    status: { zh: '开发中', en: 'In development' },
    summary: {
      zh: '空心杯电机、腱绳传动与模块化机械结构方案，含 UR5 路径规划资料。',
      en: 'Coreless motors, tendon transmission and modular mechanical structure, with UR5 path-planning material.',
    },
    tags: ['UR5', '腱绳传动', '模块化'],
    repoUrl:
      'https://github.com/necc-hub/new_energy_coder_club/blob/master/projects/research-horizontal/dexterous-hand.md',
  },
  {
    id: 'flight-control',
    name: 'PX4 双下位机通讯',
    category: 'firmware',
    status: { zh: '已归档', en: 'Archived' },
    summary: {
      zh: 'PX4-Autopilot + MAVLink 双下位机通讯与单手柄控制方案，保留为可复用参考。',
      en: 'PX4-Autopilot + MAVLink dual-lower-controller communication with single-controller input, kept as a reference.',
    },
    tags: ['PX4', 'MAVLink', 'C/C++'],
    repoUrl:
      'https://github.com/necc-hub/new_energy_coder_club/tree/master/projects/robotics/飞控通讯',
  },
  {
    id: '3d-printing',
    name: '3D 打印成型工艺库',
    category: 'structure',
    status: { zh: '活跃维护', en: 'Actively maintained' },
    summary: {
      zh: 'FDM 打印、CAD 建模、工艺优化与后处理经验，面向机器人结构件快速迭代。',
      en: 'FDM printing, CAD modelling, process optimisation and post-processing notes for rapid robot structure iteration.',
    },
    tags: ['FDM', 'CAD', '后处理'],
    repoUrl:
      'https://github.com/necc-hub/new_energy_coder_club/blob/master/projects/research-horizontal/3d-printing-sig.md',
    image: '/images/projects/3d-printing-parts.jpg',
  },
  {
    id: 'season-templates',
    name: '赛季工程目录模板',
    category: 'documentation',
    status: { zh: '模板', en: 'Template' },
    summary: {
      zh: '按赛季组织机械、电控、视觉与运营资料的目录规范，新项目可直接套用。',
      en: 'A season-based directory standard for mechanical, electronics, vision and operations material.',
    },
    tags: ['赛季模板', '文档规范'],
    repoUrl: 'https://github.com/necc-hub/new_energy_coder_club/tree/master/competitions',
  },
]

