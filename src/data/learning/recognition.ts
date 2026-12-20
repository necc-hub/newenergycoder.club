import type { KnowledgePoint, SkillLevel, SkillModule } from './electronicsBasics'
import type { QuizImage, QuizQuestion } from './electronicsQuiz'

export const RECOGNITION_LEVELS: SkillLevel[] = [
  { code: '01', title: '看图识件' },
  { code: '02', title: '特征分类' },
  { code: '03', title: '用途判断' },
  { code: '04', title: '参数选型' },
  { code: '05', title: '装配辨认' },
  { code: '06', title: '错误排查' }
]

export const RECOGNITION_MODULES: SkillModule[] = [
  {
    id: 'rec-fastener', title: '紧固与定位件', brief: '从头型、光杆段和锁紧结构认元件。',
    cells: [
      { label: '内六角螺钉', pointId: 'rec-fastener-guide' },
      { label: '尼龙防松螺母', pointId: 'rec-fastener-guide' },
      { label: '轴肩螺钉', pointId: 'rec-fastener-guide' },
      { label: '强度等级与规格' },
      { label: '预紧与防松' },
      { label: '错用普通螺钉定位' }
    ]
  },
  {
    id: 'rec-actuator', title: '关节与执行器', brief: '识别一体化关节，并知道选型还要查什么。',
    cells: [
      { label: '一体化关节模组', pointId: 'rec-actuator-guide' },
      { label: '输出法兰与轴', pointId: 'rec-actuator-guide' },
      { label: '驱动与编码器集成', pointId: 'rec-actuator-guide' },
      { label: '转矩 / 转速 / 电压' },
      { label: '机械与通信接口' },
      { label: '堵转与过热风险' }
    ]
  },
  {
    id: 'rec-transmission', title: '传动与支承件', brief: '辨认齿轮、轴承、联轴器及其作用。',
    cells: [
      { label: '圆柱齿轮', pointId: 'rec-transmission-guide' },
      { label: '滚动轴承', pointId: 'rec-transmission-guide' },
      { label: '弹性联轴器', pointId: 'rec-transmission-guide' },
      { label: '传动比与承载' },
      { label: '安装与对中' },
      { label: '磨损、卡滞与回差' }
    ]
  },
  {
    id: 'rec-sensor', title: '传感与限位', brief: '从执行触点和机械结构判断检测方式。',
    cells: [
      { label: '滚轮限位开关', pointId: 'rec-sensor-guide' },
      { label: '触点与摆杆', pointId: 'rec-sensor-guide' },
      { label: '位置检测', pointId: 'rec-sensor-guide' },
      { label: '触发位置与回差' },
      { label: '安装与接线' },
      { label: '抖动与误触发' }
    ]
  },
  {
    id: 'rec-wheel', title: '轮系与移动件', brief: '从斜置辊子辨认全向移动轮系。',
    cells: [
      { label: '麦克纳姆轮', pointId: 'rec-wheel-guide' },
      { label: '斜置辊子', pointId: 'rec-wheel-guide' },
      { label: '全向移动', pointId: 'rec-wheel-guide' },
      { label: '轮径与载荷' },
      { label: '左右与前后安装' },
      { label: '装反后的运动异常' }
    ]
  }
]

