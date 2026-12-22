import { maintainers, sigMaintainers, earlyFounders, developers, designers, contributors } from '../constants/team';
import { Translations } from '../types/translations';
import { learningTranslations } from '../constants/learning';
import { zhSponsorCasesTranslations } from '../constants/sponsorCases';

export const zhTranslations: Translations = {
  joinPage: {
    title: '加入我们的俱乐部',
    subtitle: '成为我们可持续编程社区的一员',
    form: {
      name: '姓名',
      email: '邮箱',
      phone: '电话',
      experience: '经验',
      interests: '兴趣',
      submit: '提交',
      submitting: '提交中...',
      success: '提交成功',
      error: '提交失败'
    },
    benefits: {
      title: '会员福利',
      networking: '网络建设',
      learning: '学习机会',
      projects: '项目参与',
      career: '职业发展'
    },
    wechat: {
      title: '微信群',
      description: '加入我们的微信群，了解最新更新、项目讨论和社区活动',
      id: '新能源编程俱乐部',
      copyButton: '复制群名',
      copied: '已复制！',
      qrHint: '扫一扫上方二维码，添加社区伙伴为好友，备注来意即可',
      memberQrTitle: '新成员微信群',
      backendQrTitle: '后端组报名表',
      backendQrHint: '扫码填写飞书收集表，申请加入后端组',
      addTips: '如何加入：',
      addTipsList: [
        '复制上面的群名',
        '打开微信',
        '搜索群名',
        '申请加入'
      ]
    },
    roadmap: {
      title: '您的旅程',
      description: '从申请到成为我们社区活跃成员的路径',
      steps: [
        {
          title: '提交申请',
          description: '填写我们的会员申请表，告诉我们您的兴趣、技能和动机',
          duration: '5-10分钟'
        },
        {
          title: '初步联系',
          description: '我们的团队成员将在24小时内通过电子邮件与您联系，安排介绍会议',
          duration: '24小时内'
        },
        {
          title: '介绍会议',
          description: '参加介绍会议，了解我们的项目、社区准则以及如何开始',
          duration: '30-45分钟'
        },
        {
          title: '项目分配',
          description: '根据您的兴趣和技能，我们将为您分配一个适合的项目团队',
          duration: '1-2天'
        },
        {
          title: '开始贡献',
          description: '开始参与您的项目团队，参加每周会议，并开始为开源项目做贡献',
          duration: '立即开始'
        }
      ]
    },
    cta: {
      title: '准备好加入了吗？',
      description: '迈出第一步，成为我们致力于可持续技术的充满活力的社区的一部分',
      addWechat: '添加微信群',
      viewProject: '查看我们的项目',
      tip: '我们迫不及待地想见到您！'
    }
  },
  join: {
    form: {
      title: '加入新能源编程俱乐部',
      subtitle: '填写此表格成为我们社区的一员',
      basicInfo: {
        title: '基本信息',
        description: '请提供您的基本联系信息',
        name: '姓名',
        email: '邮箱地址',
        phone: '电话号码',
        organization: '组织/公司',
        namePlaceholder: '请输入您的姓名',
        emailPlaceholder: '请输入您的邮箱地址',
        phonePlaceholder: '请输入您的电话号码',
        organizationPlaceholder: '请输入您的组织或公司'
      },
      roleInfo: {
        title: '角色信息',
        description: '告诉我们您的专业背景',
        role: '角色',
        rolePlaceholder: '请输入您的角色',
        experience: '经验',
        experiencePlaceholder: '描述您的经验',
        identityLabel: '身份',
        student: '学生',
        professional: '专业人士',
        freelancer: '自由职业者',
        other: '其他'
      },
      techStack: {
        title: '技术技能',
        description: '选择您的专业领域',
        frontend: '前端开发',
        backend: '后端开发',
        embedded: '嵌入式系统',
        ai: 'AI/机器学习',
        other: '其他',
        otherPlaceholder: '请说明其他技能',
        options: ['前端', '后端', '移动端', 'AI/ML', 'DevOps', '数据科学']
      },
      experience: {
        title: '经验与动机',
        description: '分享您的背景和目标',
        motivation: '动机',
        motivationPlaceholder: '您为什么想加入？',
        experienceLabel: '技术经验',
        motivationLabel: '动机',
        contributionLabel: '预期贡献',
        experiencePlaceholder: '描述您的技术背景',
        contributionPlaceholder: '您计划如何贡献？'
      },
      timeExpectation: {
        title: '时间投入',
        description: '帮助我们了解您的可用时间',
        expectationsLabel: '期望',
        expectationsPlaceholder: '您对俱乐部有什么期望？',
        availabilityLabel: '每周可用时间（小时）',
        selectPlaceholder: '选择您的可用时间',
        option1to2: '1-2小时',
        option3to5: '3-5小时',
        option6to10: '6-10小时',
        option10plus: '10+小时'
      },
      submit: {
        button: '提交申请',
        submitting: '提交中...',
        success: '申请已提交',
        successMessage: '感谢您的申请！我们将审核并尽快回复您。',
        error: '提交失败',
        errorMessage: '提交申请时出现错误，请重试。',
        consentPrefix: '我已阅读并同意',
        consentLink: '《隐私政策》',
        consentSuffix: '，允许俱乐部为审核与联络目的处理上述信息（姓名、邮箱、手机号、组织、技术栈等）。',
        consentRequired: '请先勾选同意隐私政策'
      }
    }
  },
  nav: {
    home: '首页',
    projects: '项目',
    innovation: '创新成果',
    events: '活动',
    resources: '资源',
    contact: '合作',
    team: '团队',
    sponsors: '赞助案例',
    alumni: '校友墙',
    timeline: '里程碑',
    engineering: '工程落地',
    gallery: '照片墙',
    login: '登录',
    logout: '退出',
    joinClub: '加入俱乐部',
    dashboard: '控制台',
    learning: '学习'
  },
  gallery: {
    title: '照片墙',
    description: '记录 NEC 机器人社区在 ROBOCON 赛场内外的精彩瞬间，见证代码与机械碰撞出的火花。',
    allAlbums: '全部相册',
    photoCount: '张照片',
    openLightbox: '查看大图',
    closeLightbox: '关闭',
    previousPhoto: '上一张',
    nextPhoto: '下一张',
    loading: '加载中...',
    loadError: '图片加载失败',
    noPhotos: '暂无照片',
    backToAlbums: '返回相册',
    viewCloudAlbum: '查看云相册',
    videosTitle: '赛场视频',
    videosDescription: 'ROBOCON 2026 国内选拔赛现场影像。'
  },
  hero: {
    tagline: '从200块生活费到竞赛机器人',
    title: '代码诞生于工程现场',
    titleHighlight: '而非PPT',
    description: '加入我们的社区，通过开源项目、技术研讨会和协作学习，推动可再生能源和可持续技术的发展。',
    joinCommunity: '探索开源项目',
    viewGithub: '查看Gitee',
    scanQRTitle: '新成员扫码了解',
    scanQRDesc: '微信扫一扫添加社区伙伴，备注姓名 + 学校/方向',
    morphWords: ['开源协作', '新能源科技', '机器人工程', '嵌入式开发', 'Vibe coding'],
    codingWorkshops: '编程工作坊',
    codingWorkshopsDesc: '每周动手编程工作坊',
    innovationProjects: '创新项目',
    innovationProjectsDesc: '可再生能源开源项目',
    industryConnections: '行业联系',
    industryConnectionsDesc: '与可持续技术领导者建立联系',
    stats: {
      commits: { value: 1350, suffix: '+', label: '次提交' },
      contributors: { value: 45, suffix: '+', label: '贡献者' },
      projects: { value: 15, suffix: '', label: '开源项目' }
    },
    techStack: ['嵌入式 C/C++', 'ROS/ROS2', '机械设计', 'Python', 'STM32', '机器视觉', 'PCB 设计']
  },
  about: {
    title: '关于我们',
    paragraph1: '新能源编程俱乐部是一个由学生主导的技术社区，致力于通过开源项目和协作学习推动可持续技术的发展。我们的使命是弥合可再生能源与软件开发之间的差距。',
    paragraph2: '成立于2024年，我们已经从一个小型学习小组发展成为一个充满活力的社区，拥有来自不同学科的活跃贡献者，包括计算机科学、电气工程、环境科学等。',
    paragraph3: '我们的项目涵盖人工智能、物联网、嵌入式系统和数据分析，所有这些都专注于解决可再生能源、能源效率和可持续技术方面的现实挑战。',
    learnMore: '了解更多',
    projectOrigin: {
      title: '项目起源',
      description: '代码、文档与协作',
      content: '我们的俱乐部最初是一个专注于太阳能预测的小型项目，现已发展成为一个综合性的可持续技术社区。我们的成长是由学生、教育工作者和行业专业人士的协作努力推动的。'
    },
    phase2: {
      title: '第二阶段：社区扩展',
      description: '超越初始项目',
      content: '随着我们早期项目的成功，我们将范围扩展到包括风能优化、智能电网技术和可持续交通解决方案，同时保持对开源开发的强烈关注。',
      viewRepos: '浏览 Gitee 仓库'
    },
    contributing: {
      title: '贡献',
      description: '我们如何构建社区',
      howToContribute: '如何贡献',
      steps: [
        '通过我们的Gitee仓库加入',
        '参加每周工作坊',
        '参与开源项目',
        '与团队成员协作',
        '分享知识和最佳实践'
      ],
      codeOfConduct: '行为准则',
      reportIssues: '报告问题',
      submitPR: '提交拉取请求'
    },
    license: {
      title: '许可证',
      description: '开源承诺',
      openSource: '我们所有的项目都在MIT许可证下开源',
      permissions: ['商业使用', '修改', '分发', '私人使用'],
      limitations: ['责任', '担保'],
      conditions: ['许可证和版权声明']
    }
  },
  manifesto: {
    title: '我们的宣言',
    p1: '一群在代码与梦想交汇处相遇的人——这里有深夜调试的学生，有追求优雅的开发者，也有痴迷于「如何让世界更高效、更清洁」的可持续技术信徒。',
    p2DifferentLabel: '我们不同',
    p2Different: '专业、背景，甚至喜欢的编程语言，都可能不一样。',
    p2SameLabel: '我们相同',
    p2Same: '相信技术向善，相信年轻的力量，相信「可持续」不是选择，而是必须。',
    p3: '在这里，好奇心是通行证，实践是通用语。我们不只是构建产品，更是在构建心中那个更绿色、更公平、更智能的未来。',
    slogan: '我们，是一个行动动词。'
  },
  team: {
    title: '我们是谁？',
    shortDescription: '遇见社区的建设者们——现任维护者、SIG 维护者、早期发起者、开发者、设计师与贡献者。',
    description: '一群在代码与梦想交汇处相遇的人。这里有深夜调试的学生，有追求优雅的开发者，有痴迷于「如何让世界更高效、更清洁」的可持续技术信徒。 我们不同——专业、背景、甚至喜欢的编程语言都可能不一样。但我们相同——相信技术向善，相信年轻的力量，相信可持续不是选择而是必须。 在这里，好奇心是通行证，实践是通用语。我们不只是构建产品，更是在构建心中那个更绿色、更公平、更智能的未来。 我们，是一个行动动词。',
    maintainerTitle: '现任维护者',
    sigMaintainerTitle: 'SIG 维护者',
    earlyFounderTitle: '早期发起者',
    developerTitle: '开发者',
    designerTitle: '设计师',
    contributorTitle: '贡献者',
    sponsorTitle: '赞助商',
    viewFullTeam: '查看完整团队',
    teamPhoto: '团队照片',
    analytics: {
      title: '团队分析',
      description: '基于 Gitee 与 GitHub 仓库全分支提交数据的团队组成分析',
      totalMembers: '总成员数',
      activeContributors: '活跃贡献者',
      giteeReference: '参考：Gitee项目贡献者页面',
      lastUpdated: '最后更新',
      roleDistribution: '角色分布',
      contributionStats: '贡献统计',
      showAllContributors: '展开其余 {count} 位',
      collapseContributors: '收起',
      mainResponsibilities: '主要职责',
      maintainerResponsibilities: '项目管理、代码审核、技术决策',
      sigMaintainerResponsibilities: '各技术方向维护、任务拆解与组内协作',
      earlyFounderResponsibilities: '早期方向探索、工程基线与社区建设',
      developerResponsibilities: '功能开发、Bug修复、技术实现',
      designerResponsibilities: '界面设计、用户体验、视觉规范',
      contributorResponsibilities: '文档编写、测试反馈、社区支持'
    },
    teamPhotoDescription: '团队成员在项目开发过程中的珍贵合影，记录了我们共同努力和协作的美好时光。',
    // 仅包含现任维护者本人——SIG 维护者与早期发起者在各自分组独立展示，不重复计入
    maintainers: maintainers.map(member =>
      member.id === 'darrenpig'
        ? {
            ...member,
            role: '实验室创始人 & BSP 嵌软工程师',
            bio: '专注于 AI 在能源优化中应用的可再生能源研究者，NEC 实验室发起人。',
          }
        : member,
    ),
    sigMaintainers,
    earlyFounders,
    developers: developers.map(member =>
      member.id === 'peng-keying' ? { ...member, name: '彭柯颖' } : member,
    ),
    designers,
    contributors,
    sponsors: [
      // 顺序必须与 constants/team.ts 中的 sponsorMetas 一一对应
      {
        role: '电机合作伙伴',
        bio: '专业电机解决方案提供商，专注高性能无刷电机及驱动系统。',
        tags: ['电机', '驱动系统'],
        supports: [
          { item: 'AK系列电机', quantity: '竞赛项目支持' },
          { item: '驱动器套件' },
          { item: '技术咨询支持' }
        ]
      },
      {
        role: '算力合作伙伴',
        bio: '提供GPU算力资源，助力AI模型训练与科研探索。',
        tags: ['GPU算力', 'AI训练'],
        supports: [
          { item: 'GPU算力代金券', quantity: '1000元额度' },
          { item: '模型训练资源' },
          { item: '科研算力支持' }
        ]
      },
      {
        role: '云计算合作伙伴',
        bio: '华为云提供开发板及云计算资源支持，助力嵌入式开发与边缘计算。',
        tags: ['开发板', '云计算'],
        supports: [
          { item: '香橙派开发板', quantity: '项目支持' },
          { item: '云服务器资源' },
          { item: '技术文档支持' }
        ]
      },
      {
        role: '硬件合作伙伴',
        bio: '专业碳纤维及工程塑料加工，提供机器人结构件定制服务。',
        tags: ['碳纤维', '结构加工'],
        supports: [
          { item: '碳纤维板加工' },
          { item: '亚克力切割' },
          { item: '结构件打样' }
        ]
      },
      {
        role: '战略合作伙伴',
        bio: '中国科学院软件研究所、华为技术有限公司、中科南京软件技术研究院联合主办，专注开源人才培养。',
        tags: ['学生项目', '技术孵化'],
        supports: [
          { item: '开源项目资助', quantity: '年度项目名额' },
          { item: '导师资源对接' },
          { item: '社区活动支持' }
        ]
      },
      {
        role: '战略合作伙伴',
        bio: '常州工学院光电工程学院，为 NEC 团队提供学院层面的战略合作支持，涵盖实验室资源、竞赛指导与学科实践场景。',
        tags: ['学院支持', '实验室资源', '竞赛指导'],
        supports: [
          { item: '实验室与场地资源支持' },
          { item: '竞赛备赛与技术指导' },
          { item: '学科交叉实践场景' }
        ]
      },
      {
        role: '金牌赞助商',
        bio: '专注于智能空间感知与三维重建技术的研发与应用。',
        tags: ['3D打印', '创新科技'],
        supports: [
          { item: '空间记忆模组' },
          { item: '技术咨询支持' }
        ]
      },
      {
        role: '金牌赞助商',
        bio: '嘉立创旗下开源硬件平台（OSHWHUB），提供 EDA、PCB 打样与元器件供应链一站式服务；团队控制板与驱动板在此完成打样和装配，硬件文件开源。',
        tags: ['PCB 打样', '开源硬件', '实物有据'],
        supports: [
          { item: '控制板与驱动板打样' },
          { item: '教育价打样服务', quantity: '2026-06 发票 840.88 元' },
          { item: 'PCB打样券与元器件采购支持' },
          { item: '开源广场项目展示' }
        ]
      },
      {
        role: '电机合作伙伴',
        bio: '专业RMD电机及驱动解决方案提供商，专注高性能伺服系统。',
        tags: ['RMD电机', '伺服系统'],
        supports: [
          { item: 'RMD电机采购额度', quantity: '1万元' },
          { item: '驱动器技术支持' },
          { item: '批量采购优惠' }
        ]
      },
      {
        role: '工具合作伙伴',
        bio: '专业精密工具品牌，专注电子维修与机器人组装工具。',
        tags: ['精密工具', '螺丝刀'],
        supports: [
          { item: '精密螺丝刀套装', quantity: '团队标配' },
          { item: '焊接工具套件' },
          { item: '维修工作台' }
        ]
      },
      {
        role: '连接器合作伙伴 · 已签协议',
        bio: '高电流连接器与线束品牌。2024 年 11 月协议提供 600 元免费连接器，2026 年两轮按指导价采购 971 件、994.28 元，装机照片与致谢文案已交付。',
        tags: ['连接器', '已签协议', '装机实拍'],
        supports: [
          { item: '600 元免费连接器额度', quantity: '2024-11 协议' },
          { item: '两轮指导价采购', quantity: '971 件 / 994.28 元' },
          { item: 'XT30 / MR30 系列装机与文案' }
        ]
      },
      {
        role: '技术社区伙伴',
        bio: '嵌入式与国产 SoC 技术社区。2025 年星闪开发小车经 openEuler 社区打板经费落地，团队成立星闪工作小组并完成手柄联调。',
        tags: ['星闪开发板', '技术社区', '实物有据'],
        supports: [
          { item: '星闪开发小车' },
          { item: '开发资料与社区问答' },
          { item: '手柄联合调试' }
        ]
      },
      {
        role: '设备支持伙伴',
        bio: '显示设备品牌。当前仅保留公开合作方记录，拟对接视觉调试与展示设备；具体支持物品、交付状态和使用场景待双方确认。',
        tags: ['显示设备', '明细待确认', '官网公开合作方'],
        supports: [
          { item: '拟对接：调试与展示用显示设备' },
          { item: '支持物品与交付状态待双方确认' }
        ]
      },
      {
        role: '教育优惠赞助 · 2025–2026',
        bio: '大疆 DJI 已于 2025–2026 赛季提供教育优惠支持，感谢其对 NEC 机器人竞赛与工程实践的支持。本条仅记录已确认的教育优惠，不扩展为其他权益承诺。',
        tags: ['教育优惠', '已确认支持', '2025–2026'],
        supports: [
          { item: '2025–2026 赛季教育优惠', quantity: '已确认支持' },
          { item: '竞赛与工程实践设备支持咨询' }
        ]
      },
      {
        role: '接触中 · 未计入已获赞助',
        bio: '已对接市场部提出本体、队服、展板露出与技术复盘方案，并发布一条品牌笔记；团队另自费购买 8010 关节电机，未确认产品支持。',
        tags: ['接触中', '关节电机', '品牌笔记'],
        supports: [
          { item: '小红书品牌笔记', quantity: '已发布' },
          { item: '教育价或样品支持洽谈' },
          { item: '队服与展板露出方案' }
        ]
      },
      {
        role: '洽谈中 · 未计入已获赞助',
        bio: 'Wera 维拉工具合作正在洽谈中，拟围绕精密工具与团队装配维护需求推进；目前仅作合作跟踪，尚未确认产品支持，不计入已获赞助。Logo 待正式材料补充后替换。',
        tags: ['洽谈中', '精密工具', '团队装配'],
        supports: [
          { item: '精密工具合作洽谈进行中' },
          { item: '团队装配与维护工具需求对接' }
        ]
      },
      {
        role: '实时操作系统伙伴',
        bio: '国产开源实时操作系统 RT-Thread，为机器人电控与实时控制提供操作系统基础；团队 MICA 混合关键部署项目以 RT-Thread 作为实时域验证。',
        tags: ['实时操作系统', 'RTOS', '嵌入式'],
        supports: [
          { item: 'RT-Thread 操作系统与 BSP 支持' },
          { item: 'MICA 混合关键部署验证' },
          { item: '嵌入式实时控制技术资料' }
        ]
      }
    ],
    sponsorCases: zhSponsorCasesTranslations,
    sponsorSection: {
      title: '合作伙伴 & 赞助商',
      subtitle: '感谢以下组织为 NEC 社区提供的技术支持与资源赞助',
      levelNames: {
        strategic: '战略合作伙伴',
        gold: '金牌赞助商',
        silver: '银牌赞助商',
        bronze: '铜牌赞助商',
        partner: '社区合作伙伴'
      },
      goldGroupTitle: '金牌赞助商',
      silverBronzeGroupTitle: '银牌 & 铜牌',
      supportLabel: '支持内容',
      visitWebsite: '访问官网',
      ctaTitle: '成为我们的合作伙伴',
      ctaDescription: '支持开源工程教育，与 NEC 社区共同成长',
      ctaButton: '联系我们'
    },
    filterLabels: {
      all: '全部成员',
      maintainers: '现任维护者',
      sigMaintainers: 'SIG 维护者',
      earlyFounders: '早期发起者',
      developers: '开发者',
      designers: '设计师',
      contributors: '贡献者'
    },
    statsLabels: {
      maintainers: '现任维护者',
      maintainersDesc: '当前负责社区治理与协作的维护者',
      sigMaintainers: 'SIG 维护者',
      sigMaintainersDesc: '各技术方向负责人',
      earlyFounders: '早期发起者',
      earlyFoundersDesc: '参与社区早期建设的发起成员',
      developers: '开发者',
      developersDesc: '技术开发人员',
      designers: '设计师',
      designersDesc: 'UI/UX设计师',
      contributors: '贡献者',
      contributorsDesc: '社区贡献者',
      roleTypeHeader: '角色类型',
      countHeader: '人数',
      percentageHeader: '占比'
    },
    directionNames: {
      control: '电控系统',
      embedded: '嵌入式开发',
      vision: '机器视觉',
      mechanical: '机械结构',
      algorithm: '算法与控制',
      ai: '人工智能',
      robotics: '机器人中间件',
      fullstack: '全栈开发',
      hardware: '硬件设计',
      industrial: '工业设计',
      devops: 'DevOps / 工具链',
      communication: '通信协议',
      system: '系统架构',
      localization: '定位导航',
    },
    memberExplorer: {
      title: '发现协作者',
      description: '按姓名、角色、技能或项目找到成员',
      searchLabel: '搜索',
      searchPlaceholder: '姓名、角色、技能或项目...',
      resultCount: '共 {count} 位成员',
      clearFilters: '清除筛选',
      noResults: '未找到匹配成员',
      viewProfile: '查看档案',
      relationFilter: '关系范围',
      groupLabel: '成员类别',
      graph: {
        title: '协作关系图',
        description: '基于共同项目与技术方向的成员关联',
        projectMode: '项目',
        directionMode: '技术方向',
        selectLabel: '选择焦点',
        noRelations: '暂无满足条件的关系网络',
        graphNotShown: '图中未显示',
        relatedMembers: '相关成员',
        memberListLabel: '关联成员',
        projectEvidence: '共同项目',
        directionEvidence: '共同方向',
        openProfile: '打开档案',
      },
    },
    memberProfile: {
      backToTeam: '返回团队',
      notFoundTitle: '未找到成员',
      notFoundDescription: '该成员档案不存在或尚未公开。',
      untitledSkills: '暂未填写技能标签',
      untitledProjects: '暂未关联项目',
      noPublicContact: '暂未公开联系方式',
      copyLink: '复制档案链接',
      linkCopied: '链接已复制',
      copyInvitation: '复制协作邀约',
      invitationCopied: '邀约已复制',
      copyFailed: '复制失败，请手动选择下方文本',
      invitationTitle: '协作邀约',
      collaboratorsTitle: '直接协作者',
      noCollaborators: '现有公开资料不足以生成关系',
      sharedProjects: '共同项目',
      sharedDirections: '共同方向',
      profileTitle: '成员档案',
      techDirections: '技术方向',
      derivedDirections: '由技能标签推导',
      skillsTitle: '技能深度',
      tagsTitle: '技能标签',
      projectsTitle: '参与项目',
      projectDetails: '项目职责',
      viewAllProjects: '查看全部项目',
      techMapTitle: '技术方向图谱',
    },
    insights: {
      title: '团队分析',
      directionCoverage: '技术方向覆盖',
      directionCoverageDescription: '每个方向关联的成员数及占比（成员可属于多个方向）',
      projectParticipation: '项目参与分布',
      projectParticipationDescription: '有成员关联的公开项目及其参与人数',
      profileCompleteness: '资料完整度',
      profileCompletenessDescription: '有技能标签、项目关联或公开联系方式的成员数',
      hasSkills: '有技能标签',
      hasProjects: '有项目关联',
      hasContact: '有公开联系方式',
      multiDirectionNote: '注：成员可属于多个方向，方向占比不可相加为 100%。',
      contributionSnapshot: '贡献快照',
      noDirectionData: '暂无方向数据',
      noProjectData: '暂无项目数据',
    },
  },
  cta: {
    title: '准备好开始了吗？',
    description: '加入我们的社区，参与可持续技术项目',
    getStarted: '立即开始'
  },
  common: {
    loading: '加载中...',
    error: '出现错误',
    success: '成功',
    cancel: '取消',
    confirm: '确认',
    save: '保存',
    edit: '编辑',
    delete: '删除',
    back: '返回',
    next: '下一步',
    previous: '上一步'
  },
  notFound: {
    title: '页面未找到',
    description: '您寻找的页面不存在。',
    returnHome: '返回首页'
  },
  projects: {
    title: 'NEC HUB 项目库',
    description:
      '每一个项目都对应一个真实仓库：机械图纸、嵌入式代码、仿真模型、赛季复盘与技能库，全部可以直接拿走、复用，也欢迎你来接手。',
    filterTitle: '筛选项目',
    expandFilters: '展开筛选',
    collapseFilters: '收起筛选',
    filterAll: '全部',
    filterAI: 'AI 与技能库',
    filterIoT: '物联网与工业',
    filterEmbedded: '嵌入式系统',
    filterRobotics: '机器人与竞赛',
    filterResearch: '科研横向与系统',
    filterWeb: 'Web 与平台',
    filterMobile: '移动应用',
    filterOther: '其他',
    filterDocs: '文档与知识库',
    viewProject: '在线访问',
    viewCode: '查看代码',
    technologies: '技术栈',
    author: '维护者',
    date: '立项',
    heroBadge: 'NEC HUB · 开源项目库',
    heroHint: '点开任意项目，看看仓库里有什么、适合谁、怎么参与。',
    searchPlaceholder: '搜索项目、技术栈或维护者…',
    noResults: '没有符合条件的项目，换个关键词或分类试试。',
    resetFilters: '重置筛选',
    statusActive: '活跃维护',
    statusDevelopment: '开发中',
    statusSeasonal: '按赛季推进',
    statusArchived: '阶段归档 · 可接手',
    liveDemo: '在线访问',
    viewDetails: '项目详情',
    detailsTitle: '项目详情',
    overviewTitle: '这个项目在做什么',
    sharedTitle: '仓库里可以分享什么',
    sharedHint: '以下内容均来自项目仓库，可直接查看与复用',
    audienceTitle: '适合谁参与',
    contributeTitle: '你可以怎么参与',
    statusLabel: '当前状态',
    startedLabel: '立项时间',
    linksTitle: '相关链接',
    copyLink: '复制项目链接',
    copied: '链接已复制',
    sourceNote: '介绍内容整理自项目仓库 README 与文档；若与仓库最新情况不符，以仓库为准。',
    ctaTitle: '有一个想法，或者想认领一个课题？',
    ctaDescription:
      'NEC 的项目大多从一句“要不我们试试”开始。你可以带着想法来，也可以从现有仓库的 issue 和课题清单里认领一件小事。',
    ctaButton: '加入 NEC',
    ctaContribute: '查看贡献指南',
    statProjects: '个项目',
    statDomains: '个方向',
    statLive: '个可在线体验',
    featuredTitle: '🔥 热门项目',
    featuredDescription:
      '从竞赛赛季工程到实验室仓储系统，这些都是仓库里真实在跑的项目，点开就能看代码和文档。',
    browseRepos: 'NEC HUB 全部仓库',
    viewAllProjects: '查看所有项目'
  },
  events: {
    title: '活动日常 / NEC Daily',
    description: 'NEC 的日常节奏：A416 组会、台架测试、赛季备赛与出征复盘——只收录有公开出处或群内可核验记录的节点。',
    filterTitle: '筛选活动',
    expandFilters: '展开筛选',
    collapseFilters: '收起筛选',
    upcoming: '即将开始',
    past: '已结束',
    noUpcoming: '暂无即将开始的活动',
    noPast: '暂无已结束的活动',
    registerNow: '立即注册',
    learnMore: '了解更多',
    viewDetails: '查看详情',
    eventDate: '日期',
    location: '地点',
    participants: '参与者',
    category: '类别',
    filterAll: '全部',
    filterWorkshop: '工作坊',
    filterHackathon: '黑客马拉松',
    filterSeminar: '研讨会',
    filterCompetition: '竞赛',
    filterNetworking: '网络活动',
    filterCulture: '文化建设',
    necDailyNote: 'A416 实验室日常',
    necRecordNote: 'NEC 赛季记录',
    promo: {
      eyebrow: '媒体资料包',
      title: '宣传资料 · 抖音 / 小红书发布素材',
      description:
        '赛场视频、官方照片和可直接复制的发布文案集中在这一节，配好文案就能发抖音、小红书、Bilibili。素材全部来自站内画廊与 CDN 原图，不另行编造账号主页。',
      mediaTitle: '赛场视频',
      mediaDescription: 'ROBOCON 2026 国内选拔赛现场影像，可直接在线播放或下载原片剪辑。',
      imagesTitle: '宣传图片',
      imagesDescription: '竖版封面预览，点开看原图或下载原图，按需裁切成 3:4 / 9:16 发布。',
      copiesTitle: '发布文案（点按复制）',
      copiesDescription: '按平台整理了标题、正文与标签，点「复制」粘贴到对应 App 即可发布。',
      copy: '复制文案',
      copied: '文案已复制，去发布吧',
      copyFailed: '复制失败，请长按文本手动复制',
      openOriginal: '看原图',
      downloadImage: '下载原图',
      downloadVideo: '下载视频',
      viewGallery: '在画廊查看来源相册',
      viewGuide: '查看 ROBOCON 2026 参赛指南',
      sourceLabel: '来源',
      guidesTitle: '搭配资料',
      officialTitle: '官方账号',
      officialDescription: 'Bilibili 与小红书为官方主页（链接由俱乐部提供）；公众号暂无公开直达链接，请扫页面底部二维码关注，或在对应 App 内搜索「新能源编程俱乐部」。',
      note: '资料来源：站内画廊 CDN 原图、赛场视频与参赛指南。发布时请保留出处，图片版权归 NEC 与赛事主办方共有。',
      scanHint: '公众号：扫页面底部二维码关注（站内口径，见 llms-full.txt）。抖音、小红书主页均以本站「官方账号」区链接为准。',
    }
  },
  resources: {
    title: '学习资源',
    description: '获取可持续技术开发的精选资源',
    officialTitle: 'NEC 重要资产',
    officialDescription: '项目、文档、团队与媒体矩阵——从资源中心直达 NEC 官方入口。',
    filterTitle: '筛选资源',
    expandFilters: '展开筛选',
    collapseFilters: '收起筛选',
    searchPlaceholder: '搜索资源...',
    filterAll: '全部',
    filterTutorials: '教程',
    filterTools: '工具',
    filterBooks: '书籍',
    filterCourses: '课程',
    filterDocumentation: '文档',
    noResults: '未找到资源',
    viewResource: '查看资源',
    downloadResource: '下载',
    freeResource: '免费',
    paidResource: '付费',
    difficulty: '难度',
    beginner: '初级',
    intermediate: '中级',
    advanced: '高级',
    category: '类别',
    author: '作者',
    rating: '评分',
    sortBy: '排序方式',
    sortOrder: '排序',
    sortByRating: '评分',
    sortByTitle: '标题',
    sortByDifficulty: '难度',
    sortByType: '类型',
    ascending: '升序',
    descending: '降序',
    totalResources: '共 {count} 个资源'
  },
  contact: {
    title: '联系我们',
    description: '如有疑问、合作或伙伴关系，请与我们的团队联系',
    getInTouch: '联系我们',
    contactInfo: '联系信息',
    followUs: '关注我们',
    channelsDescription: '您也可以通过以下方式与我们取得联系。',
    followUsDescription: '在社交平台关注我们，获取最新动态与新闻。',
    form: {
      name: '姓名',
      email: '邮箱',
      subject: '主题',
      message: '消息',
      namePlaceholder: '您的姓名',
      emailPlaceholder: 'your.email@example.com',
      subjectPlaceholder: '我们如何帮助您？',
      messagePlaceholder: '请详细说明您的询问...',
      sendMessage: '发送消息',
      sending: '发送中...',
      messageSent: '消息发送成功！',
      messageError: '发送消息失败。请重试。',
      introText: '请填写下方表单，我们会尽快与您联系。',
      toastSuccessDescription: '我们会尽快与您取得联系。',
      toastErrorDescription: '请检查您的网络连接并重试。'
    },
    info: {
      address: '新北区辽河路666号，东一门，玉衡楼 A416',
      phone: '+86 158 9600 0818',
      email: 'community@newenergycoder.club',
      hours: '周一至周五：上午9点 - 下午6点'
    },
    infoLabels: {
      address: '地址',
      phone: '电话',
      email: '邮箱',
      hours: '办公时间'
    },
    social: {
      gitee: 'Gitee',
      wechat: '微信',
      email: '邮箱'
    },
    businessOperations: {
      title: '商务与运营联系',
      description: '赞助合作与社区事务请按事项联系对应负责人。',
      business: {
        label: '商务合作',
        role: '黄奕 · NEC-2027 ROBOCON 副队长 / 商务对接',
        email: 'yi.huang@newenergycoder.club',
        phone: '+86 19851680404'
      },
      operations: {
        label: '运营与场务',
        role: '崇瑶 · 活动与实验室协同',
        email: 'chongyao@newenergycoder.club'
      },
      community: {
        label: '社区邮箱',
        email: 'community@newenergycoder.club'
      }
    },
    application: {
      title: 'NEC官网上线申请',
      description: '申请加入NEC官网，展示您的项目与成果。',
      applyNow: '立即申请'
    }
  },
  // Getting Started 页面翻译
  gettingStarted: {
    hero: {
      title: '新能源编程俱乐部',
      description: '探索新能源技术的无限可能，从编程开始改变世界',
      buttons: {
        joinClub: '加入俱乐部',
        viewProjects: '查看项目',
        visitSite: '访问官网'
      }
    },
    stats: {
      learnersTitle: '学习者',
      learnersDesc: '活跃学习者',
      completedProjectsTitle: '完成项目',
      completedProjectsDesc: '项目完成数',
      averageRatingTitle: '平均评分',
      averageRatingDesc: '学员满意度',
      successRateTitle: '成功率',
      successRateDesc: '学习成功率'
    },
    directions: {
      title: '选择你的技术方向',
      description: '根据你的兴趣和职业规划，选择最适合的学习路径',
      coreSkills: '核心技能',
      projectsSuffix: '个项目',
      startLearning: '开始学习',
      embedded: {
        title: '嵌入式开发',
        description: '学习嵌入式系统开发，掌握硬件与软件结合的核心技术',
        skills: ['C/C++', 'FreeRTOS', '硬件调试', '通信协议'],
        duration: '6-8个月'
      },
      gui: {
        title: 'GUI界面开发',
        description: '掌握跨平台图形界面开发，创建美观实用的桌面应用',
        skills: ['Qt/QML', 'UI设计', '跨平台开发', '用户体验'],
        duration: '4-6个月'
      },
      algorithm: {
        title: '算法与数据结构',
        description: '深入学习算法设计与优化，提升编程思维和解决问题的能力',
        skills: ['算法设计', '数据结构', '性能优化', '数学建模'],
        duration: '8-12个月'
      },
      structurePrint: {
        title: '结构打印开发',
        description: '面向3D结构打印的设计、切片与控制开发',
        skills: ['CAD建模', '切片软件', '材料工艺', 'G-code/控制'],
        duration: '5-7个月'
      }
    },
    quickGuides: {
      title: '快速上手指南',
      description: '跟随我们的指南，快速开始你的新能源编程之旅',
      stepsLabel: '步骤：',
      items: {
        setup: {
          title: '环境搭建',
          description: '快速搭建开发环境，开始你的编程之旅',
          steps: [
            '选择适合的开发工具',
            '安装必要的软件包',
            '配置开发环境',
            '运行第一个程序'
          ],
          estimatedTime: '30分钟'
        },
        firstGoodIssue: {
          title: '第一个好的问题',
          description: '寻找并解决你的第一个Good Issue，开始为开源项目做贡献',
          steps: [
            '浏览项目Issue列表',
            '筛选Good First Issue标签',
            '理解问题描述和要求',
            'Fork项目并创建分支',
            '实现解决方案',
            '提交Pull Request'
          ],
          estimatedTime: '25分钟'
        },
        firstProject: {
          title: '第一个项目',
          description: '通过实际项目快速上手，掌握基础开发流程',
          steps: [
            '选择入门项目',
            '理解项目结构',
            '编写核心代码',
            '测试和调试',
            '项目部署'
          ],
          estimatedTime: '2小时'
        },
        community: {
          title: '加入社区',
          description: '融入学习社区，获得更多支持和交流机会',
          steps: [
            '注册俱乐部账号',
            '完善个人资料',
            '加入学习小组',
            '参与讨论交流'
          ],
          estimatedTime: '15分钟'
        }
      }
    },
    baseTutorials: {
      title: '基础教程',
      description: '从零开始学习编程基础知识和核心概念',
      introTitle: '编程入门',
      introDesc: '编程基础概念和思维方式，了解新能源编程的应用领域和发展前景',
      fundamentalsTitle: '编程基础',
      fundamentalsDesc: '变量、函数、控制结构等基础知识，掌握编程的核心概念和语法',
      startLearning: '开始学习'
    },
    trainingResources: {
      title: '培训资源',
      description: '丰富的学习资源，助你快速提升技能',
      githubRepoTitle: 'GitHub 仓库',
      githubRepoDesc: '查看项目源码和贡献代码',
      visitGithub: '访问 GitHub',
      docsTitle: '技术文档',
      docsDesc: '详细的技术文档和API参考',
      viewDocs: '查看文档',
      videosTitle: '视频教程',
      videosDesc: '观看实战项目视频教程',
      watchVideos: '观看视频',
      communityTitle: '社区交流',
      communityDesc: '加入社区讨论和交流',
      joinDiscussion: '加入讨论'
    }
  },
  dashboard: {
    title: '控制台',
    welcome: '欢迎回来，',
    memberSince: '会员自',
    logout: '退出',
    myProjects: {
      title: '我的项目',
      description: '管理和跟踪您对我们开源项目的贡献',
      noProjects: '暂无项目',
      viewGithub: '查看Gitee'
    },
    upcomingEvents: {
      title: '即将开始的活动',
      description: '及时了解即将开始的工作坊和活动',
      noEvents: '暂无即将开始的活动',
      viewAll: '查看所有活动'
    },
    myActivity: {
      title: '我的活动',
      description: '跟踪您的贡献和社区参与度',
      contributions: '贡献',
      eventsAttended: '参加的活动',
      projectsCompleted: '完成的项目'
    },
    quickActions: {
      title: '快捷操作',
      submitProject: '提交新项目',
      registerEvent: '注册活动',
      viewResources: '查看资源',
      contactUs: '联系我们'
    }
  },
  footer: {
    clubName: '新能源编程俱乐部',
    description: '通过协作开发构建可持续技术',
    navigation: '导航',
    resources: '资源',
    contact: '联系',
    learningMaterials: '学习资料',
    electronicsBasics: '工程知识库',
    electronicsQuiz: '工程刷题站',
    releaseNotes: '更新说明',
    joinClub: '加入NEC仓库实验室',
    gettingStarted: '入门文档',
    techRoadmap: {
      title: '技术路线',
      description: '专业的技术发展指导'
    },
    address: '江苏省常州市新北区辽河路666号常州工学院辽河路校区玉衡A416仓库实验室',
    copyright: '© 2025-2026 新能源编程俱乐部。代码基于 MIT License 开源。'
  },
  
  // 学习路径和技术路线翻译
  learning: learningTranslations.zh,
  displayRatio: {
    title: '显示比例调整器',
    description: '调整卡片显示比例，查看不同比例下的视觉效果',
    aspectRatioLabel: '显示比例',
    viewDetails: '查看详情',
    noMatchingContent: '没有找到匹配的内容',
    aspectRatios: {
      square: '正方形 (1:1)',
      video: '视频比例 (16:9)',
      traditional: '传统比例 (4:3)',
      portrait: '竖直比例 (3:4)',
      widescreen: '宽屏比例 (16:10)',
      ultrawide: '超宽比例 (21:9)'
    }
  }
};
