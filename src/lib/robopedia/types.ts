export type SourceTier = 'A' | 'B' | 'C'
export type VoltageClass = 12 | 24 | 48
export type ActuatorBus = 'canfd' | 'can' | 'rs485' | 'uart' | 'other'

export interface CatalogPart {
  id: string
  category: string
  subtype?: string | null
  vendor?: string | null
  vendor_cn?: string | null
  model?: string | null
  title?: string | null
  url?: string | null
  source_tier?: string | null
  verified?: boolean | number | null
  last_checked?: string | null
  price_cny?: number | null
  image_url?: string | null
  specs?: Record<string, unknown> | null
  [key: string]: unknown
}

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'unknown'
export type SelectionVerdict = 'pass' | 'conditional' | 'reject'

export interface SelectionCheck {
  code: string
  label: string
  status: CheckStatus
  detail: string
  expected?: string | number
  actual?: string | number | null
}

export interface LocalQuotePrice {
  priceCny: number
  label: string
  quotedAt?: string | null
  sourceType?: string
  quoteId?: string
}

export interface ActuatorSelectionCriteria {
  categories?: string[]
  subtypes?: string[]
  voltageClass: VoltageClass
  requiredBus?: Exclude<ActuatorBus, 'other'>
  minRatedTorqueNm?: number
  minPeakTorqueNm?: number
  minRatedSpeedRpm?: number
  maxMassKg?: number
  maxUnitPriceCny?: number
  qty?: number
  budgetCny?: number
  minSourceTier?: 'A' | 'B'
  localPrices?: Record<string, LocalQuotePrice>
}

export interface CandidateMetrics {
  voltageClass: VoltageClass
  bus: ActuatorBus
  ratedTorqueNm: number | null
  peakTorqueNm: number | null
  ratedSpeedRpm: number | null
  massKg: number | null
  unitPriceCny: number | null
  totalPriceCny: number | null
  effectiveUnitPriceCny?: number | null
  priceSource?: 'catalog' | 'local_quote' | null
  priceSourceLabel?: string | null
  ratedTorqueDensityNmPerKg: number | null
}

export interface CandidateEvaluation {
  part: CatalogPart
  verdict: SelectionVerdict
  score: number
  checks: SelectionCheck[]
  metrics: CandidateMetrics
  trace: {
    sourceTier: string | null
    url: string | null
    lastChecked: string | null
  }
}

export interface SelectionResult {
  criteria: ActuatorSelectionCriteria
  recommended: CandidateEvaluation[]
  conditional: CandidateEvaluation[]
  rejected: CandidateEvaluation[]
  stats: {
    poolSize: number
    pass: number
    conditional: number
    reject: number
    rejectedBySourceTier: number
  }
}

export type RobotArchitectureType = 'quadruped' | 'wheel_legged' | 'humanoid' | 'arm'

export interface JointModuleInput {
  name: string
  parent?: string
  axis: 'x' | 'y' | 'z'
  pos?: [number, number, number]
  rangeRad?: [number, number]
  linkLengthM: number
  linkRadiusM: number
  linkMassKg: number
  kp?: number
  actuator?: CatalogPart | null
  requiredPeakTorqueNm?: number
  requiredRatedTorqueNm?: number
}

export interface RobotModelParams {
  modelName: string
  type: RobotArchitectureType
  baseMassKg: number
  basePos?: [number, number, number]
  modules: JointModuleInput[]
}

export interface ActuatorModelInfo {
  partId: string
  model: string
  tauPeakNm: number | null
  tauRatedNm: number | null
  ktNmPerA: number | null
  armatureKgm2: number | null
  armatureSource: 'part_armature' | 'computed_from_rotor' | 'unavailable'
  estimatedPeakCurrentA: number | null
  estimatedRatedCurrentA: number | null
}

export interface ModelledBody {
  name: string
  parentName: string
  pos: [number, number, number]
  jointName: string
  axis: [number, number, number]
  rangeRad: [number, number] | null
  linkLengthM: number
  linkRadiusM: number
  linkMassKg: number
  actuatorMassKg: number | null
  bodyMassKg: number | null
  kp: number
  actuator: ActuatorModelInfo | null
  torqueIssues: string[]
}

export interface BomLine {
  key: string
  partId: string | null
  category: string
  name: string
  qty: number
  unit: string
  unitPriceCny: number | null
  subtotalCny: number | null
  sourceTier: string | null
}

export interface ParametricModel {
  params: RobotModelParams
  bodies: ModelledBody[]
  bom: {
    currency: 'CNY'
    lines: BomLine[]
    knownCny: number
    unpricedLineCount: number
    hasCGradeSource: boolean
  }
  mass: {
    knownTotalKg: number
    complete: boolean
    unknownActuatorMassCount: number
  }
  assumptions: string[]
}
