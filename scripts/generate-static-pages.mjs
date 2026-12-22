/**
 * 静态 SEO 页面生成器
 *
 * 在 vite build 之后执行：以 Vite 产出的 dist/index.html（SPA 壳）为模板，
 * 为每个关键路由替换 title / description / keywords / canonical / og / JSON-LD，
 * 并注入该路由专属的 <noscript> 正文，输出到 dist/<route>/index.html。
 *
 * 与 SPA 的关系：
 *   - Vercel 对实际存在的静态文件优先于 catch-all rewrite，因此 /<route> 直接返回
 *     这份带正确 head 的 HTML；文件内仍带 <div id="root"> 与 module script，
 *     真实用户拿到后 React 正常 hydrate，SPA 行为不变。
 *   - 不执行 JS 的爬虫看到的是该路由专属的标题、描述与正文，而非首页内容。
 *   - 不再生成 dist/seo/** 重复页（历史上这些页面 index,follow 且进了 sitemap，
 *     与正式路由构成重复内容）。
 */

import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const distDir = resolve(__dirname, '../dist');

const SITE_URL = 'https://www.newenergycoder.club';
const SITE_NAME = '新能源编程俱乐部 NEC';
const DEFAULT_OG_IMAGE = 'https://cdn.newenergycoder.club/images/public/og-image.svg';

