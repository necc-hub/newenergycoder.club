import type { KnowledgePoint, SkillLevel, SkillModule } from './electronicsBasics'
import type { QuizQuestion } from './electronicsQuiz'

export const HARDWARE_LEVELS: SkillLevel[] = [
  { code: '01', title: '认知与工具' },
  { code: '02', title: '器件与封装' },
  { code: '03', title: '原理图与接口' },
  { code: '04', title: 'PCB 与电源' },
  { code: '05', title: '焊接与测量' },
  { code: '06', title: '故障与优化' }
]

export const HARDWARE_MODULES: SkillModule[] = [
  {
    id: 'hw-platform', title: '主控与平台', brief: '按资源、实时性和生态选择主控。',
    cells: [
      { label: 'MCU / MPU / SoC', pointId: 'hw-platform-choice' },
      { label: 'STM32 / ESP32', pointId: 'hw-platform-choice' },
      { label: '电压与下载接口', pointId: 'hw-platform-choice' },
      { label: '存储与外设资源' },
      { label: '散热与启动' },
      { label: '锁死与启动失败' }
    ]
  },
  {
    id: 'hw-schematic', title: '原理图与器件', brief: '先看供电、地和保护，再看功能信号。',
    cells: [
      { label: '图符与网络标签', pointId: 'hw-schematic-reading' },
      { label: '去耦与上拉', pointId: 'hw-schematic-reading' },
      { label: '复位与晶振', pointId: 'hw-schematic-reading' },
      { label: '保护器件' },
      { label: 'ERC 与 BOM' },
      { label: '漏连与错封装' }
    ]
  },
  {
    id: 'hw-pcb', title: 'PCB 与布局', brief: '让电流回路短、清楚、可制造。',
    cells: [
      { label: '层叠与地平面', pointId: 'hw-pcb-layout' },
      { label: '线宽与载流', pointId: 'hw-pcb-layout' },
      { label: '去耦就近布局', pointId: 'hw-pcb-layout' },
      { label: '高速与模拟分区' },
      { label: 'DRC 与可制造性' },
      { label: '发热与干扰定位' }
    ]
  },
  {
    id: 'hw-power', title: '电源与保护', brief: '先保证电压、电流和瞬态都在安全范围。',
    cells: [
      { label: 'LDO / DC-DC', pointId: 'hw-power-design' },
      { label: '输入输出电容', pointId: 'hw-power-design' },
      { label: '反接与过压保护', pointId: 'hw-power-design' },
      { label: '功耗与热设计' },
      { label: '上电时序' },
      { label: '纹波与掉压' }
    ]
  },
  {
    id: 'hw-interface', title: '接口与传感器', brief: '电平、协议和连接器必须同时匹配。',
    cells: [
      { label: 'UART / I2C / SPI', pointId: 'hw-interface-check' },
      { label: 'CAN 与终端电阻', pointId: 'hw-interface-check' },
      { label: '电平转换', pointId: 'hw-interface-check' },
      { label: '屏蔽与走线' },
      { label: '传感器标定' },
      { label: '丢包与误触发' }
    ]
  },
  {
    id: 'hw-debug', title: '焊接与调试', brief: '从目检、通断到限流上电，按顺序排障。',
    cells: [
      { label: '焊接目检', pointId: 'hw-debug-flow' },
      { label: '断电测通断', pointId: 'hw-debug-flow' },
      { label: '限流上电', pointId: 'hw-debug-flow' },
      { label: '示波器与逻辑分析仪' },
      { label: '分段替换验证' },
      { label: '虚焊与热失控' }
    ]
  }
]

