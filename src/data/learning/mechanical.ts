import type { KnowledgePoint, SkillLevel, SkillModule } from './electronicsBasics'
import type { QuizQuestion } from './electronicsQuiz'

export const MECHANICAL_LEVELS: SkillLevel[] = [
  { code: '01', title: '认知与工具' },
  { code: '02', title: '材料与标准件' },
  { code: '03', title: '机构与传动' },
  { code: '04', title: '设计与制图' },
  { code: '05', title: '加工与装配' },
  { code: '06', title: '测试与优化' }
]

export const MECHANICAL_MODULES: SkillModule[] = [
  {
    id: 'mech-materials',
    title: '材料与标准件',
    brief: '先分清材料、紧固件和轴承，再谈轻量化。',
    cells: [
      { label: '卡尺与材料标记', pointId: 'mech-material-selection' },
      { label: '铝合金 / 钢 / 工程塑料', pointId: 'mech-material-selection' },
      { label: '螺钉与防松', pointId: 'mech-material-selection' },
      { label: '强度与刚度校核' },
      { label: '标准件优先' },
      { label: '疲劳与腐蚀' }
    ]
  },
  {
    id: 'mech-chassis',
    title: '底盘与轮系',
    brief: '轮子怎么装，直接决定底盘能怎么动。',
    cells: [
      { label: '差速 / 全向 / 麦轮', pointId: 'mech-chassis-wheels' },
      { label: '轮径与接地', pointId: 'mech-chassis-wheels' },
      { label: '麦轮辊子方向', pointId: 'mech-chassis-wheels' },
      { label: '运动学逆解' },
      { label: '悬挂与重心' },
      { label: '打滑与跑偏' }
    ]
  },
  {
    id: 'mech-transmission',
    title: '传动与减速',
    brief: '用转速、转矩和效率选择传动方案。',
    cells: [
      { label: '齿轮 / 同步带 / 链条', pointId: 'mech-transmission-basics' },
      { label: '传动比计算', pointId: 'mech-transmission-basics' },
      { label: '张紧与中心距', pointId: 'mech-transmission-basics' },
      { label: '效率与回差' },
      { label: '润滑与防护' },
      { label: '异响与跳齿' }
    ]
  },
  {
    id: 'mech-actuator',
    title: '执行机构',
    brief: '把电机运动变成夹持、弹射或举升。',
    cells: [
      { label: '自由度与行程', pointId: 'mech-actuator-design' },
      { label: '夹持力与摩擦', pointId: 'mech-actuator-design' },
      { label: '连杆与凸轮', pointId: 'mech-actuator-design' },
      { label: '机构简图与干涉' },
      { label: '限位与缓冲' },
      { label: '卡滞与失稳' }
    ]
  },
  {
    id: 'mech-drawing',
    title: '制图与识图',
    brief: '从三视图、剖视图和标注里读出真实结构。',
    cells: [
      { label: '主视图 / 俯视图 / 左视图', pointId: 'mech-drawing-reading' },
      { label: '尺寸与直径符号', pointId: 'mech-drawing-reading' },
      { label: '剖视与局部视图', pointId: 'mech-drawing-reading' },
      { label: '公差与技术要求' },
      { label: 'BOM 与图号' },
      { label: '图纸错漏检查' }
    ]
  },
  {
    id: 'mech-assembly',
    title: '配合与装配',
    brief: '能装上只是开始，还要可拆、可测、可维护。',
    cells: [
      { label: '间隙 / 过渡 / 过盈', pointId: 'mech-assembly-fits' },
      { label: '轴肩与定位', pointId: 'mech-assembly-fits' },
      { label: '轴承安装', pointId: 'mech-assembly-fits' },
      { label: '装配顺序与基准' },
      { label: '打表与复测' },
      { label: '松动与异常磨损' }
    ]
  }
]