/** 转义注入 HTML 文本节点/属性用的特殊字符（页面元数据均为受控常量，仍防御一层） */
const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 各路由的 SEO 元数据 + 静态内容（中文为主） */
const PAGES = [
  {
    path: '/',
    lastmod: '2026-08-12', changefreq: 'weekly', priority: '1.0',
    title: '新能源编程俱乐部 NEC - 机器人×新能源开源社区 | New Energy Coder Club',
    description:
      '新能源编程俱乐部（New Energy Coder Club，简称 NEC）是面向 ROBOCON 等机器人竞赛与真实工程项目的开源开发者社区，提供嵌入式/机械/GUI/算法/设计五大方向的学习路径，拥有 A416 线下实验室与模块化工程基线。',
    keywords:
      '新能源编程俱乐部,New Energy Coder Club,NEC,ROBOCON,机器人竞赛,开源社区,嵌入式,STM32,RT-Thread,机器人,A416实验室',
    heading: '新能源编程俱乐部 (New Energy Coder Club / NEC)',
    body: `
      <p><strong>NEC</strong> 是一个面向 <strong>ROBOCON 等机器人竞赛</strong> 与 <strong>真实工程项目</strong> 的开源开发者社区，
      以「<strong>模块化工程基线 + 新手友好贡献路径 + 线上协作 × A416 线下实验室</strong>」为核心特色。
      我们致力于连接、启发和赋能新能源与机器人领域的开发者，通过开源协作推动可持续技术的发展。</p>

      <h2>社区特色</h2>
      <ul>
        <li><strong>模块化工程基线</strong>：可直接复用的机器人/嵌入式工程模板，新成员专注业务逻辑</li>
        <li><strong>新手友好</strong>：good-first-issue 任务池 + mentor 1对1 辅导 + 完善贡献指南</li>
        <li><strong>线上协作 × A416 线下实验室</strong>：Gitee + 飞书 + 实体实验室硬件调试</li>
      </ul>

      <h2>五大技术方向</h2>
      <ul>
        <li><strong>嵌入式</strong>：STM32 / ESP32 / RT-Thread / C/C++</li>
        <li><strong>机械</strong>：SolidWorks / 3D 打印 / 结构仿真</li>
        <li><strong>GUI</strong>：Qt / React / Flutter</li>
        <li><strong>算法</strong>：ROS / OpenCV / SLAM / 路径规划</li>
        <li><strong>设计</strong>：Figma / 品牌 / 交互</li>
      </ul>

      <h2>热门板块</h2>
      <ul>
        <li><a href="${SITE_URL}/projects">项目展示</a> - 开源项目与工程实践</li>
        <li><a href="${SITE_URL}/events">活动中心</a> - 技术分享、工作坊、比赛动态</li>
        <li><a href="${SITE_URL}/team">团队介绍</a> - 核心成员与贡献者</li>
        <li><a href="${SITE_URL}/innovation">创新中心</a> - 新能源×机器人交叉探索</li>
        <li><a href="${SITE_URL}/join">加入我们</a> - 新成员申请</li>
        <li><a href="${SITE_URL}/resources">资源中心</a> - 教程、文档、工具</li>
      </ul>
    `,
  },
  {
    path: '/projects',
    lastmod: '2026-08-12', changefreq: 'weekly', priority: '0.9',
    title: '项目展示',
    description:
      '新能源编程俱乐部成员的开源项目展示：嵌入式系统、机器人、AI 物联网、Web 与移动应用等创新实践。',
    keywords: 'NEC项目,开源项目,ROBOCON机器人,嵌入式项目,新能源项目',
    heading: '项目展示 - NEC 新能源编程俱乐部',
    body: `
      <p>NEC 社区成员在机器人竞赛（ROBOCON）、嵌入式系统、新能源技术等领域的开源项目集合。</p>
      <h2>代表性项目</h2>
      <ul>
        <li><strong>ROBOCON 2024/2025 机器人控制系统</strong>：全开源的竞赛机器人解决方案</li>
        <li><strong>模块化嵌入式基线工程</strong>：STM32 HAL + RT-Thread 的开箱即用模板</li>
        <li><strong>NEC 官网</strong>：本站点，MIT 协议开源</li>
      </ul>
      <p>更多项目请访问 <a href="https://gitee.com/nec-community">Gitee 组织</a>。</p>
    `,
  },
  {
    path: '/events',
    lastmod: '2026-08-12', changefreq: 'weekly', priority: '0.9',
    title: '活动中心',
    description:
      '新能源编程俱乐部活动日历：工作坊、黑客松、技术分享、RoboMaster 等机器人竞赛与开发者线下聚会。',
    keywords: 'NEC活动,机器人竞赛,技术分享,工作坊,黑客松,ROBOCON',
    heading: '活动中心 - NEC 新能源编程俱乐部',
    body: `
      <p>NEC 定期举办技术分享、工作坊、黑客松与机器人竞赛相关活动，覆盖线上直播与线下 A416 实验室两个场景。</p>
      <h2>活动类型</h2>
      <ul>
        <li><strong>技术分享</strong>：每周一次的内部技术沙龙</li>
        <li><strong>工作坊</strong>：嵌入式/机械/算法等方向的实战工作坊</li>
        <li><strong>竞赛</strong>：ROBOCON、RoboMaster 等机器人竞赛集训与参赛</li>
        <li><strong>开源之夏</strong>：每年参与的 OSPP 开源项目活动</li>
      </ul>
    `,
  },
  {
    path: '/team',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.8',
    title: '团队介绍',
    description:
      '认识 NEC 新能源编程俱乐部的现任维护者、SIG 维护者、早期发起者与贡献者：硬件组、软件组、算法组、设计组，覆盖机器人全栈开发。',
    keywords: 'NEC团队,新能源编程俱乐部成员,开源贡献者,Maintainer,SIG,早期发起者,机器人团队',
    heading: '团队介绍 - NEC 新能源编程俱乐部',
    body: `
      <p>NEC 是一个由学生主导的开源社区，团队成员按角色分为现任维护者、SIG 维护者、早期发起者、Developer、Designer、Contributor 六类，
      按方向覆盖嵌入式、机械、GUI、算法、设计五大领域。</p>
      <h2>核心方向</h2>
      <ul>
        <li><strong>硬件组</strong>：嵌入式开发、PCB 设计、传感器融合</li>
        <li><strong>软件组</strong>：上位机、Web、移动应用</li>
        <li><strong>算法组</strong>：SLAM、视觉、路径规划</li>
        <li><strong>设计组</strong>：品牌、UI/UX、视觉</li>
      </ul>
    `,
  },
  {
    path: '/engineering',
    lastmod: '2026-12-20', changefreq: 'monthly', priority: '0.8',
    title: '赞助致谢 · 招新任务 · 开源硬件目录',
    description:
      'NEC 工程落地页：把赞助资源对应到具体项目，按机械、电控、视觉、运营四部门给出入门任务，提供可检索的开源硬件与模块 BOM 索引。',
    keywords: 'NEC赞助致谢,招新任务,开源硬件,BOM目录,机械,电控,视觉算法,运营宣发',
    heading: '赞助致谢 · 招新任务 · 开源硬件目录',
    body: `
      <p>把资源、任务与模块一起交到新人手里：赞助致谢写清楚用途与项目，入门任务对应四个部门，硬件目录只收录仓库里能查到出处的模块。</p>
      <h2>01 // CREDIT</h2>
      <p>不做单纯 logo 墙：每一条都写明赞助了什么、用在哪个项目或开源方向上。</p>
      <h2>02 // ONBOARDING</h2>
      <p>机械、电控、视觉算法、运营宣发四个方向各有入门门槛、常用工具链和第一个练手任务。</p>
      <h2>03 // BOM INDEX</h2>
      <p>已验证可复用的 PCB 板卡、结构件、固件包与文档，每条都指向真实仓库。</p>
    `,
  },
  {
    path: '/alumni',
    lastmod: '2026-12-20', changefreq: 'monthly', priority: '0.7',
    title: '往届成员与校友去向墙',
    description:
      '按届别和方向归档 NEC 往届成员：可核验的贡献记录、代表作与待确认的去向。',
    keywords: 'NEC校友,往届成员,毕业去向,机器人竞赛,开源社区',
    heading: '往届成员与校友去向墙',
    body: `
      <p>按届别、赛季与方向归档往届成员。这里只写团队内可核验的贡献与公开代表作；毕业去向需本人确认后才展示。</p>
      <h2>01 // ARCHIVE</h2>
      <p>按机械、电控、视觉、运营、系统五个方向归档，每条包含贡献说明、代表作与去向状态。</p>
      <h2>02 // CONTRIBUTE</h2>
      <p>如果你是 NEC 往届成员，欢迎补充毕业去向、现职与公开主页。我们只展示你愿意公开的信息。</p>
    `,
  },
  {
    path: '/timeline',
    lastmod: '2026-12-20', changefreq: 'monthly', priority: '0.8',
    title: '赛事与技术里程碑时间线',
    description:
      '按时间轴串起 NEC 的 ROBOCON 赛季、开源版本发布、真实项目交付与社区建设节点。',
    keywords: 'NEC里程碑,ROBOCON,开源发布,项目交付,技术积累',
    heading: '赛事与技术里程碑时间线',
    body: `
      <p>只看有公开出处的节点：ROBOCON 赛季目录、开源发布、横向项目交付与社区记录。这里不写未核实的名次。</p>
      <h2>01 // RECORD</h2>
      <p>从 2024 ROBOCON 赛季到 2026 赛季工程，节点直接链接到赛季仓库、项目档案或公开报道。</p>
      <h2>02 // SOURCE</h2>
      <p>若你发现缺漏，欢迎提交更正，我们按证据更新。</p>
    `,
  },
  {
    path: '/innovation',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.8',
    title: '创新中心',
    description:
      'NEC 新能源编程俱乐部创新中心：太阳能、风能、储能、电动车、核能等新能源技术与机器人、AI、物联网的交叉探索，开源项目孵化与技术趋势洞察。',
    keywords: '新能源,创新中心,机器人,太阳能,储能,电动车,AI,物联网,开源孵化',
    heading: '创新中心 - NEC 新能源编程俱乐部',
    body: `
      <p>创新中心是 NEC 探索新能源与机器人、AI、物联网交叉领域的孵化平台，覆盖太阳能、风能、储能、电动车、核能等技术方向。</p>
      <h2>研究方向</h2>
      <ul>
        <li><strong>太阳能</strong>：光伏 MPPT、智能追踪</li>
        <li><strong>储能</strong>：BMS、超级电容、氢能</li>
        <li><strong>电动车</strong>：电驱动、整车控制</li>
        <li><strong>机器人×新能源</strong>：巡检机器人、光伏清扫机器人</li>
      </ul>
    `,
  },
  {
    path: '/join',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.9',
    title: '加入我们',
    description:
      '加入 NEC 新能源编程俱乐部：面向机器人与新能源方向的学生开发者，提供新手友好贡献路径、mentor 1对1 辅导、A416 线下实验室与真实项目实践。',
    keywords: '加入NEC,新能源编程俱乐部招新,机器人社区加入,开源社区申请,学生社团',
    heading: '加入我们 - NEC 新能源编程俱乐部',
    body: `
      <p>NEC 欢迎对机器人、嵌入式、新能源技术感兴趣的同学加入。无论你是零基础新手还是有经验的开发者，都有适合你的参与方式。</p>
      <h2>加入流程</h2>
      <ol>
        <li><strong>了解我们</strong>：浏览项目介绍和团队文化</li>
        <li><strong>技术准备</strong>：准备基础开发环境和技能</li>
        <li><strong>提交申请</strong>：填写加入申请表单</li>
        <li><strong>等待审核</strong>：团队审核您的申请</li>
        <li><strong>欢迎加入</strong>：获得邀请，开始协作之旅</li>
      </ol>
      <p><a href="${SITE_URL}/join/form">立即申请 →</a></p>
    `,
  },
  {
    path: '/resources',
    lastmod: '2026-08-12', changefreq: 'weekly', priority: '0.8',
    title: '学习资源',
    description:
      '新能源编程俱乐部精选学习资源：嵌入式开发、机器人、算法、GUI 与机械设计教程、文档、工具与开源库。',
    keywords: '嵌入式学习资源,机器人教程,STM32教程,ROS教程,新能源学习',
    heading: '学习资源 - NEC 新能源编程俱乐部',
    body: `
      <p>NEC 为成员精选嵌入式开发、机器人、算法、GUI、机械设计等方向的学习资源，包含教程、文档、工具与开源库。</p>
      <h2>资源分类</h2>
      <ul>
        <li><strong>嵌入式</strong>：STM32 HAL、RT-Thread、FreeRTOS</li>
        <li><strong>机器人</strong>：ROS、ROS2、MoveIt、Gazebo</li>
        <li><strong>算法</strong>：SLAM、视觉、控制理论</li>
        <li><strong>工具</strong>：Git、Docker、CI/CD</li>
      </ul>
    `,
  },
  {
    path: '/vendors',
    lastmod: '2026-12-23', changefreq: 'weekly', priority: '0.7',
    title: '厂商手册与选型资料',
    description:
      'NEC 合作伙伴与赞助商官方画册、用户手册、工程图与选型入口统一索引：CubeMars、脉塔智能 MyActuator、留形科技 Manifold Tech、香橙派 OrangePi 等。',
    keywords: 'CubeMars手册,脉塔智能RMD,MyActuator,留形科技Odin1,香橙派开发板,厂商选型',
    heading: '厂商手册与选型资料 - NEC 新能源编程俱乐部',
    body: `
      <p>汇总 NEC 合作伙伴与赞助商的官方画册、用户手册、工程图与下载入口，资料链接指向厂商官方网站。</p>
      <h2>厂商索引</h2>
      <ul>
        <li><strong>CubeMars</strong>：AK / AKE / AKH 模组、无框力矩电机、驱动板（型号级手册索引）</li>
        <li><strong>脉塔智能 MyActuator</strong>：产品总手册、RMD-X 行星减速、直驱、谐波系列</li>
        <li><strong>留形科技 Manifold Tech</strong>：Odin1 / Odin1 Lite / Q9000、MindCloud Studio 手册</li>
        <li><strong>香橙派 OrangePi</strong>：AIpro / 鲲鹏 Pro / 5 系等型号用户手册与镜像</li>
      </ul>
    `,
  },
  {
    path: '/contact',
    lastmod: '2026-08-12', changefreq: 'yearly', priority: '0.7',
    title: '联系我们',
    description:
      '联系 NEC 新能源编程俱乐部：技术讲座、竞赛赞助、联合孵化、人才推荐等合作洽谈。线上通过 Gitee/微信/邮件，线下 A416 实验室欢迎来访。',
    keywords: 'NEC联系方式,新能源编程俱乐部合作,开源社区赞助,机器人社区合作',
    heading: '联系我们 - NEC 新能源编程俱乐部',
    body: `
      <p>欢迎通过以下渠道与 NEC 新能源编程俱乐部取得联系：</p>
      <h2>联系方式</h2>
      <ul>
        <li><strong>Gitee</strong>：<a href="https://gitee.com/nec-community">gitee.com/nec-community</a></li>
        <li><strong>邮箱</strong>：22230635@czu.cn</li>
        <li><strong>线下</strong>：A416 实验室</li>
      </ul>
      <h2>合作形式</h2>
      <ul>
        <li>技术讲座 / 工作坊</li>
        <li>竞赛赞助</li>
        <li>联合项目孵化</li>
        <li>人才推荐</li>
      </ul>
    `,
  },
  {
    path: '/learning/embedded',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.7',
    title: '嵌入式学习路径',
    description:
      'NEC 嵌入式学习路径：从 C 语言基础到 STM32 HAL、RT-Thread 实时操作系统、传感器融合与机器人底层控制的完整成长路线。',
    keywords: '嵌入式学习,STM32教程,RT-Thread,C语言,机器人控制',
    heading: '嵌入式学习路径 - NEC',
    body: `
      <p>覆盖从 C 语言基础到 STM32 HAL、RT-Thread 实时操作系统、传感器融合与机器人底层控制的完整学习路径。</p>
      <h2>学习阶段</h2>
      <ul>
        <li><strong>入门</strong>：C 语言、单片机基础、GPIO/UART/I2C/SPI</li>
        <li><strong>进阶</strong>：STM32 HAL 库、中断、DMA、定时器</li>
        <li><strong>高级</strong>：RT-Thread、设备驱动、通信协议</li>
        <li><strong>实战</strong>：机器人底层控制项目</li>
      </ul>
    `,
  },
  {
    path: '/learning/electronics',
    lastmod: '2026-12-20', changefreq: 'monthly', priority: '0.8',
    title: '电控学习路径',
    description:
      'NEC 电控学习路径：从电路基础、单片机最小系统到电机驱动、电源设计与机器人电控实战的完整成长路线。',
    keywords: '电控学习,电路基础,电机驱动,STM32,机器人电控',
    heading: '电控学习路径 - NEC',
    body: `
      <p>覆盖从电路基础到电机驱动、电源设计与机器人电控实战的完整学习路径。</p>
      <h2>学习阶段</h2>
      <ul>
        <li><strong>入门</strong>：电路基础、万用表使用、焊接与面包板实验</li>
        <li><strong>进阶</strong>：STM32 最小系统、PWM、ADC、通信接口</li>
        <li><strong>高级</strong>：电机驱动、电源设计、传感器融合与闭环控制</li>
        <li><strong>实战</strong>：ROBOCON 机器人电控系统开发</li>
      </ul>
    `,
  },
  {
    path: '/learning/electronics/quiz',
    lastmod: '2026-12-20', changefreq: 'monthly', priority: '0.7',
    title: '电控学习测验',
    description: 'NEC 电控学习路径配套测验，帮助成员巩固电路基础、单片机与电机驱动知识。',
    keywords: '电控测验,电路基础,单片机,电机驱动',
    heading: '电控学习测验 - NEC',
    body: '<p>电控学习路径的配套测验，检验电路基础、单片机与电机驱动知识掌握情况。</p>',
  },
  {
    path: '/updates/electronics-learning',
    lastmod: '2026-12-20', changefreq: 'yearly', priority: '0.6',
    title: '电控学习路径更新',
    description: 'NEC 电控学习路径的发布记录与更新说明。',
    keywords: 'NEC更新,电控学习,发布记录',
    heading: '电控学习路径更新 - NEC',
    body: '<p>电控学习路径的发布记录与更新说明，包含新增章节与勘误。</p>',
  },
  {
    path: '/learning/mechanical',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.7',
    title: '机械学习路径',
    description:
      'NEC 机械学习路径：SolidWorks 三维建模、3D 打印、结构仿真、传动机构设计与机器人本体开发的完整成长路线。',
    keywords: '机械设计,SolidWorks,3D打印,机器人结构,传动机构',
    heading: '机械学习路径 - NEC',
    body: `
      <p>覆盖 SolidWorks 三维建模、3D 打印、结构仿真、传动机构设计与机器人本体开发的完整学习路径。</p>
    `,
  },
  {
    path: '/learning/gui',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.7',
    title: 'GUI 学习路径',
    description:
      'NEC GUI 学习路径：Qt / React / Flutter 三大主流框架，覆盖机器人上位机、调试工具与可视化大屏的开发。',
    keywords: 'Qt教程,React教程,Flutter,机器人上位机,GUI开发',
    heading: 'GUI 学习路径 - NEC',
    body: `
      <p>覆盖 Qt / React / Flutter 三大主流框架，适用于机器人上位机、调试工具与可视化大屏的开发。</p>
    `,
  },
  {
    path: '/learning/algorithm',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.7',
    title: '算法学习路径',
    description:
      'NEC 算法学习路径：ROS / OpenCV / SLAM / 路径规划，覆盖机器人自主导航、视觉识别与决策规划的完整成长路线。',
    keywords: 'ROS教程,SLAM,OpenCV,路径规划,机器人算法',
    heading: '算法学习路径 - NEC',
    body: `
      <p>覆盖 ROS / OpenCV / SLAM / 路径规划，适用于机器人自主导航、视觉识别与决策规划。</p>
    `,
  },
  {
    path: '/learning/designer',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.7',
    title: '设计学习路径',
    description:
      'NEC 设计学习路径：Figma、品牌视觉、交互设计，覆盖社区视觉、项目展示与产品原型的完整成长路线。',
    keywords: 'Figma教程,UI设计,品牌设计,交互设计',
    heading: '设计学习路径 - NEC',
    body: `
      <p>覆盖 Figma、品牌视觉、交互设计，适用于社区视觉、项目展示与产品原型开发。</p>
    `,
  },
  {
    path: '/team/roster',
    title: '新成员名册',
    description: '认识加入 NEC 的新成员，了解他们的技术方向。',
    keywords: 'NEC,新能源编程俱乐部,新成员名册',
    heading: '新成员名册',
    body: '<p>认识加入 NEC 的新成员，了解他们的技术方向。</p>',
  },
  {
    path: '/sponsors',
    title: '赞助案例',
    description: '了解 NEC 社区的赞助伙伴、合作案例与支持方式。',
    keywords: 'NEC,新能源编程俱乐部,赞助案例',
    heading: '赞助案例',
    body: '<p>了解 NEC 社区的赞助伙伴、合作案例与支持方式。</p>',
  },
  {
    path: '/docs/technical',
    lastmod: '2026-08-12', changefreq: 'weekly', priority: '0.7',
    title: '技术文档',
    description: '查阅 NEC 机器人开发与工程实践技术文档。',
    keywords: 'NEC,新能源编程俱乐部,技术文档',
    heading: '技术文档',
    body: '<p>查阅 NEC 机器人开发与工程实践技术文档。</p>',
  },
  {
    path: '/join/form',
    lastmod: '2026-08-12', changefreq: 'yearly', priority: '0.6',
    title: '加入申请表',
    description: '通过飞书表单提交加入新能源编程俱乐部的申请。',
    keywords: 'NEC,新能源编程俱乐部,加入申请表',
    heading: '加入申请表',
    body: '<p>通过飞书表单提交加入新能源编程俱乐部的申请。</p>',
  },
  {
    path: '/gallery',
    lastmod: '2026-08-12', changefreq: 'monthly', priority: '0.6',
    title: '社区相册',
    description: '浏览 NEC 社区活动、比赛与工程实践的影像记录。',
    keywords: 'NEC,新能源编程俱乐部,社区相册',
    heading: '社区相册',
    body: '<p>浏览 NEC 社区活动、比赛与工程实践的影像记录。</p>',
  },
];