export const HARDWARE_POINTS: KnowledgePoint[] = [
  {
    id: 'hw-platform-choice', moduleId: 'hw-platform', level: 1,
    title: '主控选型：先列资源，再看主频',
    summary: '主控不是越快越好。引脚、定时器、通信接口、供电、电压、实时性和软件生态都要同时满足。',
    keyPoints: [
      'STM32F1 适合成本和资源要求较低的控制；STM32F4/H7 提供更多性能和存储，适合更复杂算法。',
      'ESP32 集成无线能力，适合联网场景，但实时任务与无线任务需要合理分配。',
      '核对 GPIO 电平、5V 容忍、ADC 精度、PWM 数量和调试下载接口。',
      '主控封装、晶振、启动配置和烧录口必须在原理图阶段确认。'
    ],
    pitfalls: ['只看主频，不看定时器和接口数量。', '把 3.3V GPIO 直接接入超出允许范围的信号。'],
    references: [{ label: 'NEC 嵌软开发文档', url: 'https://github.com/necc-hub/docs' }]
  },
  {
    id: 'hw-schematic-reading', moduleId: 'hw-schematic', level: 3,
    title: '原理图阅读：从电源树到信号链',
    summary: '读原理图先建立电源和地的全局图，再顺着每个外设检查供电、去耦、默认电平和保护。',
    keyPoints: [
      '每个主控电源脚附近通常需要小容量高频去耦，电源入口还需要储能电容。',
      'I2C 等开漏总线必须有上拉；复位、使能和片选脚要明确默认状态。',
      '网络标签相同的节点在电气上相连，图符摆放位置不代表 PCB 实际距离。',
      '封装、引脚编号和原理图符号要一起核对，不能只确认“型号写对了”。'
    ],
    pitfalls: ['原理图连线正确，却给器件绑错 PCB 封装。', '所有去耦电容集中放在远处，失去高频旁路作用。']
  },
  {
    id: 'hw-pcb-layout', moduleId: 'hw-pcb', level: 4,
    title: 'PCB 布局：缩短高频回路，保持参考地完整',
    summary: '布局优先处理电源回路、去耦、晶振和高电流路径，再处理一般信号。',
    keyPoints: [
      '去耦电容靠近对应电源脚和地脚，缩小高频电流环路。',
      '大电流走线要按电流、铜厚和允许温升评估线宽，必要时铺铜或加锡。',
      '晶振靠近主控，走线短且避免跨分割地；开关电源高 di/dt 回路也要尽量小。',
      '连接器、安装孔、禁布区和极性标记要同时考虑装配与维修。'
    ],
    pitfalls: ['自动布线通过 DRC 就直接投板，没有检查电源回路。', '为了美观把去耦电容排成一行放到芯片远处。']
  },
  {
    id: 'hw-power-design', moduleId: 'hw-power', level: 4,
    title: 'LDO、DC-DC 与保护器件',
    summary: '电源方案由压差、电流、效率、纹波和热共同决定。稳压芯片标称电流不等于任何条件下都能输出该电流。',
    keyPoints: [
      'LDO 电路简单、纹波低，但压差×电流会转化为热量；大压差大电流通常优先 DC-DC。',
      '输入输出电容的容量、耐压、ESR 和布局要按芯片数据手册选择。',
      'TVS、反接保护、保险和限流用于不同故障，不能相互完全替代。',
      '上电先测空载输出，再带负载观察电压、纹波和温升。'
    ],
    pitfalls: ['忽略 LDO 热耗散，带载后过热关断。', 'TVS 选型只看功率，不看工作电压和钳位电压。']
  },
  {
    id: 'hw-interface-check', moduleId: 'hw-interface', level: 3,
    title: '接口核对：电平、协议、线序、终端',
    summary: '接口能插上去不代表能通信。先核对电平和地，再核对协议参数与线序。',
    keyPoints: [
      'UART 通常需要 TX 对 RX、RX 对 TX，并共地；TTL 串口不是 RS-232 电平。',
      'I2C 需要上拉，SPI 需要明确片选和模式，CAN 需要收发器及总线两端终端电阻。',
      '不同供电域之间要确认电平兼容或加电平转换。',
      '连接器型号只定义机械接口，具体线序仍需查图纸和实物。'
    ],
    pitfalls: ['I2C 无上拉仍试图靠软件修复。', '把 CANH/CANL 当成普通单端信号，不接参考地。'],
    references: [{ label: 'NEC 模块通信架构', url: 'https://github.com/necc-hub/docs' }]
  },
  {
    id: 'hw-debug-flow', moduleId: 'hw-debug', level: 5,
    title: '硬件排障：目检 → 通断 → 限流上电 → 分段测量',
    summary: '稳定复现和分段隔离比盲目换件更有效。先排除短路和供电，再看时钟、复位和信号。',
    keyPoints: [
      '焊接后先目检桥连、漏焊、极性和方向，再用断电通断档检查电源对地是否短路。',
      '首次上电使用限流电源，观察异常电流、异味和局部温升。',
      '测量顺序通常是输入电源 → 稳压输出 → 复位 → 晶振/时钟 → 下载口 → 外设信号。',
      '热成像、触摸温升和分段断电可以帮助定位短路，但触摸前必须确认安全。'
    ],
    pitfalls: ['带电用电阻挡测量，损坏仪表或板卡。', '一上电就连续换芯片，没有记录每次改动。']
  }
]

