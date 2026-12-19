// NEC 官方重要资产入口
// 与学习资源分开维护：这里只收录已验证可达的官网 / 文档 / 项目 / 团队 / 媒体入口。

export interface OfficialAsset {
  id: string
  label: string
  labelEn: string
  description: string
  descriptionEn: string
  url: string
  icon: 'globe' | 'github' | 'book' | 'box' | 'users' | 'media' | 'sparkles' | 'palette'
  color: string
  tags: string[]
}

export const officialAssets: OfficialAsset[] = [
  {
    id: 'docs-home',
    label: 'NEC 文档站',
    labelEn: 'NEC Docs',
    description: '嵌入式、机械、GUI、算法与设计的完整文档入口。',
    descriptionEn: 'Complete docs for embedded, mechanical, GUI, algorithm and design tracks.',
    url: 'https://docs.newenergycoder.club/',
    icon: 'book',
    color: 'from-sky-500/20 to-cyan-500/5 border-sky-500/30',
    tags: ['Documentation', 'Mintlify'],
  },
  {
    id: 'start-here',
    label: '从这开始',
    labelEn: 'Start Here',
    description: '新成员学习路径与社区协作指南。',
    descriptionEn: 'Learning paths and collaboration guide for new members.',
    url: 'https://docs.newenergycoder.club/start-here',
    icon: 'globe',
    color: 'from-cyan-500/20 to-blue-500/5 border-cyan-500/30',
    tags: ['Onboarding', 'Learning'],
  },
  {
    id: 'project-gallery',
    label: 'NEC 项目库',
    labelEn: 'Project Gallery',
    description: '15 个真实开源项目，覆盖机器人、新能源与工具链。',
    descriptionEn: '15 real open-source projects across robotics, energy and tooling.',
    url: '/projects',
    icon: 'box',
    color: 'from-blue-500/20 to-indigo-500/5 border-blue-500/30',
    tags: ['Projects', 'Open Source'],
  },
  {
    id: 'website-repo',
    label: '官网主仓库',
    labelEn: 'Website Repository',
    description: '官网源码与内容协作入口，欢迎提交 Issue 与 PR。',
    descriptionEn: 'Source and content collaboration for this site — issues and PRs welcome.',
    url: 'https://github.com/necc-hub/newenergycoder.club',
    icon: 'github',
    color: 'from-slate-500/20 to-slate-700/5 border-slate-500/30',
    tags: ['GitHub', 'Contributing'],
  },
  {
    id: 'docs-repo',
    label: '文档站仓库',
    labelEn: 'Docs Repository',
    description: 'NEC 文档站源码，面向所有贡献者开放。',
    descriptionEn: 'Source of the NEC documentation site, open to all contributors.',
    url: 'https://github.com/necc-hub/docs',
    icon: 'github',
    color: 'from-zinc-500/20 to-slate-700/5 border-zinc-500/30',
    tags: ['GitHub', 'Docs'],
  },
  {
    id: 'team-roster',
    label: '招新名册',
    labelEn: 'Recruit Roster',
    description: '当前成员、贡献者与早期维护者名录。',
    descriptionEn: 'Current members, contributors and early maintainers.',
    url: '/team/roster',
    icon: 'users',
    color: 'from-violet-500/20 to-purple-500/5 border-violet-500/30',
    tags: ['Team', 'Community'],
  },
  {
    id: 'sponsors',
    label: '赞助与合作案例',
    labelEn: 'Sponsors & Partners',
    description: '支持 NEC 社区与赛事的合作方案例展示。',
    descriptionEn: 'Partners and sponsors supporting the community and competitions.',
    url: '/sponsors',
    icon: 'sparkles',
    color: 'from-amber-500/20 to-orange-500/5 border-amber-500/30',
    tags: ['Sponsors', 'Partnership'],
  },
  {
    id: 'brand-system',
    label: '品牌视觉规范',
    labelEn: 'Brand Visual System',
    description: 'NEC 蓝黑工业品牌体系：色板、排版、几何与物料落地。',
    descriptionEn: 'NEC blue-black industrial brand system: palette, type, geometry and assets.',
    url: '/docs/brand/visual-system',
    icon: 'palette',
    color: 'from-teal-500/20 to-emerald-500/5 border-teal-500/30',
    tags: ['Brand', 'Design'],
  },
  {
    id: 'nec-hub',
    label: 'nec-hub 团队中台',
    labelEn: 'nec-hub Platform',
    description: '团队 AI 中台、MCP 服务与内部工具入口。',
    descriptionEn: 'Team AI platform, MCP services and internal tooling.',
    url: 'https://hub.newenergycoder.club/',
    icon: 'box',
    color: 'from-indigo-500/20 to-blue-500/5 border-indigo-500/30',
    tags: ['Platform', 'MCP'],
  },
  {
    id: 'bilibili',
    label: 'Bilibili 官方主页',
    labelEn: 'Bilibili Channel',
    description: '机器人制作、赛场记录与项目演示视频。',
    descriptionEn: 'Robot builds, competition records and project demos.',
    url: 'https://space.bilibili.com/438904165',
    icon: 'media',
    color: 'from-pink-500/20 to-rose-500/5 border-pink-500/30',
    tags: ['Media', 'Video'],
  },
  {
    id: 'learning-paths',
    label: '五大学习路径',
    labelEn: 'Learning Paths',
    description: '嵌入式入门路线，机械 / GUI / 算法 / 设计方向同步开放。',
    descriptionEn: 'Embedded starter path, with mechanical, GUI, algorithm and design tracks.',
    url: '/learning/embedded',
    icon: 'book',
    color: 'from-green-500/20 to-lime-500/5 border-green-500/30',
    tags: ['Learning', 'Paths'],
  },
]