/** 通用 Organization + WebPage JSON-LD */
function baseJsonLd(page) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: '新能源编程俱乐部',
      alternateName: ['New Energy Coder Club', 'NEC', 'NEC 社区'],
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE, width: 1200, height: 630 },
      description:
        '面向 ROBOCON 等机器人竞赛与真实工程项目的开源开发者社区，以模块化工程基线、新手友好贡献路径、线上协作 × A416 线下实验室为核心特色。',
      sameAs: ['https://gitee.com/nec-community', 'https://github.com/necc-hub'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}${page.path}#webpage`,
      url: `${SITE_URL}${page.path}`,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'zh-CN',
    },
  ];
}

/** 该路由专属 <noscript> 正文（爬虫/无 JS 环境可见） */
function renderNoscript(page) {
  return `<noscript>
      <div style="max-width: 800px; margin: 40px auto; padding: 20px; font-family: system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif; line-height: 1.8; color: #cbd5e1;">
        <h1>${page.heading}</h1>
        ${page.body}
        <p style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #334155; color: #64748b; font-size: 14px;">
          本区域为静态保底内容，完整交互体验请启用 JavaScript 访问。
          LLM 站点说明：<a href="${SITE_URL}/llms.txt" style="color:#1FA9E8">/llms.txt</a> |
          <a href="${SITE_URL}/llms-full.txt" style="color:#1FA9E8">/llms-full.txt</a>
        </p>
      </div>
    </noscript>`;
}

