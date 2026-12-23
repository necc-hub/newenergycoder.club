export interface KitBomMember {
  kind: string
  name: string
  category: string
  path: string
  sizeBytes: number
  downloadUrl?: string
}

export interface ComponentKit {
  kitId: string
  title: string
  group: string
  description: string
  familyCount: number
  assemblyCount: number
  stepCount: number
  bomMemberCount: number
  sampleFamilies: Array<{ title: string; partCount: number; libraryName: string }>
  bomMembers: KitBomMember[]
}

export interface CadPartItem {
  id: string
  name: string
  displayName?: string
  fileName: string
  ext: string
  sizeBytes: number
  localPath: string
  libraryRelPath?: string
  locationLabel?: string
  downloadUrl: string
  previewUrl?: string | null
  previewWidth?: number | null
  previewHeight?: number | null
  specTokens: string[]
}

export interface PartFamily {
  familyId: string
  title: string
  displayTitle?: string
  previewUrl?: string | null
  previewAlt?: string | null
  category: string
  parentPathLabel: string
  subPath: string
  libraryName: string
  partGroup: string
  partGroupLabel: string
  partCount: number
  totalSizeBytes: number
  specTokens: string[]
  sourceDir: string
  items: CadPartItem[]
  truncatedItems: number
}

export interface AssemblyGroupItem {
  assemblyId: string
  title: string
  group: string
  groupLabel: string
  sourceDir: string
  relLabel: string
  assemblyFileCount: number
  companionPartCount: number
  totalDirBytes: number
  topAssemblies: Array<{ name: string; fileName: string; sizeBytes: number; localPath: string }>
  isComponentLibraryDir: boolean
}

export interface ZipCadPack {
  zipId: string
  name: string
  fileName: string
  categoryLabel: string
  zipPath: string
  sizeBytes: number
  cadFileCount: number
  formatBreakdown: Record<string, number>
  sampleFiles: string[]
}

export interface TeamModel {
  team: string
  title: string
  kind: string
  sourcePath: string
  cadFileCount: number
  packCount: number
  formatBreakdown: Record<string, number>
  sampleFiles: string[]
  totalBytes: number
}

export interface PartsLibraryData {
  summary: {
    familyCount: number
    totalPartFilesExact: number
    assemblyGroupCount: number
    zipPackCount: number
    kitCount: number
    teamModelCount: number
    teamModelCadFileCount: number
    byTeam: Record<string, number>
    byLibrary: Record<string, number>
    byPartGroup: Record<string, number>
  }
  partGroups: Record<string, string>
  assemblyGroups: Record<string, string>
  kits: ComponentKit[]
  families: PartFamily[]
  assemblies: AssemblyGroupItem[]
  zipPacks: ZipCadPack[]
  teamModels: TeamModel[]
}

export function buildKitBomCsv(kit: ComponentKit): string {
  const esc = (v: string | number | null | undefined) => {
    if (v === null || v === undefined) return ''
    const s = String(v)
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const header = ['组件包', '成员类型', '名称', '分类', '本地路径', '大小(bytes)', '下载路径']
  const rows = kit.bomMembers.map((m) => [
    kit.title,
    m.kind,
    m.name,
    m.category,
    m.path,
    m.sizeBytes,
    m.downloadUrl || '',
  ])
  return [header.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n')
}