const opts = (...texts: string[]) => texts.map((text, index) => ({ id: String.fromCharCode(97 + index), text }))
const TF = [{ id: 't', text: '正确' }, { id: 'f', text: '错误' }]

export const HARDWARE_QUESTIONS: QuizQuestion[] = [
  { id: 'hw-pf-01', moduleId: 'hw-platform', type: 'single', difficulty: 1, stem: '需要原生 Wi-Fi 联网能力时，下列平台中更直接的选择是？', options: opts('ESP32', '普通 8 位单片机', '独立运放', '单个 MOSFET'), answer: ['a'], explanation: 'ESP32 集成无线能力，但仍需核对实时性和外设资源。', pointId: 'hw-platform-choice' },
  { id: 'hw-pf-02', moduleId: 'hw-platform', type: 'multiple', difficulty: 2, stem: '主控选型时应核对哪些项目？（多选）', options: opts('GPIO 电平', '定时器与通信接口数量', '下载调试接口', '芯片丝印颜色'), answer: ['a', 'b', 'c'], explanation: '电平、外设资源和调试链路都决定能否实现功能。', pointId: 'hw-platform-choice' },
  { id: 'hw-pf-03', moduleId: 'hw-platform', type: 'judge', difficulty: 2, stem: '主频更高的主控一定更适合所有机器人控制任务。', options: TF, answer: ['f'], explanation: '实时性、外设、功耗、成本和生态都可能比主频更关键。', pointId: 'hw-platform-choice' },
  { id: 'hw-sc-01', moduleId: 'hw-schematic', type: 'single', difficulty: 2, stem: '主控电源脚附近放置 100nF 去耦电容的主要目的是什么？', options: opts('旁路高频噪声并提供局部瞬态电流', '提高电池标称电压', '替代所有保险丝', '改变主控型号'), answer: ['a'], explanation: '去耦电容必须靠近对应电源和地脚，缩短高频回路。', pointId: 'hw-schematic-reading' },
  { id: 'hw-sc-02', moduleId: 'hw-schematic', type: 'single', difficulty: 2, stem: 'I2C 的 SDA/SCL 通常需要什么才能形成高电平？', options: opts('上拉电阻', '串联大电感', '旁路二极管', '机械开关'), answer: ['a'], explanation: 'I2C 为开漏结构，上拉电阻决定高电平与上升沿。', pointId: 'hw-schematic-reading' },
  { id: 'hw-sc-03', moduleId: 'hw-schematic', type: 'judge', difficulty: 2, stem: '原理图符号和型号正确，就可以省略 PCB 封装与引脚编号核对。', options: TF, answer: ['f'], explanation: '符号、型号和封装必须一致，封装错会让正确原理图也无法焊接使用。', pointId: 'hw-schematic-reading' },
  { id: 'hw-pcb-01', moduleId: 'hw-pcb', type: 'single', difficulty: 2, stem: 'PCB 上去耦电容的最佳布局通常是？', options: opts('靠近对应电源脚和地脚', '放在板子最远角落', '只按外观排列', '全部放在连接器旁'), answer: ['a'], explanation: '就近布局缩小高频电流环路，是发挥去耦作用的关键。', pointId: 'hw-pcb-layout' },
  { id: 'hw-pcb-02', moduleId: 'hw-pcb', type: 'single', difficulty: 2, stem: '大电流走线线宽主要应根据什么评估？', options: opts('电流、铜厚和允许温升', '丝印颜色', '板名长度', '焊盘形状是否好看'), answer: ['a'], explanation: '载流能力与铜厚、线宽、温升和散热条件有关。', pointId: 'hw-pcb-layout' },
  { id: 'hw-pcb-03', moduleId: 'hw-pcb', type: 'judge', difficulty: 3, stem: 'PCB 通过 DRC 就代表电源回路、热和 EMC 都不需要再检查。', options: TF, answer: ['f'], explanation: 'DRC 只检查配置的规则，不能替代回路、热和信号完整性评审。', pointId: 'hw-pcb-layout' },
  { id: 'hw-pw-01', moduleId: 'hw-power', type: 'single', difficulty: 2, stem: 'LDO 输入 12V、输出 5V、负载 0.5A，忽略静态电流时芯片耗散功率约为？', options: opts('0.35W', '2.5W', '3.5W', '6W'), answer: ['c'], explanation: 'P=(Vin−Vout)×I=(12−5)×0.5=3.5W，热设计压力明显。', pointId: 'hw-power-design' },
  { id: 'hw-pw-02', moduleId: 'hw-power', type: 'single', difficulty: 2, stem: '大压差、较大电流且重视效率时，通常优先考虑？', options: opts('DC-DC 降压', 'LDO 直接硬压', '串联电阻稳压', '单个二极管'), answer: ['a'], explanation: 'DC-DC 效率通常更高，但仍需处理纹波、布局和热。', pointId: 'hw-power-design' },
  { id: 'hw-pw-03', moduleId: 'hw-power', type: 'multiple', difficulty: 3, stem: '首次验证新电源板时，合理做法包括？（多选）', options: opts('先测空载输出', '使用限流电源', '带载观察电压和温升', '直接用最大负载冲击且不监测'), answer: ['a', 'b', 'c'], explanation: '分阶段上电能降低故障损失，并提供定位依据。', pointId: 'hw-power-design' },
  { id: 'hw-if-01', moduleId: 'hw-interface', type: 'single', difficulty: 1, stem: '两块 TTL UART 设备连接时，信号通常怎么接？', options: opts('TX-RX、RX-TX，并共地', 'TX-TX、RX-RX，不共地', '只接一根 TX', '任意接都可'), answer: ['a'], explanation: '交叉连接收发并共地，同时核对电平和波特率。', pointId: 'hw-interface-check' },
  { id: 'hw-if-02', moduleId: 'hw-interface', type: 'single', difficulty: 2, stem: 'CAN 总线两端通常各接多大的终端电阻？', options: opts('120Ω', '10kΩ', '1MΩ', '0Ω'), answer: ['a'], explanation: '两端各 120Ω，并联后总线约 60Ω，用于抑制反射。', pointId: 'hw-interface-check' },
  { id: 'hw-if-03', moduleId: 'hw-interface', type: 'judge', difficulty: 2, stem: '连接器型号相同，就可以默认不同厂商线序也相同。', options: TF, answer: ['f'], explanation: '连接器只规定机械结构，线序必须查图纸并用仪表核对。', pointId: 'hw-interface-check' },
  { id: 'hw-db-01', moduleId: 'hw-debug', type: 'single', difficulty: 2, stem: '新焊板首次上电前，最合理的顺序是？', options: opts('目检→断电测短路→限流上电→分段测量', '直接满压上电→用手摸所有芯片', '先刷程序→再看供电', '先换主控'), answer: ['a'], explanation: '先排除装配和短路风险，再逐步验证供电、复位、时钟和外设。', pointId: 'hw-debug-flow' },
  { id: 'hw-db-02', moduleId: 'hw-debug', type: 'judge', difficulty: 2, stem: '可以在带电电路上随意使用万用表电阻挡测量。', options: TF, answer: ['f'], explanation: '电阻/通断测量通常应断电进行，避免读数错误或损坏设备。', pointId: 'hw-debug-flow' },
  { id: 'hw-db-03', moduleId: 'hw-debug', type: 'single', difficulty: 3, stem: '主控无法下载程序，供电正常后优先继续检查什么？', options: opts('复位、时钟、下载口和启动配置', '外壳标签', '导线颜色', 'PCB 板名'), answer: ['a'], explanation: '下载链路依赖供电、复位、时钟、启动配置和调试接口共同正常。', pointId: 'hw-debug-flow' }
]
