/**
 * 电控基础 · 知识点与技能树
 * 对标 RoboWiki 的技能树组织方式：模块为行、能力层级为列，
 * 每个格子是一个可独立学习的知识点。
 */

export type ModuleId =
  | 'power'
  | 'connector'
  | 'motor'
  | 'feedback'
  | 'control'
  | 'comm'
  | 'mech-materials'
  | 'mech-chassis'
  | 'mech-transmission'
  | 'mech-actuator'
  | 'mech-drawing'
  | 'mech-assembly'
  | 'hw-platform'
  | 'hw-schematic'
  | 'hw-pcb'
  | 'hw-power'
  | 'hw-interface'
  | 'hw-debug'
  | 'rec-fastener'
  | 'rec-actuator'
  | 'rec-transmission'
  | 'rec-sensor'
  | 'rec-wheel'

export interface SkillLevel {
  code: string
  title: string
}

export interface SkillModule {
  id: ModuleId
  title: string
  /** 该模块的一句话说明 */
  brief: string
  /** 六个层级下的格子，空字符串表示该层暂无内容 */
  cells: Array<{ label: string; pointId?: string }>
}

export interface KnowledgePoint {
  id: string
  moduleId: ModuleId
  /** 所属层级，1–6 */
  level: number
  title: string
  summary: string
  keyPoints: string[]
  /** 常见错误与现象 */
  pitfalls?: string[]
  /** 关键公式或参数 */
  parameters?: Array<{ label: string; value: string }>
  /** 可回查的原始资料 */
  references?: Array<{ label: string; url: string }>
}

export const SKILL_LEVELS: SkillLevel[] = [
  { code: '01', title: '认知与工具' },
  { code: '02', title: '器件与信号' },
  { code: '03', title: '驱动与执行' },
  { code: '04', title: '闭环控制' },
  { code: '05', title: '系统联调' },
  { code: '06', title: '故障与优化' }
]

export const SKILL_MODULES: SkillModule[] = [
  {
    id: 'power',
    title: '电源与配电',
    brief: '从电池到控制板，先让电安全地送到每一块板子。',
    cells: [
      { label: '电池 / BEC / 分电板', pointId: 'power-chain' },
      { label: '量电压、认极性' },
      { label: '保险与限流' },
      { label: '母线电压波动' },
      { label: '整机功耗预算' },
      { label: '掉电与复位排查', pointId: 'power-ground' }
    ]
  },
  {
    id: 'connector',
    title: '连接器与线束',
    brief: 'GH、PH、XH 长得像，插错的代价通常是烧板。',
    cells: [
      { label: 'GH / PH / XH 系列', pointId: 'connector-gh-ph' },
      { label: '卡尺量针距', pointId: 'connector-gh-ph' },
      { label: '压接端子与工具', pointId: 'connector-crimp' },
      { label: '线序表与防呆', pointId: 'connector-crimp' },
      { label: '整机线束走向' },
      { label: '接触不良定位' }
    ]
  },
  {
    id: 'motor',
    title: '电机与驱动',
    brief: '把电变成转矩，再把转矩变成可控的运动。',
    cells: [
      { label: '有刷 / 无刷 / 舵机', pointId: 'motor-types' },
      { label: '驱动器接线与相序' },
      { label: 'H 桥与 MOSFET', pointId: 'motor-hbridge' },
      { label: '电流采样位置' },
      { label: '驱动温升与散热' },
      { label: '烧管与续流分析' }
    ]
  },
  {
    id: 'feedback',
    title: '反馈与传感',
    brief: '没有反馈就没有闭环，测不准就控不住。',
    cells: [
      { label: '增量 / 绝对编码器', pointId: 'feedback-encoder' },
      { label: 'ABZ 波形与四倍频' },
      { label: '分辨率与减速比', pointId: 'feedback-encoder' },
      { label: '霍尔换相' },
      { label: '零位标定' },
      { label: '丢步与抖动' }
    ]
  },
  {
    id: 'control',
    title: '闭环控制',
    brief: '位置环、速度环、电流环，从外到内逐层收紧。',
    cells: [
      { label: '开环点动', pointId: 'control-three-loop' },
      { label: '单环调速' },
      { label: '串级三环结构', pointId: 'control-three-loop' },
      { label: '带宽与稳定裕度', pointId: 'control-tuning' },
      { label: '前馈与轨迹规划' },
      { label: '谐振与噪声抑制' }
    ]
  },
  {
    id: 'comm',
    title: '通信与调试',
    brief: '让板子之间说同一种话，让问题能被看见。',
    cells: [
      { label: '串口打印与心跳', pointId: 'comm-bus' },
      { label: 'CAN / UART / I2C', pointId: 'comm-bus' },
      { label: '帧格式与校验' },
      { label: '控制周期与时序' },
      { label: '上位机联调' },
      { label: '总线错误定位' }
    ]
  }
]