export const RECOGNITION_POINTS: KnowledgePoint[] = [
  {
    id: 'rec-fastener-guide', moduleId: 'rec-fastener', level: 1,
    title: '看结构认紧固件：内六角、尼龙圈与光杆轴肩',
    summary: '图片认知先看有辨识度的结构，再看规格。头型决定工具，轴段决定用途，锁紧结构决定防松方式。',
    keyPoints: [
      '12.9 级内六角螺钉常见于需要较高预紧力的连接，规格仍需按直径、长度和拧紧条件核对。',
      '尼龙防松螺母顶部的非金属圈提供锁紧阻力，反复拆装和高温会影响锁紧能力。',
      '轴肩螺钉有明显的光杆段，适合定位或铰接；普通全螺纹螺钉不能直接替代其定位功能。'
    ],
    pitfalls: ['只凭“黑色螺钉”判断强度等级，最终仍需查标记和采购规格。', '把尼龙防松螺母当作可无限重复使用的零件。'],
    references: [{ label: 'RoboWiki 部件库', url: 'https://robowiki.org.cn/catalog.html' }]
  },
  {
    id: 'rec-actuator-guide', moduleId: 'rec-actuator', level: 2,
    title: '一体化关节模组：外形像电机，功能不止电机',
    summary: '一体化关节通常集成电机、减速、驱动与位置反馈。认出来以后，还要核对机械、电气和通信接口。',
    keyPoints: [
      '输出法兰、中心轴和外壳安装孔决定机械集成方式。',
      '选型必须核对额定/峰值转矩、转速、供电电压、减速比和反馈分辨率。',
      '驱动器集成不代表可以忽略散热、限流和急停。',
      '具体型号参数以厂商手册为准，图片只用于识别类别和接口。'
    ],
    pitfalls: ['只看外形尺寸就替换不同型号关节。', '忽略通信协议和供电能力，机械装上后仍无法使用。'],
    references: [{ label: 'RoboWiki 关节部件资料', url: 'https://robowiki.org.cn/catalog.html' }]
  },
  {
    id: 'rec-transmission-guide', moduleId: 'rec-transmission', level: 2,
    title: '传动与支承：齿轮、轴承、联轴器分工不同',
    summary: '齿轮改变运动与转矩，轴承支承旋转并降低摩擦，联轴器连接轴系并可补偿一定安装误差。',
    keyPoints: [
      '圆柱齿轮通过齿形啮合传动，需核对模数、齿数、压力角和中心距。',
      '滚动轴承选型要看载荷方向、转速、内外径和安装配合。',
      '弹性联轴器可缓冲并补偿小量对中误差，但不能用来容忍明显装配偏心。'
    ],
    references: [{ label: 'NEC 通用机械元件示意图', url: 'https://github.com/necc-hub/new_energy_coder_club' }]
  },
  {
    id: 'rec-sensor-guide', moduleId: 'rec-sensor', level: 2,
    title: '限位开关：机械触发行程，电气输出状态',
    summary: '滚轮摆杆把机构接触转化为触点动作。安装时要同时考虑触发位置、超程和接线方式。',
    keyPoints: [
      '摆杆和滚轮用于降低接触摩擦并允许一定接近角度。',
      '安装位置要给触发后的机构留出安全超程，避免撞坏开关。',
      '软件需要处理触点抖动，并区分常开/常闭接法。'
    ],
    pitfalls: ['把限位开关当作唯一安全措施。', '让高速机构直接撞击开关本体。']
  },
  {
    id: 'rec-wheel-guide', moduleId: 'rec-wheel', level: 2,
    title: '麦克纳姆轮：斜置辊子带来侧向分力',
    summary: '麦轮外周的斜置辊子使轮速可合成为纵移、横移和旋转，但安装相位必须正确。',
    keyPoints: [
      '相邻轮的辊子方向和左右/前后位置必须与底盘运动学一致。',
      '横移能力与辊子角度、接地状态和载荷分配有关。',
      '图片只能确认轮系类别，选型还需核对直径、宽度、轴孔和承载。'
    ],
    references: [{ label: 'NEC 轮系教学示意图', url: 'https://github.com/necc-hub/new_energy_coder_club' }]
  }
]

const roboImage = (file: string, alt: string, width: number, height: number): QuizImage => ({
  url: `/images/quiz/recognition/${file}`,
  alt,
  width,
  height,
  source: 'RoboWiki 部件库',
  sourceUrl: 'https://robowiki.org.cn/catalog.html',
  credit: 'RoboWiki 收录；原图版权归原厂商或原提供方'
})

const necImage = (file: string, alt: string): QuizImage => ({
  url: `/images/quiz/recognition/${file}`,
  alt,
  width: 640,
  height: 420,
  source: 'NEC 教学示意图',
  sourceUrl: 'https://github.com/necc-hub/new_energy_coder_club',
  credit: 'NEC 重绘的通用元件示意图'
})

const opts = (...texts: string[]) => texts.map((text, index) => ({ id: String.fromCharCode(97 + index), text }))
const TF = [{ id: 't', text: '正确' }, { id: 'f', text: '错误' }]

