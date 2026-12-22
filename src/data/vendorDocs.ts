import type { VendorDocKind, VendorProfile } from '@/types/vendor-doc'

const cubemarsDocsHub = 'https://www.cubemars.com/cn/technical-support-and-software-download.html'
const myActuatorDocsHub = 'https://www.myactuator.cn/downlaod'
const myActuatorCatalog =
  'https://cloud-1251007531.bcdn8.com/maita0712/uploads/20261103/2026%20Product%20Catalog%20EN-261103.pdf'
const manifoldDownload = 'https://www.manifoldtech.cn/download/'
const orangePiSupportIndex = 'http://www.orangepi.cn/html/serviceAndSupport/index.html'
const orangePiSupportBase =
  'http://www.orangepi.cn/html/hardWare/computerAndMicrocontrollers/service-and-support/'

const cubeMarsModel = (
  name: string,
  productUrl?: string,
  note = '官方下载页含说明书 PDF、工程图、上位机、固件与 DEMO',
) => ({
  name,
  docs: [
    {
      label: '说明书 / 工程图 / 固件 / 上位机',
      url: cubemarsDocsHub,
      kind: 'download' as const,
      note,
    },
    ...(productUrl
      ? [
          {
            label: '产品页',
            url: productUrl,
            kind: 'manual' as const,
          },
        ]
      : []),
  ],
})

const myActuatorModel = (name: string, note?: string) => ({
  name,
  docs: [
    {
      label: '规格书 / 3D 图 / 电机参数',
      url: myActuatorDocsHub,
      kind: 'download' as const,
      note: note ?? '官方资料下载页按系列、型号筛选',
    },
  ],
})

const orangePiModel = (name: string, slug: string) => ({
  name,
  docs: [
    {
      label: '用户手册 / 系统镜像 / 原理图',
      url: `${orangePiSupportBase}${slug}.html`,
      kind: 'download' as const,
      note: '香橙派官网“服务与支持”型号页',
    },
  ],
})