/**
 * 基于 Vite 产出的 SPA index.html 模板，生成某路由的静态 HTML：
 * 替换 head 元数据与 JSON-LD，并把首页 <noscript> 换成该路由专属正文。
 */
function renderRoutePage(page, template) {
  const fullTitle = `${page.title} | ${SITE_NAME} - New Energy Coder Club`;
  const pageUrl = `${SITE_URL}${page.path}`;
  const jsonLd = JSON.stringify(baseJsonLd(page));

  let html = template;

  // <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`);

  // description / keywords
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(page.description)}" />`
  );
  html = html.replace(
    /<meta name="keywords" content="[^"]*"\s*\/?>/,
    `<meta name="keywords" content="${escapeHtml(page.keywords)}" />`
  );

  // canonical
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${pageUrl}" />`
  );

  // Open Graph
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapeHtml(page.description)}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${pageUrl}" />`);

  // Twitter
  html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`);
  html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`);

  // JSON-LD：首页的 @graph（含 FAQPage）只保留在首页，子路由换成 Organization + WebPage
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${jsonLd}</script>`
  );

  // noscript：换成该路由专属正文
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, renderNoscript(page));

  for (const expected of [
    `<title>${escapeHtml(fullTitle)}</title>`,
    `name="description" content="${escapeHtml(page.description)}"`,
    `rel="canonical" href="${pageUrl}"`,
    renderNoscript(page),
  ]) {
    if (!html.includes(expected)) throw new Error(`SEO 模板未匹配: ${page.path} ${expected.slice(0, 32)}`);
  }
  return html;
}

async function writeSitemaps(directory) {
  for (const toutiao of [false, true]) {
    const namespace = toutiao ? '' : ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', `<urlset${namespace}>`];
    for (const page of PAGES) {
      lines.push('  <url>', `    <loc>${SITE_URL}${page.path}</loc>`);
      for (const key of toutiao ? ['lastmod'] : ['lastmod', 'changefreq', 'priority']) {
        if (page[key]) lines.push(`    <${key}>${page[key]}</${key}>`);
      }
      lines.push('  </url>');
    }
    lines.push('</urlset>', '');
    await writeFile(join(directory, toutiao ? 'sitemap-toutiao.xml' : 'sitemap.xml'), lines.join('\n'));
  }
}

async function main() {
  // 同步 public 快照供 IndexNow 和开发服务器使用；生产构建直接写入 dist。
  if (process.argv.includes('--sitemap-only')) return writeSitemaps(resolve(__dirname, '../public'));
  await writeSitemaps(distDir);
  console.log('[seo-pages] 开始按路由生成静态页面...');

  const templatePath = join(distDir, 'index.html');
  let template;
  try {
    template = await readFile(templatePath, 'utf8');
  } catch {
    console.error('[seo-pages] 错误：dist/index.html 不存在，请先运行 vite build');
    process.exit(1);
  }

  let written = 0;
  for (const page of PAGES) {
    // 首页保持 Vite 模板原样（head 与 JSON-LD @graph 已是最全版本）
    if (page.path === '/') continue;
    const html = renderRoutePage(page, template);
    const filePath = join(distDir, page.path, 'index.html');
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, html, 'utf8');
    written++;
    console.log(`[seo-pages] ✓ ${page.path} → dist${page.path}/index.html`);
  }

  console.log(`[seo-pages] 完成，共生成 ${written} 个路由静态页面（SPA 可正常 hydrate）`);
}

main().catch((err) => {
  console.error('[seo-pages] 失败：', err);
  process.exit(1);
});