export const KNOWLEDGE_POINTS: KnowledgePoint[] = [
  {
    id: 'power-chain',
    moduleId: 'power',
    level: 1,
    title: '供电链路：电池、分电板与 BEC',
    summary:
      '电控系统的第一条链路是「电池 → 保护 → 分电 → 降压 → 控制板」。把这条链路画清楚，后面的接地、限流和掉电问题都有地方落。',
    keyPoints: [
      '常见顺序：电池 → 保险/开关 → 分电板 → BEC（降压到 5V/12V）→ 主控与传感器；电机直接吃电池电压。',
      'BEC 的输出能力要按峰值算，不是按平均算：舵机堵转、无线模块发射瞬间的电流往往是静态值的数倍。',
      '主控与传感器一路、动力一路，两路在分电板单点汇合，避免电机电流在地线上产生压降，把控制板的地抬起。',
      '电池电压会随电量下降，同一个 PWM 占空比对应的转速会变，这正是速度环存在的理由。'
    ],
    pitfalls: [
      '用 USB 供电调试电机：USB 限流只有几百毫安，电机一动就掉压复位。',
      'BEC 额定 5A 就以为能带 5A 舵机：舵机堵转电流常是标称的 2–3 倍。'
    ],
    parameters: [
      { label: 'LiPo 单节标称/满电', value: '3.7V / 4.2V' },
      { label: '3S / 4S 满电', value: '12.6V / 16.8V' },
      { label: '逻辑供电', value: '5V、3.3V' }
    ]
  },
  {
    id: 'power-ground',
    moduleId: 'power',
    level: 6,
    title: '共地、反接保护与上电顺序',
    summary:
      '九成的「通信时好时坏」「一插电机就复位」都不是代码问题，而是地没共好、尖峰没吸收、上电顺序不对。',
    keyPoints: [
      '所有互联设备必须共地。CAN、串口、I2C 的电平都以地为参考，地电位漂移会直接表现为通信错误。',
      '感性负载（电机、继电器、电磁阀）断电瞬间会产生反向尖峰，需要续流二极管或 TVS 吸收。',
      '反接保护常用 PMOS 理想二极管或串联肖特基，代价是少量压降；比烧掉整块板便宜得多。',
      '急停开关串在动力回路，而不是只做软件停止；上电顺序按驱动器手册执行，通常先控制后动力。'
    ],
    pitfalls: [
      '只连了信号线没连地线，逻辑分析仪能看到波形，板子却收不到数据。',
      '带电插拔动力线，插头打火把端子烧黑，接触电阻升高后周期性掉电。'
    ]
  },
  {
    id: 'connector-gh-ph',
    moduleId: 'connector',
    level: 1,
    title: 'GH 与 PH 端子辨认：1.25 还是 2.0',
    summary:
      'JST GH 与 PH 是电控板最容易被搞混的两类端子。它们的差别不在颜色也不在针数，而在针距和锁扣结构，量一下就能分辨。',
    keyPoints: [
      'JST GH 系列针距 1.25mm，带侧向锁扣（buckle），插上后有明显的「咔」声，常见于飞控的 GPS、TELEM、I2C、CAN 口。',
      'JST PH 系列针距 2.0mm，只有摩擦锁没有侧扣，常见于电池、风扇、部分传感器。',
      '辨认顺序：先用卡尺量相邻针中心的距离（1.25 还是 2.0），再看侧面有没有可按压的卡扣，最后数针数。',
      '同系列还有 SH1.0、ZH1.5、XH2.54；XH2.54 是老式电池和舵机常用的 2.54mm 间距。',
      'GH 端子的额定电流明显小于 PH，别把大电流负载接到 GH 上。'
    ],
    pitfalls: [
      '把 PH 强行插进 GH 座：端子被撑大、接触电阻升高，表现为间歇断连，振动下更明显。',
      '把 GH 插进 PH 座：能碰上但一拉就掉，飞行或跑动中直接掉线。',
      '只看针数就下单：4 针的 GH 与 4 针的 PH 完全不同，买回来装不上。'
    ],
    parameters: [
      { label: 'GH 针距', value: '1.25mm' },
      { label: 'PH 针距', value: '2.0mm' },
      { label: 'XH 针距', value: '2.54mm' },
      { label: 'GH 典型线规', value: 'AWG28 左右' },
      { label: 'PH 典型线规', value: 'AWG24–28' }
    ]
  },
  {
    id: 'connector-crimp',
    moduleId: 'connector',
    level: 3,
    title: '压接、线序与防呆',
    summary:
      '端子是可以自己压的，但压接质量直接决定接触电阻。线序则是另一个更危险的问题：同型号不同厂商，红黑位置可能相反。',
    keyPoints: [
      '压接要用对应针距的钳口（1.25 与 2.0 不通用），压完后做拉拔测试，导体和绝缘要分别被前后两个齿压住。',
      '剥线长度按端子而定，芯线过长会在插壳时短路相邻针，过短则压不到导体。',
      '每次接线前先查线序表，用万用表通断档核对信号与电源位置，再插到板子上。',
      '防呆设计只能防「插反」，不能防「线序错」：同一连接器两端必须按同一张表压线。',
      '整机线束按模块分色、留检修余量，捆扎点避开运动关节和发热源。'
    ],
    pitfalls: [
      '用尖嘴钳硬压端子：压不紧，振动后接触不良，现象是「偶尔重启」。',
      '照抄网上同型号线序：不同厂商的 GH 线序可能是反的，反接直接烧主控。'
    ]
  },
  {
    id: 'motor-types',
    moduleId: 'motor',
    level: 1,
    title: '有刷、无刷与舵机：三种执行器的差别',
    summary:
      '选型先分三类：有刷电机便宜好驱动但寿命短，无刷效率高但要驱动器，舵机内部已经是一个位置闭环。',
    keyPoints: [
      '有刷直流电机：两根线，正反接即换向，调速靠 PWM 占空比，闭环需要外接编码器。',
      '无刷电机（BLDC/PMSM）：三相线，必须有驱动器做换相；FOC 需要转子位置（霍尔或编码器）。',
      '舵机：三线（电源、地、PWM 信号），内部自带位置环，给的是目标角度而不是占空比。',
      '步进电机：开环定位，低速力矩大，高速容易丢步，需要细分驱动。'
    ],
    pitfalls: [
      '把舵机当普通 PWM 调速电机用：给占空比不会得到转速，只会得到某个固定角度。',
      '无刷电机三相线任意两相对调就能反转，但换相顺序错会导致启动抖动甚至堵转过流。'
    ]
  },
  {
    id: 'motor-hbridge',
    moduleId: 'motor',
    level: 3,
    title: 'H 桥、PWM 频率与死区',
    summary:
      'H 桥用四个开关管控制电流方向与大小。能不能稳定工作，取决于死区、续流和开关频率这几件事。',
    keyPoints: [
      'H 桥对角导通实现正反转，同侧上下管同时导通就是直通短路，必须在切换时插入死区时间。',
      '死区典型值几百纳秒到 1 微秒，太小会直通，太大会造成低速时的死区畸变和转矩脉动。',
      'PWM 频率要避开人耳敏感区间，有刷驱动常取 10–20kHz；频率越高开关损耗越大。',
      '电机是感性负载，关断瞬间电流必须续流，靠体二极管或外部快恢复二极管。',
      'H 桥的电流采样电阻通常放在低侧母线，采样时刻要与 PWM 同步，否则采到的是开关噪声。'
    ],
    pitfalls: [
      '死区设成 0 做实验：轻则发热，重则一瞬间炸管。',
      '用万用表量 H 桥输出判断好坏：空载 PWM 下万用表读到的是平均值，不能说明波形正常。'
    ],
    parameters: [
      { label: '有刷 PWM 频率', value: '10–20kHz' },
      { label: '死区时间', value: '0.2–1µs' }
    ]
  },
  {
    id: 'feedback-encoder',
    moduleId: 'feedback',
    level: 1,
    title: '编码器与分辨率换算',
    summary:
      '增量式编码器输出 A/B 两路正交信号和一路 Z 零位。分辨率、减速比、四倍频三者一起决定你真正能分辨多少角度。',
    keyPoints: [
      'A/B 相差 90° 电角度，控制器按四倍频计数，CPR = 线数 × 4。',
      'Z 相每转输出一个脉冲，用于回零；上电时位置未知，必须回零或使用绝对编码器。',
      '输出端分辨率 = 电机端 CPR × 4 ÷ 减速比（按实际计数方式取整）。',
      '测速方法：低速用 M 法（测一个周期的时间），高速用 T 法（测固定时间内的脉冲数），全速段可切换。',
      '多圈绝对值编码器断电后仍记得位置，省掉回零动作，但需要电池或能量收集维持计数。'
    ],
    pitfalls: [
      '把线数当成 CPR：少算四倍频，速度环增益整定会偏小一半以上。',
      '忽略减速比：位置指令按输出端角度给，代码里却用电机端计数，机器人会转错圈数。'
    ]
  },
  {
    id: 'control-three-loop',
    moduleId: 'control',
    level: 4,
    title: '三环结构：位置环、速度环、电流环',
    summary:
      '伺服控制的标准结构是串级三环：位置环在最外，速度环在中间，电流环在最内。内环快、外环慢，每一环只负责一件事。',
    keyPoints: [
      '电流环最内层：输入电流（转矩）指令，输出 PWM 占空比，带宽最高。',
      '速度环中间层：输入速度指令，输出电流指令，负责抵抗负载扰动、消除稳态速度误差。',
      '位置环最外层：输入位置指令，输出速度指令，通常只用 P 控制，保证不超调。',
      '级联的前提是带宽分离：内环带宽至少是外环的 5–10 倍，否则外环一动就会激起内环振荡。',
      '每一环都要有限幅：电流限幅保护硬件，速度限幅保护机械，位置误差过大时要做轨迹规划而不是直接给阶跃。'
    ],
    pitfalls: [
      '只做位置环、跳过速度环：系统对负载扰动毫无抵抗，一碰就掉位置。',
      '三环参数一起乱调：分不清是哪一环在振，最后只能靠猜。'
    ],
    parameters: [
      { label: '电流环带宽', value: '1–2kHz' },
      { label: '速度环带宽', value: '100–300Hz' },
      { label: '位置环带宽', value: '20–100Hz' }
    ]
  },
  {
    id: 'control-current',
    moduleId: 'control',
    level: 4,
    title: '电流环：让转矩可控',
    summary:
      '电流环是唯一直接接触硬件的环。它把电流指令变成占空比，同时承担限流保护。FOC 里它是 d/q 两个电流环。',
    keyPoints: [
      '反馈来自采样电阻或霍尔电流传感器，采样时刻必须与 PWM 同步（通常在下桥导通中点采样）。',
      'FOC 中 d 轴电流通常给 0（表贴式 PMSM），q 轴电流与输出转矩近似成正比。',
      '控制器用 PI：比例项决定响应速度，积分项消除稳态电流误差，补偿反电动势和母线波动。',
      '必须做抗积分饱和：输出电压被限幅时停止积分，否则退饱和时会出现电流过冲。',
      '电流环调好后，转矩与指令基本线性，这是上层速度环、位置环能稳定工作的基础。'
    ],
    pitfalls: [
      '电流环增益过高：电机高频啸叫、驱动发热，示波器上能看到电流纹波被放大。',
      '采样与 PWM 不同步：反馈里混入开关噪声，表现为随机过流保护。',
      '限幅设得比驱动能力大：堵转时先烧的是 MOSFET，不是软件。'
    ]
  },
  {
    id: 'control-speed',
    moduleId: 'control',
    level: 4,
    title: '速度环：抵抗负载扰动',
    summary:
      '速度环把「我要多快」翻译成「要给多少电流」。它靠积分项吃掉摩擦和负载带来的稳态误差。',
    keyPoints: [
      '输入是速度指令，输出是电流（转矩）指令；输出必须经过电流限幅再送给电流环。',
      'PI 控制：比例项提供快速响应，积分项消除稳态速度误差、补偿摩擦。',
      '测速质量决定速度环上限：分辨率不足时，低速段的速度反馈是阶梯状的，增益再高也没用。',
      '低速爬行通常不是增益问题，而是摩擦死区和静摩擦，需要死区补偿或转矩前馈。',
      '速度环带宽做到电流环的 1/5 到 1/10，留出相位裕度。'
    ],
    pitfalls: [
      '速度环积分无限累积：指令突变时输出冲到限幅，退饱和后出现明显超调。',
      '用位置差分当速度反馈且不做滤波：噪声被放大，速度环只能压低增益。'
    ]
  },
  {
    id: 'control-position',
    moduleId: 'control',
    level: 4,
    title: '位置环：到达且不超调',
    summary:
      '位置环决定最终精度。它通常只用 P 控制加前馈，因为积分会带来超调和滞后。',
    keyPoints: [
      '位置误差乘以比例增益得到速度指令；增益越大响应越快，但更容易超调或振荡。',
      '不加积分：位置环的稳态误差由速度环的积分负责消除，位置环再加积分容易形成双积分、引起超调。',
      '速度前馈和加速度前馈可以显著降低跟随误差，让高增益不再必要。',
      '大幅位置跳变要做梯形或 S 曲线规划，直接把阶跃丢给位置环等于要求无限加速度。',
      '到位判定要带位置窗口和稳定时间，只看「误差小于阈值」会在边界抖动。'
    ],
    pitfalls: [
      '位置环 P 拉满追求刚性：机械结构开始共振，听起来像低频嗡嗡声。',
      '忽略齿隙和回差：换向时位置总是差一点，靠调增益解决不了。'
    ]
  },
  {
    id: 'control-tuning',
    moduleId: 'control',
    level: 6,
    title: '整定顺序与故障现象对照',
    summary:
      '整定永远从内到外：电流环 → 速度环 → 位置环。先让每一环单独稳定，再把外环接上。',
    keyPoints: [
      '先给内环做阶跃或扫频，看上升时间和超调；内环稳定后再闭合外环。',
      '每次只改一个参数，改完记录现象，否则无法归因。',
      '带宽分离是硬约束：内环不够快，外环增益只能一降再降。',
      '机械柔性、联轴器间隙、编码器安装偏心都会以「控制问题」的形式出现，先排除机械再调参数。'
    ],
    pitfalls: [
      '先调位置环再调电流环：内环还没稳定，外环的行为无法解释。',
      '把所有振荡都当成增益过高：也可能是采样延迟、滤波过大或电源不稳。'
    ],
    parameters: [
      { label: '高频啸叫', value: '电流环增益过高 / 采样噪声' },
      { label: '低频摆动', value: '速度或位置环增益过高 / 机械柔性' },
      { label: '到位后缓慢漂移', value: '速度环积分饱和 / 摩擦死区' },
      { label: '一动就过流', value: '限幅设置 / 相序或编码器方向错' }
    ]
  },
  {
    id: 'comm-bus',
    moduleId: 'comm',
    level: 1,
    title: '电控常用总线与联调顺序',
    summary:
      'UART 简单、CAN 抗干扰、I2C 省线。选哪种取决于距离、节点数和干扰强度，而不是习惯。',
    keyPoints: [
      'UART：点对点，配置简单，适合调试口和短距离模块；注意 3.3V TTL 与 RS232 电平不同。',
      'CAN：差分、多节点、抗干扰强，电机驱动器常用；总线两端各接一个 120Ω 终端电阻。',
      'I2C：两线多从机，需要上拉电阻，走线要短，不适合长距离和强干扰环境。',
      '联调顺序：先确认供电和共地 → 再看心跳与波特率 → 再验周期抖动 → 最后才谈控制性能。',
      '控制周期要稳定：用定时器中断而不是主循环延时，周期抖动会直接变成速度纹波。'
    ],
    pitfalls: [
      'CAN 只在一端接 120Ω：短距离能通，长线或高波特率下随机报错。',
      '串口能收到数据就以为通了：没校验、没心跳超时，掉线后程序还在用旧数据。'
    ],
    parameters: [
      { label: 'CAN 波特率', value: '500k / 1M bps' },
      { label: '终端电阻', value: '两端各 120Ω' },
      { label: 'I2C 上拉', value: '4.7kΩ' }
    ]
  }
]

export const POINT_BY_ID = new Map(KNOWLEDGE_POINTS.map((point) => [point.id, point]))

export const MODULE_BY_ID = new Map(SKILL_MODULES.map((module) => [module.id, module]))

export function pointsOfModule(moduleId: ModuleId): KnowledgePoint[] {
  return KNOWLEDGE_POINTS.filter((point) => point.moduleId === moduleId).sort(
    (a, b) => a.level - b.level
  )
}