export const MECHANICAL_POINTS: KnowledgePoint[] = [
  {
    id: 'mech-material-selection',
    moduleId: 'mech-materials',
    level: 2,
    title: '材料选型：轻、强、好加工不可兼得',
    summary: '机械选材先看载荷、刚度、加工方式和成本，再看密度。只追求“最轻”或“最硬”通常会牺牲别的指标。',
    keyPoints: [
      '6061 铝合金密度约 2.7 g/cm³，适合多数轻量化框架；45# 钢密度约 7.85 g/cm³，更适合轴、销和高强度连接。',
      'PLA 适合快速验证外形与装配，不宜直接承担持续高载荷或高温环境。',
      '尼龙耐磨、有韧性，常用于垫块、滑块和低负载齿轮，但尺寸稳定性受吸湿影响。',
      '标准件优先：螺钉、螺母、轴承和轴肩螺钉尽量采用已有规格，减少非必要定制。'
    ],
    pitfalls: ['只按材料强度选型，忽略板厚和结构刚度。', '把 3D 打印原型直接当成赛用承力件。'],
    parameters: [
      { label: '6061 铝密度', value: '约 2.7 g/cm³' },
      { label: '45# 钢密度', value: '约 7.85 g/cm³' }
    ],
    references: [
      { label: 'NEC 机构设计文档', url: 'https://github.com/necc-hub/docs' },
      { label: 'RoboWiki 结构件库', url: 'https://robowiki.org.cn/catalog.html' }
    ]
  },
  {
    id: 'mech-chassis-wheels',
    moduleId: 'mech-chassis',
    level: 3,
    title: '全向轮与麦轮：自由移动来自辊子约束',
    summary: '全向轮和麦轮都能把轮速分解成平面运动，但轮子的数量、相位和辊子方向不能随意替换。',
    keyPoints: [
      '三轮全向底盘常按 120° 均布，轮心位于同一圆周上。',
      '四轮麦轮底盘相邻轮的辊子方向通常相反，装错会出现横移无力或自转异常。',
      '轮半径增大时，同样转速下线速度提高，但同样转矩下轮缘驱动力下降。',
      '重心、悬挂和轮胎压缩量会改变各轮接地压力，进而影响运动学模型的准确性。'
    ],
    pitfalls: ['只调运动学代码，不检查麦轮左右与前后安装方向。', '忽略轮子压缩和地面打滑，把定位误差全部归因于编码器。'],
    references: [{ label: 'NEC 底盘设计文档', url: 'https://github.com/necc-hub/docs' }]
  },
  {
    id: 'mech-transmission-basics',
    moduleId: 'mech-transmission',
    level: 3,
    title: '传动比、张紧与回差',
    summary: '传动设计首先确定输入输出转速和转矩，再核对空间、效率、噪声与维护成本。',
    keyPoints: [
      '外啮合齿轮减速比按从动轮齿数 ÷ 主动轮齿数计算；理想减速会放大输出转矩，同时降低输出转速。',
      '同步带靠齿形啮合传动，适合要求传动比稳定且不希望明显打滑的场合。',
      '链传动承载能力较强，但需要润滑、防护和张紧，噪声通常也更大。',
      '回差会影响换向精度；仅靠提高控制增益不能消除机械间隙。'
    ],
    pitfalls: ['同步带过松跳齿、过紧拉伤轴承。', '把理论传动比当成实际输出，忽略效率和负载。']
  },
  {
    id: 'mech-actuator-design',
    moduleId: 'mech-actuator',
    level: 4,
    title: '执行机构：先画运动链，再算力',
    summary: '夹爪、弹射、抬升等机构应先明确自由度、行程和极限位置，再校核输出力与结构强度。',
    keyPoints: [
      '夹持力要换算成接触面的法向力，并结合摩擦系数判断是否会滑落。',
      '连杆机构要检查死点、干涉、活动空间和装配方向。',
      '气缸输出力与气压和有效面积有关，节流阀主要调速度，不等于直接提高输出力。',
      '运动末端必须考虑机械限位和缓冲，不能只依靠软件停止。'
    ],
    pitfalls: ['按空载动作选型，没有测实际负载和冲击。', '让机构在极限位置硬顶电机或气缸。'],
    references: [
      { label: 'ROBOCON 机械组真实项目', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/competitions/2025-robocon/机械组' }
    ]
  },
  {
    id: 'mech-drawing-reading',
    moduleId: 'mech-drawing',
    level: 4,
    title: '工程图识读：视图、符号与公差一起看',
    summary: '读图不是只找长宽高，而是把多个视图、剖面和尺寸标注还原成同一个零件。',
    keyPoints: [
      '常见三视图为主视图、俯视图、左视图；先用轮廓对应关系判断结构。',
      'Ø 表示直径，R 表示半径；螺纹、沉孔、倒角等还要看专用标注。',
      '剖视图用于表达内部孔腔和不可见结构，剖面线方向与间隔帮助识别同一零件。',
      '尺寸公差、形位公差、粗糙度和材料热处理共同决定加工与验收要求。'
    ],
    pitfalls: ['只看主视图就下料，漏掉其他视图里的孔和台阶。', '把未注尺寸按比例从图上量取，而不是找设计人员确认。'],
    references: [
      { label: 'ROBOCON STEP 图纸目录', url: 'https://gitee.com/darrenpig/new_energy_coder_club/tree/master/competitions/2025-robocon/机械组-Step图纸' }
    ]
  },
  {
    id: 'mech-assembly-fits',
    moduleId: 'mech-assembly',
    level: 5,
    title: '配合、定位与防松',
    summary: '装配质量取决于基准、定位和受力路径。螺钉拧紧并不能补救错误的孔位与配合。',
    keyPoints: [
      '间隙配合便于相对运动或拆装，过盈配合用于固定连接，选择要看载荷和加工能力。',
      '轴肩螺钉用光杆段定位或作铰接轴，不能用普通螺钉的螺纹段代替精确定位面。',
      '振动环境可用尼龙防松螺母、金属锁紧螺母或螺纹胶；高温场景要核对尼龙材料耐温。',
      '装配后检查轴向窜动、径向跳动和紧固顺序，保留可维护的拆卸空间。'
    ],
    pitfalls: ['用加大拧紧力解决孔位偏差。', '把轴承强压在错误的配合面上，导致内外圈变形。'],
    references: [{ label: 'RoboWiki 紧固件资料', url: 'https://robowiki.org.cn/catalog.html' }]
  }
]

const opts = (...texts: string[]) => texts.map((text, index) => ({ id: String.fromCharCode(97 + index), text }))
const TF = [{ id: 't', text: '正确' }, { id: 'f', text: '错误' }]

export const MECHANICAL_QUESTIONS: QuizQuestion[] = [
  { id: 'mech-mat-01', moduleId: 'mech-materials', type: 'single', difficulty: 1, stem: '需要兼顾轻量化和可加工性的机器人框架，优先考虑哪种材料？', options: opts('6061 铝合金', '45# 钢', '普通玻璃', '陶瓷'), answer: ['a'], explanation: '6061 铝合金密度低、加工和采购方便，是常见框架材料。', pointId: 'mech-material-selection' },
  { id: 'mech-mat-02', moduleId: 'mech-materials', type: 'single', difficulty: 2, stem: 'PLA 打印件最适合直接用于哪种场景？', options: opts('外形与装配验证原型', '长期高温承力轴', '高速重载齿轮', '弹簧'), answer: ['a'], explanation: 'PLA 适合快速原型，持续高载荷、高温和冲击环境需要重新选材。', pointId: 'mech-material-selection' },
  { id: 'mech-mat-03', moduleId: 'mech-materials', type: 'judge', difficulty: 2, stem: '只要材料强度足够，板厚和结构刚度可以不再校核。', options: TF, answer: ['f'], explanation: '强度够不代表变形小；刚度还受弹性模量、截面和支撑方式影响。', pointId: 'mech-material-selection' },
  { id: 'mech-ch-01', moduleId: 'mech-chassis', type: 'single', difficulty: 1, stem: '三轮全向底盘常见的轮子布置角度是？', options: opts('三轮互成 60°', '三轮互成 90°', '三轮互成 120°', '三轮任意角度'), answer: ['c'], explanation: '三轮互成 120° 且接触点共圆，便于建立统一逆运动学模型。', pointId: 'mech-chassis-wheels' },
  { id: 'mech-ch-02', moduleId: 'mech-chassis', type: 'single', difficulty: 2, stem: '麦轮底盘横移无力且自转异常，首先应检查什么？', options: opts('外壳颜色', '各轮辊子方向与安装位置', '螺钉表面处理', '图纸打印比例'), answer: ['b'], explanation: '麦轮装错位置或辊子方向会破坏受力分解，应先排除机械安装问题。', pointId: 'mech-chassis-wheels' },
  { id: 'mech-ch-03', moduleId: 'mech-chassis', type: 'single', difficulty: 2, stem: '电机转速和输出转矩不变，增大驱动轮半径会怎样？', options: opts('线速度提高，轮缘驱动力下降', '线速度下降，轮缘驱动力提高', '两者都不变', '两者都提高'), answer: ['a'], explanation: 'v=ωr，F=T/r；半径增大使线速度提高、轮缘力下降。', pointId: 'mech-chassis-wheels' },
  { id: 'mech-tr-01', moduleId: 'mech-transmission', type: 'single', difficulty: 2, stem: '主动齿轮 20 齿、从动齿轮 60 齿，理想减速比是多少？', options: opts('1:3', '3:1', '1:1', '6:1'), answer: ['b'], explanation: '减速比为从动轮齿数÷主动轮齿数=60/20=3，即 3:1。', pointId: 'mech-transmission-basics' },
  { id: 'mech-tr-02', moduleId: 'mech-transmission', type: 'single', difficulty: 1, stem: '要求传动比稳定且尽量减少摩擦打滑，优先考虑？', options: opts('同步带', '平皮带', '绳传动', '摩擦轮'), answer: ['a'], explanation: '同步带靠齿形啮合，传动比相对稳定；仍需正确张紧。', pointId: 'mech-transmission-basics' },
  { id: 'mech-tr-03', moduleId: 'mech-transmission', type: 'multiple', difficulty: 3, stem: '同步带传动出现跳齿，合理的检查项有哪些？（多选）', options: opts('张紧量', '带轮齿形是否匹配', '负载是否超过能力', '把程序字体调大'), answer: ['a', 'b', 'c'], explanation: '跳齿与张紧、齿形匹配和负载有关；字体与机械传动无关。', pointId: 'mech-transmission-basics' },
  { id: 'mech-act-01', moduleId: 'mech-actuator', type: 'single', difficulty: 2, stem: '夹爪是否会夹滑，除夹持力外还必须核对什么？', options: opts('接触面摩擦系数与法向力', '外壳颜色', '线缆长度', '模型文件大小'), answer: ['a'], explanation: '可提供的摩擦保持力约为法向力与摩擦系数的乘积，还要留动态余量。', pointId: 'mech-actuator-design' },
  { id: 'mech-act-02', moduleId: 'mech-actuator', type: 'judge', difficulty: 2, stem: '气缸已经到位，仍应让机构在机械极限位置长时间硬顶。', options: TF, answer: ['f'], explanation: '应有机械限位、缓冲和合理行程，长期硬顶会损坏机构与执行器。', pointId: 'mech-actuator-design' },
  { id: 'mech-act-03', moduleId: 'mech-actuator', type: 'single', difficulty: 2, stem: '连杆机构设计时，哪项不是仅靠三维外观就能确认的？', options: opts('死点与干涉', '活动空间', '极限位置', '表面贴图是否好看'), answer: ['d'], explanation: '贴图不影响力学和运动学；自由度、行程、死点和干涉必须检查。', pointId: 'mech-actuator-design' },
  { id: 'mech-dr-01', moduleId: 'mech-drawing', type: 'single', difficulty: 1, stem: '机械图纸中符号 Ø 通常表示什么？', options: opts('半径', '直径', '粗糙度', '垂直度'), answer: ['b'], explanation: 'Ø 表示直径，R 表示半径。', pointId: 'mech-drawing-reading' },
  { id: 'mech-dr-02', moduleId: 'mech-drawing', type: 'single', difficulty: 2, stem: '需要清楚表达零件内部孔腔时，优先采用？', options: opts('剖视图', '只换颜色', '透视渲染', '放大标题栏'), answer: ['a'], explanation: '剖视图通过假想剖切展示内部结构，配合剖面线和其他视图读图。', pointId: 'mech-drawing-reading' },
  { id: 'mech-dr-03', moduleId: 'mech-drawing', type: 'judge', difficulty: 3, stem: '图中没有标注的尺寸，可以直接按比例从打印图量取后加工。', options: TF, answer: ['f'], explanation: '未注尺寸必须查原模型或向设计人员确认，打印比例和图纸缩放不可靠。', pointId: 'mech-drawing-reading' },
  { id: 'mech-as-01', moduleId: 'mech-assembly', type: 'single', difficulty: 2, stem: '轴肩螺钉用于铰接时，主要承担定位作用的是？', options: opts('光杆轴肩段', '螺纹段', '内六角孔', '头部滚花'), answer: ['a'], explanation: '轴肩段提供较稳定的定位和转动表面，螺纹用于紧固。', pointId: 'mech-assembly-fits' },
  { id: 'mech-as-02', moduleId: 'mech-assembly', type: 'single', difficulty: 2, stem: '振动环境下防止螺母松脱，较合适的做法是？', options: opts('使用合格防松螺母或螺纹胶', '只换更长螺钉', '减少螺纹啮合长度', '在螺纹上涂水'), answer: ['a'], explanation: '防松件和螺纹胶要有明确工况依据，啮合长度不能随意减少。', pointId: 'mech-assembly-fits' },
  { id: 'mech-as-03', moduleId: 'mech-assembly', type: 'multiple', difficulty: 3, stem: '装配完成后应检查哪些项目？（多选）', options: opts('轴向窜动', '径向跳动', '拆卸与维护空间', '文件名是否足够长'), answer: ['a', 'b', 'c'], explanation: '装配质量要通过运动精度、紧固状态和维护空间确认。', pointId: 'mech-assembly-fits' }
]
