/**
 * 电控基础 · 题库
 * 题目与知识点一一对应，讲解直接给出判断依据，方便刷完回查。
 */

import type { ModuleId } from './electronicsBasics'

export type QuestionType = 'single' | 'multiple' | 'judge' | 'image'

export interface QuizImage {
  url: string
  /** 描述图中可见特征，不直接泄露答案 */
  alt: string
  width: number
  height: number
  source: string
  sourceUrl: string
  credit: string
}

export interface QuizOption {
  id: string
  text: string
}

export interface QuizQuestion {
  id: string
  moduleId: ModuleId
  type: QuestionType
  /** 难度：1 记忆、2 理解、3 应用判断 */
  difficulty: 1 | 2 | 3
  stem: string
  options: QuizOption[]
  /** 正确答案的选项 id 数组 */
  answer: string[]
  explanation: string
  pointId?: string
  image?: QuizImage
}

const T = (text: string) => ({ id: 't', text })
const F = (text: string) => ({ id: 'f', text })

export const QUESTIONS: QuizQuestion[] = [
  // ── 连接器：GH / PH ───────────────────────────────────────────────
  {
    id: 'conn-01',
    moduleId: 'connector',
    type: 'single',
    difficulty: 1,
    stem: 'JST GH 系列连接器的针距是多少？',
    options: [
      { id: 'a', text: '1.0mm' },
      { id: 'b', text: '1.25mm' },
      { id: 'c', text: '2.0mm' },
      { id: 'd', text: '2.54mm' }
    ],
    answer: ['b'],
    explanation:
      'GH 是 1.25mm 间距；1.0mm 是 SH，2.0mm 是 PH，2.54mm 是 XH。四个系列外观接近，靠针距区分最可靠。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-02',
    moduleId: 'connector',
    type: 'single',
    difficulty: 1,
    stem: 'JST PH 系列的针距是多少？',
    options: [
      { id: 'a', text: '1.25mm' },
      { id: 'b', text: '1.5mm' },
      { id: 'c', text: '2.0mm' },
      { id: 'd', text: '2.54mm' }
    ],
    answer: ['c'],
    explanation: 'PH 为 2.0mm 间距，名义额定电流比 GH 大，常用于电池和风扇。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-03',
    moduleId: 'connector',
    type: 'single',
    difficulty: 2,
    stem: '拿到两个外观相似的白色端子，最可靠的区分方法是？',
    options: [
      { id: 'a', text: '看塑料颜色' },
      { id: 'b', text: '用卡尺量相邻针中心距' },
      { id: 'c', text: '数针脚数量' },
      { id: 'd', text: '比重量' }
    ],
    answer: ['b'],
    explanation:
      '颜色和针数都可能重合（4 针的 GH 与 4 针的 PH 都存在），针距是唯一稳定的判据：1.25 是 GH，2.0 是 PH。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-04',
    moduleId: 'connector',
    type: 'single',
    difficulty: 2,
    stem: 'GH 端子相比 PH 端子，结构上最明显的特征是？',
    options: [
      { id: 'a', text: '带侧向锁扣，插合时有明显的卡扣手感' },
      { id: 'b', text: '针脚更粗' },
      { id: 'c', text: '只有摩擦锁，没有任何卡扣' },
      { id: 'd', text: '没有塑料外壳' }
    ],
    answer: ['a'],
    explanation:
      'GH 有 buckle 侧扣，防振动脱落；PH 只有摩擦锁。振动环境下 GH 更可靠，这也是飞控口大量使用 GH 的原因。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-05',
    moduleId: 'connector',
    type: 'single',
    difficulty: 3,
    stem: '把 PH 插头强行插进 GH 插座，最可能出现的后果是？',
    options: [
      { id: 'a', text: '完全插不进去，不会造成任何影响' },
      { id: 'b', text: '插座端子被撑大，接触电阻升高，表现为间歇断连' },
      { id: 'c', text: '针距自动适配，可以长期使用' },
      { id: 'd', text: '只会影响外观' }
    ],
    answer: ['b'],
    explanation:
      '2.0mm 的针插进 1.25mm 的座，会把簧片撑开失去弹性。当时可能通电正常，振动或温升后就会间歇断连，属于最隐蔽的故障源。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-06',
    moduleId: 'connector',
    type: 'judge',
    difficulty: 1,
    stem: 'GH 与 PH 的针距不同，因此不能互插，也不能混用压接钳口。',
    options: [T('正确'), F('错误')],
    answer: ['t'],
    explanation:
      '针距、端子尺寸、压接钳口三者是配套的。混用钳口压出来的端子，机械强度和接触电阻都不合格。',
    pointId: 'connector-crimp'
  },
  {
    id: 'conn-07',
    moduleId: 'connector',
    type: 'single',
    difficulty: 2,
    stem: 'JST XH 系列的针距是？',
    options: [
      { id: 'a', text: '1.25mm' },
      { id: 'b', text: '2.0mm' },
      { id: 'c', text: '2.54mm' },
      { id: 'd', text: '3.0mm' }
    ],
    answer: ['c'],
    explanation: 'XH 为 2.54mm，老式电池、舵机、部分电源模块常用。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-08',
    moduleId: 'connector',
    type: 'multiple',
    difficulty: 2,
    stem: '下列哪些是区分 GH 与 PH 时应当检查的特征？（多选）',
    options: [
      { id: 'a', text: '相邻针中心距' },
      { id: 'b', text: '侧面是否有可按压的锁扣' },
      { id: 'c', text: '线材颜色顺序' },
      { id: 'd', text: '端子与护套的尺寸' }
    ],
    answer: ['a', 'b', 'd'],
    explanation:
      '线序是接线约定，与系列型号无关，不能用来判断型号。针距、锁扣、端子尺寸才是型号特征。',
    pointId: 'connector-gh-ph'
  },
  {
    id: 'conn-09',
    moduleId: 'connector',
    type: 'single',
    difficulty: 2,
    stem: '自己压接端子后，验证压接质量最直接的方法是？',
    options: [
      { id: 'a', text: '用手摸一下是否平整' },
      { id: 'b', text: '做拉拔测试，并检查导体和绝缘是否分别被前后齿压住' },
      { id: 'c', text: '通电看能不能工作' },
      { id: 'd', text: '看端子是否变形' }
    ],
    answer: ['b'],
    explanation:
      '通电正常只能说明当下接触良好。拉拔测试才能反映长期可靠性；导体与绝缘分别被压住，才能同时保证导电和抗振。',
    pointId: 'connector-crimp'
  },
  {
    id: 'conn-10',
    moduleId: 'connector',
    type: 'single',
    difficulty: 3,
    stem: '给一块新板接线前，核对线序最合适的做法是？',
    options: [
      { id: 'a', text: '照抄上一次同型号产品的接法' },
      { id: 'b', text: '用万用表通断档逐根核对，并先量电源针电压极性' },
      { id: 'c', text: '先插上通电，看是否冒烟再判断' },
      { id: 'd', text: '看线材颜色，红的一定是电源正' }
    ],
    answer: ['b'],
    explanation:
      '同型号不同厂商的线序可能相反，颜色也没有强制标准。先量通断与极性，是唯一不依赖运气的做法。',
    pointId: 'connector-crimp'
  },
  {
    id: 'conn-11',
    moduleId: 'connector',
    type: 'judge',
    difficulty: 2,
    stem: '同一型号的连接器（例如都是 GH1.25-4P），不同厂商出厂的线序一定相同。',
    options: [T('正确'), F('错误')],
    answer: ['f'],
    explanation:
      '型号只规定机械尺寸，不规定线序。厂商之间正负极位置相反的情况很常见，接反会直接烧板。',
    pointId: 'connector-crimp'
  },

  // ── 三环控制 ─────────────────────────────────────────────────────
  {
    id: 'ctrl-01',
    moduleId: 'control',
    type: 'single',
    difficulty: 1,
    stem: '伺服三环从内到外的正确顺序是？',
    options: [
      { id: 'a', text: '位置环 → 速度环 → 电流环' },
      { id: 'b', text: '电流环 → 速度环 → 位置环' },
      { id: 'c', text: '速度环 → 电流环 → 位置环' },
      { id: 'd', text: '电流环 → 位置环 → 速度环' }
    ],
    answer: ['b'],
    explanation:
      '电流环最内、响应最快，速度环居中，位置环最外。指令从外往里传，反馈从里往外传。',
    pointId: 'control-three-loop'
  },
  {
    id: 'ctrl-02',
    moduleId: 'control',
    type: 'single',
    difficulty: 2,
    stem: '电流环的输出是什么？',
    options: [
      { id: 'a', text: '位置指令' },
      { id: 'b', text: '速度指令' },
      { id: 'c', text: 'PWM 占空比（或电压指令）' },
      { id: 'd', text: '编码器计数' }
    ],
    answer: ['c'],
    explanation:
      '电流环接收电流指令，输出占空比或 d/q 电压指令，再由逆变器作用到电机上。位置环和速度环的输出都是指令，只有电流环直接驱动硬件。',
    pointId: 'control-current'
  },
  {
    id: 'ctrl-03',
    moduleId: 'control',
    type: 'single',
    difficulty: 2,
    stem: '速度环的输出是什么？',
    options: [
      { id: 'a', text: 'PWM 占空比' },
      { id: 'b', text: '电流（转矩）指令' },
      { id: 'c', text: '位置指令' },
      { id: 'd', text: '换相表' }
    ],
    answer: ['b'],
    explanation:
      '速度环把速度误差转成转矩需求，也就是电流指令；它必须经过电流限幅后才送给电流环。',
    pointId: 'control-speed'
  },
  {
    id: 'ctrl-04',
    moduleId: 'control',
    type: 'single',
    difficulty: 2,
    stem: '位置环通常采用哪种控制形式？',
    options: [
      { id: 'a', text: '纯 P（比例）控制，必要时加速度前馈' },
      { id: 'b', text: '纯 I（积分）控制' },
      { id: 'c', text: 'PID 三环全开' },
      { id: 'd', text: '纯 D（微分）控制' }
    ],
    answer: ['a'],
    explanation:
      '位置环用 P 得到速度指令，稳态误差由速度环的积分消除。位置环再加积分容易形成双积分，带来超调和滞后。',
    pointId: 'control-position'
  },
  {
    id: 'ctrl-05',
    moduleId: 'control',
    type: 'single',
    difficulty: 3,
    stem: '串级控制中，内环带宽与外环带宽的关系应当是？',
    options: [
      { id: 'a', text: '两者越接近越好' },
      { id: 'b', text: '内环带宽至少是外环的 5–10 倍' },
      { id: 'c', text: '外环带宽应高于内环' },
      { id: 'd', text: '没有要求，只要都稳定即可' }
    ],
    answer: ['b'],
    explanation:
      '内环必须足够快，外环才能把它近似看成 1:1 的比例环节。带宽接近时，外环的动作会被内环的相位滞后放大成振荡。',
    pointId: 'control-tuning'
  },
  {
    id: 'ctrl-06',
    moduleId: 'control',
    type: 'single',
    difficulty: 2,
    stem: 'FOC 控制表贴式永磁同步电机时，d 轴电流通常给定为？',
    options: [
      { id: 'a', text: '等于 q 轴电流' },
      { id: 'b', text: '0' },
      { id: 'c', text: '最大相电流' },
      { id: 'd', text: '由编码器决定' }
    ],
    answer: ['b'],
    explanation:
      '表贴式 PMSM 的 d、q 轴电感接近，d 轴电流不产生转矩，因此通常给 0，让全部电流用于产生转矩（弱磁场景除外）。',
    pointId: 'control-current'
  },
  {
    id: 'ctrl-07',
    moduleId: 'control',
    type: 'multiple',
    difficulty: 3,
    stem: '电流环在系统中的职责包括哪些？（多选）',
    options: [
      { id: 'a', text: '让输出转矩与电流指令近似线性' },
      { id: 'b', text: '限制最大电流，保护功率器件和电机' },
      { id: 'c', text: '直接决定最终到位精度' },
      { id: 'd', text: '抑制母线电压波动和反电动势带来的扰动' }
    ],
    answer: ['a', 'b', 'd'],
    explanation:
      '到位精度由位置环决定；电流环负责转矩线性化、限流保护与扰动抑制，是外环能稳定工作的基础。',
    pointId: 'control-current'
  },
  {
    id: 'ctrl-08',
    moduleId: 'control',
    type: 'single',
    difficulty: 3,
    stem: '电流环需要做抗积分饱和，主要原因是？',
    options: [
      { id: 'a', text: '防止积分项让代码变慢' },
      { id: 'b', text: '输出电压被限幅时若继续积分，退饱和瞬间会产生电流过冲' },
      { id: 'c', text: '积分项在电流环里没有作用' },
      { id: 'd', text: '为了降低采样频率' }
    ],
    answer: ['b'],
    explanation:
      '输出已经顶到限幅，积分还在累加，等误差反向时积分要「退」很久，表现为明显的电流尖峰，严重时会触发过流保护。',
    pointId: 'control-current'
  },
  {
    id: 'ctrl-09',
    moduleId: 'control',
    type: 'single',
    difficulty: 3,
    stem: '电机在高频段持续啸叫，示波器上电流纹波明显放大，最可能的原因是？',
    options: [
      { id: 'a', text: '位置环比例增益过低' },
      { id: 'b', text: '电流环增益过高，或电流采样与 PWM 不同步引入噪声' },
      { id: 'c', text: '编码器线数太少' },
      { id: 'd', text: 'CAN 波特率设置错误' }
    ],
    answer: ['b'],
    explanation:
      '高频啸叫通常来自最内环：增益过高会把开关噪声放大，采样不同步则直接往反馈里灌噪声。先把电流环降增益、对齐采样时刻。',
    pointId: 'control-tuning'
  },
  {
    id: 'ctrl-10',
    moduleId: 'control',
    type: 'single',
    difficulty: 3,
    stem: '电机低速时一顿一顿地爬行，提高速度环增益没有改善，最可能的原因是？',
    options: [
      { id: 'a', text: '摩擦死区与静摩擦，需要死区补偿或转矩前馈' },
      { id: 'b', text: '编码器方向接反' },
      { id: 'c', text: 'CAN 终端电阻缺失' },
      { id: 'd', text: '电源电压过高' }
    ],
    answer: ['a'],
    explanation:
      '低速时指令电流不足以克服静摩擦，电机走走停停。增益再高也无法消除死区，需要补偿或前馈。',
    pointId: 'control-speed'
  },
  {
    id: 'ctrl-11',
    moduleId: 'control',
    type: 'single',
    difficulty: 3,
    stem: '机构到位后缓慢漂移或出现明显超调，优先怀疑？',
    options: [
      { id: 'a', text: '电流环带宽太高' },
      { id: 'b', text: '速度环积分饱和，或位置环比例增益过大' },
      { id: 'c', text: '编码器 Z 相丢失' },
      { id: 'd', text: 'PWM 死区太小' }
    ],
    answer: ['b'],
    explanation:
      '积分在限幅期间持续累积，退饱和后冲过头；位置环 P 过大同样会以超调的形式表现。先查限幅与积分条件。',
    pointId: 'control-tuning'
  },
  {
    id: 'ctrl-12',
    moduleId: 'control',
    type: 'single',
    difficulty: 2,
    stem: '整定三环参数的正确顺序是？',
    options: [
      { id: 'a', text: '位置环 → 速度环 → 电流环' },
      { id: 'b', text: '三环同时调，边跑边看' },
      { id: 'c', text: '电流环 → 速度环 → 位置环' },
      { id: 'd', text: '先调滤波器，再调位置环' }
    ],
    answer: ['c'],
    explanation:
      '从内到外逐环闭合：内环稳定后再接外环，每次只改一个参数并记录现象，才能把问题归因到具体的环。',
    pointId: 'control-tuning'
  },
  {
    id: 'ctrl-13',
    moduleId: 'control',
    type: 'judge',
    difficulty: 2,
    stem: '位置环比例增益越大，系统刚性越好，所以应当尽量调大。',
    options: [T('正确'), F('错误')],
    answer: ['f'],
    explanation:
      '增益过大会激起机械共振和超调，表现为低频摆动或嗡嗡声。刚性与稳定性的平衡点取决于机械结构和带宽分离。',
    pointId: 'control-position'
  },
  {
    id: 'ctrl-14',
    moduleId: 'control',
    type: 'judge',
    difficulty: 2,
    stem: '跳过速度环、只做位置环，系统仍然可以对负载扰动有良好的抵抗能力。',
    options: [T('正确'), F('错误')],
    answer: ['f'],
    explanation:
      '位置环只根据位置误差给速度指令，对冲击和负载变化反应慢得多；速度环的作用正是快速抑制这类扰动。',
    pointId: 'control-three-loop'
  },

  // ── 电机与驱动 ───────────────────────────────────────────────────
  {
    id: 'mot-01',
    moduleId: 'motor',
    type: 'single',
    difficulty: 1,
    stem: '舵机的三根线通常是？',
    options: [
      { id: 'a', text: '电源、地、PWM 信号' },
      { id: 'b', text: '三相电机线' },
      { id: 'c', text: 'CAN_H、CAN_L、地' },
      { id: 'd', text: 'A、B、Z' }
    ],
    answer: ['a'],
    explanation:
      '舵机内部集成了驱动与位置闭环，外部只给目标角度的 PWM 信号，不需要外接编码器。',
    pointId: 'motor-types'
  },
  {
    id: 'mot-02',
    moduleId: 'motor',
    type: 'single',
    difficulty: 2,
    stem: 'H 桥上下管之间必须插入死区时间，目的是？',
    options: [
      { id: 'a', text: '提高 PWM 占空比精度' },
      { id: 'b', text: '防止同侧上下管同时导通造成直通短路' },
      { id: 'c', text: '降低电机噪声' },
      { id: 'd', text: '增加电机转矩' }
    ],
    answer: ['b'],
    explanation:
      'MOSFET 关断有延迟，上下管瞬间同时导通等于电源直接短路，电流只受寄生电阻限制，通常一瞬就炸管。',
    pointId: 'motor-hbridge'
  },
  {
    id: 'mot-03',
    moduleId: 'motor',
    type: 'single',
    difficulty: 3,
    stem: '死区时间设得过大，会带来什么后果？',
    options: [
      { id: 'a', text: '完全没有影响' },
      { id: 'b', text: '低速时电流畸变，转矩脉动增大' },
      { id: 'c', text: '电机自动反转' },
      { id: 'd', text: 'PWM 频率被迫升高' }
    ],
    answer: ['b'],
    explanation:
      '死区期间输出电压不受控，低速小占空比时这段失真占比很大，表现为转矩脉动和低速不平顺。',
    pointId: 'motor-hbridge'
  },
  {
    id: 'mot-04',
    moduleId: 'motor',
    type: 'single',
    difficulty: 2,
    stem: '有刷电机驱动常把 PWM 频率取在 10–20kHz，主要原因是？',
    options: [
      { id: 'a', text: '高于人耳敏感区间，避免可听噪声，同时开关损耗可接受' },
      { id: 'b', text: '这是 MOSFET 的物理极限' },
      { id: 'c', text: '为了降低编码器分辨率要求' },
      { id: 'd', text: '为了省去死区' }
    ],
    answer: ['a'],
    explanation:
      '频率太低会有明显啸叫，太高则开关损耗与驱动发热上升。10–20kHz 是噪声与效率的折中。',
    pointId: 'motor-hbridge'
  },
  {
    id: 'mot-05',
    moduleId: 'motor',
    type: 'single',
    difficulty: 2,
    stem: '电机（感性负载）关断瞬间的电流主要通过什么路径续流？',
    options: [
      { id: 'a', text: '开关管的体二极管或外加快恢复二极管' },
      { id: 'b', text: '编码器' },
      { id: 'c', text: '电源正极' },
      { id: 'd', text: '电容的 ESR' }
    ],
    answer: ['a'],
    explanation:
      '电感电流不能突变，必须有续流回路，否则会产生高压尖峰击穿开关管。',
    pointId: 'motor-hbridge'
  },
  {
    id: 'mot-06',
    moduleId: 'motor',
    type: 'judge',
    difficulty: 2,
    stem: '无刷电机的三根相线中任意两根对调，电机转向就会反转。',
    options: [T('正确'), F('错误')],
    answer: ['t'],
    explanation:
      '换相顺序改变导致旋转磁场反向。但换相表必须与新的接线对应，接错会出现启动抖动或堵转。',
    pointId: 'motor-types'
  },

  // ── 反馈与传感 ───────────────────────────────────────────────────
  {
    id: 'fb-01',
    moduleId: 'feedback',
    type: 'single',
    difficulty: 2,
    stem: '增量式编码器标称 1000 线，控制器四倍频计数后的 CPR 是？',
    options: [
      { id: 'a', text: '250' },
      { id: 'b', text: '1000' },
      { id: 'c', text: '4000' },
      { id: 'd', text: '2000' }
    ],
    answer: ['c'],
    explanation:
      'A/B 正交信号在每个周期有 4 个边沿，四倍频后 CPR = 线数 × 4 = 4000。少算这一项会让所有速度、位置换算偏小。',
    pointId: 'feedback-encoder'
  },
  {
    id: 'fb-02',
    moduleId: 'feedback',
    type: 'single',
    difficulty: 2,
    stem: '编码器 Z 相（Index）的作用是？',
    options: [
      { id: 'a', text: '提供电源' },
      { id: 'b', text: '每转输出一个零位脉冲，用于回零' },
      { id: 'c', text: '测量温度' },
      { id: 'd', text: '替代 A 相' }
    ],
    answer: ['b'],
    explanation:
      '增量式编码器上电时不知道绝对位置，必须靠 Z 相回零或使用绝对编码器。',
    pointId: 'feedback-encoder'
  },
  {
    id: 'fb-03',
    moduleId: 'feedback',
    type: 'single',
    difficulty: 3,
    stem: '计算输出端角度时忽略了减速比，会导致？',
    options: [
      { id: 'a', text: '位置指令与实际转角相差一个减速比的倍数' },
      { id: 'b', text: '编码器烧毁' },
      { id: 'c', text: '电机无法启动' },
      { id: 'd', text: '没有任何影响' }
    ],
    answer: ['a'],
    explanation:
      '编码器装在电机端，输出端角度 = 电机端角度 ÷ 减速比。漏掉这一层，机器人转的圈数会差几十倍，是新人最常见的换算错误。',
    pointId: 'feedback-encoder'
  },
  {
    id: 'fb-04',
    moduleId: 'feedback',
    type: 'single',
    difficulty: 3,
    stem: '低速测速时更适合用哪种方法？',
    options: [
      { id: 'a', text: '固定时间内数脉冲（T 法）' },
      { id: 'b', text: '测量相邻脉冲的时间间隔（M 法）' },
      { id: 'c', text: '读取 PWM 占空比代替' },
      { id: 'd', text: '用电流估算' }
    ],
    answer: ['b'],
    explanation:
      '低速时固定时间内脉冲数很少，量化误差大；测量脉冲周期反而分辨率更高。高速时两种方法的优劣相反。',
    pointId: 'feedback-encoder'
  },
  {
    id: 'fb-05',
    moduleId: 'feedback',
    type: 'judge',
    difficulty: 2,
    stem: '使用多圈绝对值编码器，断电重启后仍然知道当前绝对位置。',
    options: [T('正确'), F('错误')],
    answer: ['t'],
    explanation:
      '绝对值编码器自带位置记忆（多圈型还需电池或能量收集维持圈数），因此可以省掉回零动作。',
    pointId: 'feedback-encoder'
  },

  // ── 电源 ─────────────────────────────────────────────────────────
  {
    id: 'pwr-01',
    moduleId: 'power',
    type: 'single',
    difficulty: 2,
    stem: '用 USB 口给主控供电，同时驱动电机，常见现象是？',
    options: [
      { id: 'a', text: '一切正常，USB 电流足够' },
      { id: 'b', text: '电机一动就掉压、主控复位' },
      { id: 'c', text: '电机转速变快' },
      { id: 'd', text: 'USB 会自动升压' }
    ],
    answer: ['b'],
    explanation:
      'USB 端口限流通常只有几百毫安，电机启动电流瞬间远超这个值，母线电压被拉低，主控欠压复位。',
    pointId: 'power-chain'
  },
  {
    id: 'pwr-02',
    moduleId: 'power',
    type: 'single',
    difficulty: 2,
    stem: '选择 BEC 时，应按什么电流来留余量？',
    options: [
      { id: 'a', text: '所有负载静态电流之和' },
      { id: 'b', text: '负载的峰值电流，通常按静态值的 2–3 倍估算' },
      { id: 'c', text: '电池的放电倍率' },
      { id: 'd', text: '电机额定功率' }
    ],
    answer: ['b'],
    explanation:
      '舵机堵转、无线模块发射是瞬态大电流。只按静态电流选型，会在动作瞬间掉压甚至触发保护。',
    pointId: 'power-chain'
  },
  {
    id: 'pwr-03',
    moduleId: 'power',
    type: 'single',
    difficulty: 2,
    stem: '两块板通过串口通信，信号波形正常但收不到数据，最可能的原因是？',
    options: [
      { id: 'a', text: '波特率一定错' },
      { id: 'b', text: '没有共地，电平参考漂移' },
      { id: 'c', text: '线太长' },
      { id: 'd', text: '电压太高' }
    ],
    answer: ['b'],
    explanation:
      'UART 是单端信号，以地为参考。只接 TX/RX 不接地，逻辑分析仪能看到波形，接收端却判断不出高低电平。',
    pointId: 'power-ground'
  },
  {
    id: 'pwr-04',
    moduleId: 'power',
    type: 'judge',
    difficulty: 2,
    stem: '急停只需要在软件里停止发指令即可，不必切断动力回路。',
    options: [T('正确'), F('错误')],
    answer: ['f'],
    explanation:
      '软件停止依赖程序还活着。真正的急停应切断动力回路，避免程序跑飞或驱动失控时机构继续动作。',
    pointId: 'power-ground'
  },

  // ── 通信 ─────────────────────────────────────────────────────────
  {
    id: 'com-01',
    moduleId: 'comm',
    type: 'single',
    difficulty: 2,
    stem: 'CAN 总线的终端电阻应当怎么接？',
    options: [
      { id: 'a', text: '只在主机端接一个 120Ω' },
      { id: 'b', text: '总线两端的节点各接一个 120Ω' },
      { id: 'c', text: '每个节点都接 120Ω' },
      { id: 'd', text: '不需要终端电阻' }
    ],
    answer: ['b'],
    explanation:
      '两端各 120Ω 并联为 60Ω，用于吸收反射。只在单端接会在长线或高波特率下随机出错。',
    pointId: 'comm-bus'
  },
  {
    id: 'com-02',
    moduleId: 'comm',
    type: 'single',
    difficulty: 2,
    stem: 'I2C 总线的 SDA/SCL 通常需要接什么？',
    options: [
      { id: 'a', text: '串联 120Ω 电阻' },
      { id: 'b', text: '上拉电阻，典型 4.7kΩ' },
      { id: 'c', text: '下拉电阻' },
      { id: 'd', text: '什么都不接' }
    ],
    answer: ['b'],
    explanation:
      'I2C 是开漏输出，必须有上拉才能输出高电平。上拉过大上升沿变缓，过小则增加功耗与灌电流。',
    pointId: 'comm-bus'
  },
  {
    id: 'com-03',
    moduleId: 'comm',
    type: 'single',
    difficulty: 2,
    stem: '上电联调的第一步应该是？',
    options: [
      { id: 'a', text: '直接发运动指令看电机转不转' },
      { id: 'b', text: '确认供电电压、共地与保险，再看心跳和波特率' },
      { id: 'c', text: '先调位置环参数' },
      { id: 'd', text: '先升级固件' }
    ],
    answer: ['b'],
    explanation:
      '供电和共地决定后面所有环节能否成立；心跳和波特率确认链路通了，再谈控制性能才有意义。',
    pointId: 'comm-bus'
  },
  {
    id: 'com-04',
    moduleId: 'comm',
    type: 'single',
    difficulty: 3,
    stem: '控制周期忽长忽短（周期抖动大），最直接的后果是？',
    options: [
      { id: 'a', text: '通信协议版本不匹配' },
      { id: 'b', text: '等效采样延迟变化，速度与电流出现纹波，闭环性能下降' },
      { id: 'c', text: '编码器分辨率降低' },
      { id: 'd', text: '电池容量减少' }
    ],
    answer: ['b'],
    explanation:
      '控制器按固定周期设计增益，周期抖动相当于延迟在变，闭环相位裕度被吃掉，表现为纹波和偶发振荡。',
    pointId: 'comm-bus'
  },
  {
    id: 'com-05',
    moduleId: 'comm',
    type: 'multiple',
    difficulty: 2,
    stem: '电控系统中常见的总线及其特点，匹配正确的有？（多选）',
    options: [
      { id: 'a', text: 'UART：点对点、配置简单、适合调试' },
      { id: 'b', text: 'CAN：差分、多节点、抗干扰强' },
      { id: 'c', text: 'I2C：两线多从机、需要上拉、适合短距离' },
      { id: 'd', text: 'PWM：一种多节点现场总线' }
    ],
    answer: ['a', 'b', 'c'],
    explanation: 'PWM 是调制方式，不是总线协议。前三个描述都符合各自特性。',
    pointId: 'comm-bus'
  }
]

export const QUESTIONS_BY_MODULE = (moduleId: ModuleId) =>
  QUESTIONS.filter((question) => question.moduleId === moduleId)

export const QUESTION_BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]))