const vendorDocs: VendorProfile[] = [
  {
    id: 'cubemars',
    name: 'CubeMars',
    role: '金牌赞助商 · 电机合作伙伴',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/CubeMars.png',
    website: 'https://www.cubemars.com/',
    docsHub: cubemarsDocsHub,
    docsHubLabel: '官方下载中心',
    summary:
      '机器人动力模组、准直驱/无框力矩电机、驱动板与水下推进器。官网按型号提供说明书 PDF、工程图、上位机、固件与 DEMO。',
    tags: ['机器人关节', '无框力矩', '驱动板', '水下推进'],
    updatedAt: '2026-12-23',
    families: [
      {
        name: '机器人动力模组（AK 系列）',
        description: '行星减速一体化关节模组，覆盖 AK10-9 到 AK80-64 多个规格。',
        products: [
          cubeMarsModel(
            'AK10-9 V3.0',
            'https://www.cubemars.com/cn/product/ak10-9-v3-0-kv60-robotic-actuator.html',
          ),
          cubeMarsModel('AK10-9 V2.0'),
          cubeMarsModel(
            'AK80-9 V3.0',
            'https://www.cubemars.com/cn/product/ak80-9-v3-0-kv60-robotic-actuator.html',
          ),
          cubeMarsModel('AK80-8'),
          cubeMarsModel('AK80-6'),
          cubeMarsModel(
            'AK40-10 V3.0',
            'https://www.cubemars.com/cn/product/ak40-10-robotic-actuator.html',
          ),
          cubeMarsModel('AK45-10 V3.0'),
          cubeMarsModel('AK45-36 V3.0'),
          cubeMarsModel('AK80-64'),
          cubeMarsModel('AK70-10'),
          cubeMarsModel(
            'AK70-9 V3.0',
            'https://www.cubemars.com/cn/product/ak70-9-v3-0-kv60-robotic-actuator.html',
          ),
          cubeMarsModel(
            'AK60-6 V3.0',
            'https://www.cubemars.com/cn/product/ak60-6-v3-0-kv80-robotic-actuator.html',
          ),
          cubeMarsModel('AK60-39 V3.0'),
          cubeMarsModel(
            'AKA60-6',
            'https://www.cubemars.com/cn/product/aka60-6-kv80-robotic-actuator.html',
          ),
        ],
      },
      {
        name: '准直驱电机（AKE 系列）',
        description: '低减速比准直驱方案，适合高动态关节与力控场景。',
        products: [
          cubeMarsModel(
            'AKE40-6',
            'https://www.cubemars.com/cn/product/ake40-6-kv90-quasi-direct-drive-actuator.html',
          ),
          cubeMarsModel(
            'AKE60-8',
            'https://www.cubemars.com/cn/product/ake60-8-kv80-quasi-direct-drive-actuator.html',
          ),
          cubeMarsModel(
            'AKE80-8',
            'https://www.cubemars.com/cn/product/ake80-8-kv30-quasi-direct-drive-actuator.html',
          ),
          cubeMarsModel(
            'AKE90-8',
            'https://www.cubemars.com/cn/product/ake90-8-kv35-quasi-direct-drive-actuator.html',
          ),
        ],
      },
      {
        name: '中空轴行星模组（AKH 系列）',
        description: '中空走线设计，便于关节内部布线。',
        products: [
          cubeMarsModel(
            'AKH70-16 V1.0',
            'https://www.cubemars.com/cn/product/akh70-16-v-1-0-kv41-hollow-shaft-planetary-actuator.html',
          ),
          cubeMarsModel(
            'AKH70-48 V1.0',
            'https://www.cubemars.com/cn/product/akh70-48-v-1-0-kv41-hollow-shaft-planetary-actuator.html',
          ),
        ],
      },
      {
        name: '无框力矩电机（RI / RO 系列）',
        description: '内转与外转无框力矩电机，适合自研关节与集成式执行器。',
        docs: [
          {
            label: '产品页入口',
            url: 'https://www.cubemars.com/cn/',
            kind: 'manual',
            note: 'RI50 / RI75 / RI80 / RI85 / RI100 / RO60 / RO80 / RO100 手册见官方下载页',
          },
        ],
        products: [
          cubeMarsModel('RI50 / RI75 / RI80 / RI85 / RI100'),
          cubeMarsModel('RO60 / RO80 / RO100'),
        ],
      },
      {
        name: '云台电机与水下推进器',
        description: 'GL 系列云台电机，DW / SW / W 系列水下推进器。',
        products: [
          cubeMarsModel('GL60-II'),
          cubeMarsModel('DW15 / DW20 / DW25'),
          cubeMarsModel('SW7 / SW12 / SW17 / W30'),
        ],
      },
      {
        name: '驱动板与配线包',
        description: 'RUBIK LINK 驱动板与配套线材，适配 AK / AKA / AKE / AKH 系列。',
        docs: [
          {
            label: '驱动板产品页',
            url: 'https://www.cubemars.com/cn/product/driver-board.html',
            kind: 'manual',
          },
          {
            label: '驱动板资料下载',
            url: cubemarsDocsHub,
            kind: 'download',
            note: 'RUBIK LINK V2.0 / V3.0 固件、上位机与说明',
          },
        ],
      },
    ],
  },
  {
    id: 'myactuator',
    name: '脉塔智能 MyActuator',
    role: '银牌赞助商 · 电机合作伙伴',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/麦塔智能.png',
    website: 'https://www.myactuator.cn/',
    docsHub: myActuatorDocsHub,
    docsHubLabel: '资料下载页',
    summary:
      '机器人执行器与控制系统，覆盖行星减速、直驱、谐波、无框力矩与水下电机。官方提供产品总手册，以及按型号整理的规格书、3D 图、参数与协议。',
    tags: ['RMD 电机', '行星减速', '直驱', '谐波', '无框力矩'],
    updatedAt: '2026-12-23',
    families: [
      {
        name: '产品总手册',
        description: '全系列产品目录与选型总览（英文版 2026 Product Catalog）。',
        docs: [
          {
            label: '2026 Product Catalog（PDF）',
            url: myActuatorCatalog,
            kind: 'catalog',
            note: '官方产品总手册，规格与系列总览',
          },
          {
            label: '资料下载页',
            url: myActuatorDocsHub,
            kind: 'download',
            note: '按系列/型号下载产品与用户手册、3D 图、参数',
          },
        ],
      },
      {
        name: 'RMD-X 行星减速系列',
        description: '一体化关节模组，覆盖 X2-7 到 X10-100，扭矩 7–450 N·m。',
        docs: [
          {
            label: 'RMD-X 系列页',
            url: 'https://www.myactuator.cn/hxrmdv2',
            kind: 'manual',
            note: 'X6-7 / X6-40 / X8-25 / X10-100 等型号手册与 2D/3D 图',
          },
          {
            label: '软件 / 通信协议下载',
            url: 'https://www.myactuator.cn/downlaodrj',
            kind: 'sdk',
          },
        ],
        products: [
          myActuatorModel('RMD-X V4.1（X4-10-L 等）'),
          myActuatorModel('RMD-X V2 / V4 系列'),
        ],
      },
      {
        name: '直驱与谐波模组',
        description: 'RMD-L 高精度直驱、RH 中空谐波等执行器系列。',
        docs: [
          {
            label: '直驱系列页',
            url: 'https://www.myactuator.cn/Directdrivemodule',
            kind: 'manual',
          },
          {
            label: '谐波系列页',
            url: 'https://www.myactuator.cn/Harmonicmodule',
            kind: 'manual',
          },
          {
            label: '资料下载页',
            url: myActuatorDocsHub,
            kind: 'download',
          },
        ],
      },
      {
        name: '无框力矩 / 水下电机 / 驱动器',
        description: 'FL 无框系列、WT 水下系列、DRC 驱动器与无人机动力套件。',
        docs: [
          {
            label: '全系产品页',
            url: 'https://www.myactuator.cn/product',
            kind: 'manual',
          },
          {
            label: '资料下载页',
            url: myActuatorDocsHub,
            kind: 'download',
            note: '含脉塔产品总手册、矿物采购规范等',
          },
        ],
      },
    ],
  },
  {
    id: 'manifold',
    name: '留形科技 Manifold Tech',
    role: '金牌赞助商 · 空间感知',
    logo: 'https://cdn.newenergycoder.club/images/src/image/sponsor/留形科技.png',
    website: 'https://www.manifoldtech.cn/',
    docsHub: manifoldDownload,
    docsHubLabel: '下载中心',
    summary:
      '实时空间扫描仪与空间记忆方案（Odin1 / Odin1 Lite / Q9000 / Pocket2 Pro），配套 MindCloud Studio 点云处理软件与使用手册。',
    tags: ['三维扫描', '空间记忆', 'SLAM', '点云处理'],
    updatedAt: '2026-12-23',
    families: [
      {
        name: 'Odin1',
        description: '实时空间扫描仪，支持开机即扫、实时建图。',
        docs: [
          {
            label: 'Odin1 产品页',
            url: 'https://www.manifoldtech.cn/products/odin1',
            kind: 'manual',
          },
          {
            label: '下载中心',
            url: manifoldDownload,
            kind: 'download',
            note: '设备与软件资料以官方下载中心为准',
          },
        ],
      },
      {
        name: 'Odin1 Lite',
        description: '空间记忆模组方案，面向机器人空间感知应用。',
        docs: [
          {
            label: 'Odin1 Lite 产品页',
            url: 'https://www.manifoldtech.cn/products/odin1-lite',
            kind: 'manual',
          },
        ],
      },
      {
        name: 'Q9000 / Pocket2 Pro',
        description: '千元级实时空间扫描仪与便携扫描产品线。',
        docs: [
          {
            label: 'Q9000 产品页',
            url: 'https://www.manifoldtech.cn/products/q9000',
            kind: 'manual',
          },
          {
            label: 'Pocket2 Pro 产品页',
            url: 'https://www.manifoldtech.cn/products/pocket2-pro',
            kind: 'manual',
          },
        ],
      },
      {
        name: 'MindCloud Studio',
        description: '三维点云处理软件，适配全系扫描仪，支持 .lx / .olx 数据。',
        docs: [
          {
            label: 'MindCloud Studio v1.10.8 下载',
            url: manifoldDownload,
            kind: 'software',
            note: '桌面端需打开软件申请授权',
          },
          {
            label: 'MindCloud Studio 使用手册（PDF）',
            url: manifoldDownload,
            kind: 'manual',
            note: '手册与视频教程见下载中心',
          },
        ],
      },
    ],
  },
  {
    id: 'orangepi',
    name: '香橙派 OrangePi（华为云生态）',
    role: '社区合作伙伴 · 开发板与云资源',
    website: 'http://www.orangepi.cn/',
    docsHub: orangePiSupportIndex,
    docsHubLabel: '服务与支持',
    summary:
      '香橙派开发板（含与昇腾合作的 AIpro 系列、鲲鹏 Pro 等），官网按型号提供用户手册、系统镜像与原理图；华为云提供云服务器与产品文档。',
    tags: ['开发板', 'AI 边缘计算', '昇腾', '系统镜像'],
    updatedAt: '2026-12-23',
    families: [
      {
        name: 'AI 算力开发板（AIpro / 鲲鹏）',
        description: '与华为昇腾/鲲鹏合作的高算力开发板，面向边缘 AI 与视觉推理。',
        products: [
          orangePiModel('OrangePi AIpro', 'Orange-Pi-AIpro'),
          orangePiModel('OrangePi AIpro 20T', 'Orange-Pi-AIpro-20T'),
          orangePiModel('OrangePi Kunpeng Pro', 'Orange-Pi-kunpeng'),
        ],
      },
      {
        name: 'RK3588 / 主流开发板',
        description: 'OrangePi 5 / 6 系列与 R1 系列单板计算机。',
        products: [
          orangePiModel('OrangePi 5 Pro', 'Orange-Pi-5-Pro'),
          orangePiModel('OrangePi 5 Plus', 'Orange-Pi-5-plus'),
          orangePiModel('OrangePi 5 Max', 'Orange-Pi-5-Max'),
          orangePiModel('OrangePi 5 Ultra', 'Orange-Pi-5-Ultra'),
          orangePiModel('OrangePi 6 Plus', 'Orange-Pi-6-Plus'),
          orangePiModel('OrangePi R1 Plus LTS', 'Orange-Pi-R1-Plus-LTS'),
        ],
      },
      {
        name: 'AI Station / 其他型号',
        description: 'AI Station 与 Zero 系列等，完整型号见官网支持页。',
        docs: [
          {
            label: '全部型号支持页',
            url: orangePiSupportIndex,
            kind: 'download',
            note: '按型号进入用户手册、镜像与原理图页面',
          },
        ],
        products: [
          orangePiModel('OrangePi AI Station', 'Orange-Pi-AI-Station'),
          orangePiModel('OrangePi Zero 3', 'Orange-Pi-Zero-3'),
        ],
      },
      {
        name: '华为云文档与昇腾开发板',
        description: '华为云产品文档、昇腾社区开发板资料入口。',
        docs: [
          {
            label: '华为云文档中心',
            url: 'https://support.huaweicloud.com/',
            kind: 'manual',
          },
          {
            label: '昇腾社区开发板',
            url: 'https://www.hiascend.com/developer/devboard',
            kind: 'manual',
          },
        ],
      },
    ],
  },
]

export const vendorDocProfiles = vendorDocs

export const vendorDocKinds: Record<VendorDocKind, string> = {
  catalog: '画册/总手册',
  manual: '手册/说明',
  drawing: '工程图',
  firmware: '固件',
  software: '软件',
  sdk: 'SDK/协议',
  download: '下载页',
}