export const RECOGNITION_QUESTIONS: QuizQuestion[] = [
  {
    id: 'rec-f-01', moduleId: 'rec-fastener', type: 'image', difficulty: 1,
    stem: '观察图中的头型和螺纹，这类紧固件是？',
    image: roboImage('generic-129-screw.jpg', '几枚带圆柱头和内六角孔的黑色螺纹紧固件', 763, 614),
    options: opts('12.9 级内六角螺钉', '尼龙防松螺母', '轴肩螺钉', '弹性联轴器'), answer: ['a'],
    explanation: '图中是内六角圆柱头螺钉；具体强度等级仍需查头部标记和采购规格。', pointId: 'rec-fastener-guide'
  },
  {
    id: 'rec-f-02', moduleId: 'rec-fastener', type: 'image', difficulty: 2,
    stem: '这类 12.9 级内六角螺钉更适合哪种需求？',
    image: roboImage('generic-129-screw.jpg', '不同长度的黑色内六角圆柱头螺钉', 763, 614),
    options: opts('需要较高预紧力的机械连接', '检测行程', '电路去耦', '测量转速'), answer: ['a'],
    explanation: '12.9 级常用于较高预紧力场合，但拧紧力矩要按规格和润滑条件核对。', pointId: 'rec-fastener-guide'
  },
  {
    id: 'rec-f-03', moduleId: 'rec-fastener', type: 'image', difficulty: 1,
    stem: '图中螺母顶部的蓝色圈提示它属于哪类零件？',
    image: roboImage('generic-lock-nut.webp', '数枚顶部带蓝色非金属圈的六角螺母', 668, 519),
    options: opts('尼龙防松螺母', '轴肩螺钉', '深沟球轴承', '圆柱齿轮'), answer: ['a'],
    explanation: '蓝色尼龙圈提供锁紧阻力；高温和反复拆装后应检查锁紧性能。', pointId: 'rec-fastener-guide'
  },
  {
    id: 'rec-f-04', moduleId: 'rec-fastener', type: 'image', difficulty: 1,
    stem: '图中有明显光杆段、端部带螺纹的紧固件是？',
    image: roboImage('generic-shoulder-screw.webp', '数枚带长光杆段和端部短螺纹的内六角紧固件', 678, 619),
    options: opts('轴肩螺钉（塞打螺丝）', '普通全螺纹螺钉', '尼龙螺母', '限位开关'), answer: ['a'],
    explanation: '光杆轴肩段是辨识特征，常用于定位、导向或铰接。', pointId: 'rec-fastener-guide'
  },
  {
    id: 'rec-f-05', moduleId: 'rec-fastener', type: 'image', difficulty: 2,
    stem: '在铰接机构中使用图中的轴肩螺钉，主要利用哪个部位作转动定位面？',
    image: roboImage('generic-shoulder-screw.webp', '轴肩螺钉的光杆段和螺纹段对比', 678, 619),
    options: opts('光杆轴肩段', '内六角孔', '头部滚花', '螺纹牙顶'), answer: ['a'],
    explanation: '轴肩段提供更稳定的定位与转动表面，螺纹主要负责紧固。', pointId: 'rec-fastener-guide'
  },
  {
    id: 'rec-a-01', moduleId: 'rec-actuator', type: 'image', difficulty: 1,
    stem: '图中带输出法兰和较厚筒状壳体的部件，属于哪一类？',
    image: roboImage('robstride-rs00.webp', '带圆形输出法兰、安装孔和筒状壳体的机电部件', 900, 729),
    options: opts('一体化关节执行器', '机械限位开关', '防松螺母', '普通同步带'), answer: ['a'],
    explanation: '这是一体化关节模组的典型形态，通常集成电机、减速、驱动和反馈。', pointId: 'rec-actuator-guide'
  },
  {
    id: 'rec-a-02', moduleId: 'rec-actuator', type: 'image', difficulty: 3,
    stem: '选用图中的一体化关节时，哪组参数最必须同时核对？',
    image: roboImage('robstride-rs00.webp', '一体化关节的输出端与外壳安装界面', 900, 729),
    options: opts('转矩、转速、电压、机械与通信接口', '只看外壳颜色', '只看包装重量', '只看图片像素'), answer: ['a'],
    explanation: '外形识别只是第一步，机电参数和协议必须共同匹配。', pointId: 'rec-actuator-guide'
  },
  {
    id: 'rec-a-03', moduleId: 'rec-actuator', type: 'image', difficulty: 1,
    stem: '这张图中的部件与上一张属于同一功能类别，其类别是？',
    image: roboImage('robstride-rs01.webp', '另一种法兰和中心轴结构的一体化机电关节', 900, 729),
    options: opts('一体化关节执行器', '滚动轴承', '轴肩螺钉', '限位开关'), answer: ['a'],
    explanation: '尽管法兰和轴结构不同，它仍是一体化关节执行器。', pointId: 'rec-actuator-guide'
  },
  {
    id: 'rec-a-04', moduleId: 'rec-actuator', type: 'judge', difficulty: 2,
    stem: '一体化关节已经集成驱动器，因此可以不再考虑散热、限流和急停。',
    options: TF, answer: ['f'],
    explanation: '集成度提高并不消除热、过流和安全停止的需求。', pointId: 'rec-actuator-guide'
  },
  {
    id: 'rec-t-01', moduleId: 'rec-transmission', type: 'image', difficulty: 1,
    stem: '图中带均布轮齿和中心孔的元件是？',
    image: necImage('gear.svg', '带均布外齿、中心圆孔和径向加强筋的盘状机械元件'),
    options: opts('圆柱齿轮', '尼龙螺母', '限位开关', '一体化关节'), answer: ['a'],
    explanation: '图示为齿轮的通用结构；实际选用还要核对模数、齿数和压力角。', pointId: 'rec-transmission-guide'
  },
  {
    id: 'rec-t-02', moduleId: 'rec-transmission', type: 'image', difficulty: 1,
    stem: '图中由内外圈和滚动体构成的元件主要作用是什么？',
    image: necImage('bearing.svg', '同心内外圈之间均布多个圆形滚动体的机械元件'),
    options: opts('支承旋转并降低摩擦', '储存电能', '检测磁场', '锁紧螺纹'), answer: ['a'],
    explanation: '图中是滚动轴承示意图，选型需核对载荷方向、转速和安装尺寸。', pointId: 'rec-transmission-guide'
  },
  {
    id: 'rec-t-03', moduleId: 'rec-transmission', type: 'image', difficulty: 1,
    stem: '图中连接两段轴、中央带弹性体的部件是？',
    image: necImage('coupling.svg', '左右两个金属轮毂由中央弹性元件连接的轴系部件'),
    options: opts('弹性联轴器', '滚动轴承', '麦轮', '螺钉'), answer: ['a'],
    explanation: '弹性联轴器连接两轴，可缓冲并补偿小量安装误差。', pointId: 'rec-transmission-guide'
  },
  {
    id: 'rec-t-04', moduleId: 'rec-transmission', type: 'image', difficulty: 2,
    stem: '关于图中弹性联轴器的使用，哪项说法正确？',
    image: necImage('coupling.svg', '弹性联轴器两侧轴和中央弹性体示意'),
    options: opts('可补偿小量对中误差，但不能替代正确装配', '可无限容忍轴偏心', '用于测量电流', '用于防止螺母松动'), answer: ['a'],
    explanation: '弹性元件有一定补偿能力，明显偏心仍会造成振动和早期失效。', pointId: 'rec-transmission-guide'
  },
  {
    id: 'rec-t-05', moduleId: 'rec-transmission', type: 'image', difficulty: 2,
    stem: '两个图中所示的圆柱齿轮外啮合时，主动轮与从动轮的转向关系是？',
    image: necImage('gear.svg', '用于判断齿轮啮合转向的圆柱齿轮示意图'),
    options: opts('转向相反', '转向始终相同', '没有确定关系', '两轮都不能转动'), answer: ['a'],
    explanation: '一对外啮合圆柱齿轮转向相反；齿数比同时决定转速与转矩关系。', pointId: 'rec-transmission-guide'
  },
  {
    id: 'rec-s-01', moduleId: 'rec-sensor', type: 'image', difficulty: 1,
    stem: '图中带滚轮摆杆和底部引出端的元件是？',
    image: necImage('limit-switch.svg', '矩形壳体上带滚轮摆杆、下方有三个电气引出端'),
    options: opts('滚轮限位开关', '直流减速电机', '同步带轮', '防松螺母'), answer: ['a'],
    explanation: '滚轮摆杆是机械限位开关的典型外部特征。', pointId: 'rec-sensor-guide'
  },
  {
    id: 'rec-s-02', moduleId: 'rec-sensor', type: 'image', difficulty: 2,
    stem: '安装图中的限位开关时，哪项最合理？',
    image: necImage('limit-switch.svg', '限位开关的滚轮、摆杆和壳体'),
    options: opts('确认触发点并预留安全超程', '让高速机构直接撞壳体', '只看颜色随意安装', '用胶水封住摆杆'), answer: ['a'],
    explanation: '触发点、接近方向、超程和触点接法都要核对，软件还需处理抖动。', pointId: 'rec-sensor-guide'
  },
  {
    id: 'rec-w-01', moduleId: 'rec-wheel', type: 'image', difficulty: 1,
    stem: '图中轮周带有多组斜置辊子的轮子是什么？',
    image: necImage('mecanum-wheel.svg', '轮周左右交错布置多组斜向辊子的移动轮'),
    options: opts('麦克纳姆轮', '普通实心轮', '圆柱齿轮', '滚动轴承'), answer: ['a'],
    explanation: '斜置辊子是麦克纳姆轮最明显的识别特征。', pointId: 'rec-wheel-guide'
  },
  {
    id: 'rec-w-02', moduleId: 'rec-wheel', type: 'image', difficulty: 2,
    stem: '正确配套安装四个图中的麦轮后，最典型的运动能力是？',
    image: necImage('mecanum-wheel.svg', '麦克纳姆轮的斜置辊子和中心轴孔'),
    options: opts('在不改变车头方向时横向移动', '只能沿直线前进', '把电能转为气压', '自动锁紧所有螺钉'), answer: ['a'],
    explanation: '麦轮底盘可横移和斜移，但前提是轮序、辊子方向和控制模型一致。', pointId: 'rec-wheel-guide'
  }
]
