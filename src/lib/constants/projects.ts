export interface Project {
  title: string
  description: string
  category: string
  status: 'active' | 'development' | 'completed'
  tags: string[]
  githubUrl?: string
  giteeUrl?: string
  demoUrl?: string
  participants?: number
}

export const GITEE_REPO = 'https://gitee.com/darrenpig/new_energy_coder_club'
export const GITHUB_REPO = 'https://github.com/necc-hub/new_energy_coder_club'
export const CONTRIBUTING_URL = `${GITHUB_REPO}/blob/master/CONTRIBUTING.md`
export const ISSUES_URL = `${GITHUB_REPO}/issues`
export const SECURITY_URL = `${GITHUB_REPO}/security/advisories/new`
export const LICENSE_URL = `${GITEE_REPO}/blob/master/LICENSE.md`

// 基于 Gitee 仓库目录整理的项目数据
export const hotProjects: Project[] = [
  {
    title: '2025 ROBOCON',
    description: '全国大学生机器人竞赛ROBOCON 2025赛季项目，包含机器人设计、控制系统和竞赛策略。',
    category: '🏆 竞赛项目',
    status: 'active',
    tags: ['机器人', 'ROS', '嵌入式', '控制系统', 'C++'],
    giteeUrl: `${GITEE_REPO}/tree/master/competitions/2025-robocon`,
    participants: 12
  },
  {
    title: '人形机器人开发',
    description: 'Duma小型人形机器人项目，开源人形机器人硬件设计和软件控制系统。',
    category: '🤖 机器人项目',
    status: 'active',
    tags: ['人形机器人', 'Arduino', '3D打印', '舵机控制', '步态规划'],
    giteeUrl: `${GITEE_REPO}/tree/master/projects/robotics/人形机器人`,
    participants: 8
  },
  {
    title: '5轴流体工作站',
    description: '基于树莓派 5 与 Modbus 的流体工作站监控系统，包含传感器采集、Qt 上位机和预测性维护文档。',
    category: '🧠 AI项目',
    status: 'development',
    tags: ['AI', 'Python', '数据分析', '物联网', 'TensorFlow'],
    giteeUrl: `${GITEE_REPO}/tree/master/projects/5axis-fluid-workstation`,
    participants: 6
  },
  {
    title: '星闪技术开发',
    description: '新一代无线通信技术NearLink的研发和应用，支持低功耗高速通信。',
    category: '⚡ 嵌入式项目',
    status: 'active',
    tags: ['NearLink', '无线通信', '嵌入式', 'C', '物联网'],
    giteeUrl: `${GITEE_REPO}/tree/master/projects/星闪手柄`,
    participants: 5
  },
  {
    title: 'MICA验证项目',
    description: 'MICA关键性验证项目，包含完整的文档系统和自动化部署配置。',
    category: '🔬 科研项目',
    status: 'active',
    tags: ['验证测试', 'GitHub Actions', '自动化', '文档系统'],
    giteeUrl: `${GITEE_REPO}/tree/master/projects/research-horizontal/mica-validation`,
    participants: 4
  },
  {
    title: '灵巧手项目',
    description: '人形机器人UMI低成本灵巧手项目，实现精细操作控制。',
    category: '🦾 机器人项目',
    status: 'development',
    tags: ['灵巧手', '精密控制', '传感器', '机械设计'],
    githubUrl: `${GITHUB_REPO}/blob/master/projects/research-horizontal/dexterous-hand.md`,
    participants: 7
  }
]
