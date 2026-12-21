import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ExternalLink, ChevronDown, ChevronUp } from 'lucide-react'
import { ImageProxy } from '@/components/ui/image-proxy'
import { getProjectById } from '@/data/projects'
import { cn } from '@/lib/utils'
import type { TeamMember } from '@/lib/i18n/types/translations'
import type { AspectRatio } from '@/types/ui'
import { MemberContactLinks } from './MemberContactLinks'
import { deriveDepartment } from '@/lib/team/departments'

export type MemberCardVariant = 'featured' | 'compact'

interface MemberCardProps {
  member: TeamMember
  variant?: MemberCardVariant
  aspectRatio?: AspectRatio
  onClick?: () => void
  /** 是否首屏卡片，首屏卡片不懒加载以优化 LCP */
  priority?: boolean
  className?: string
}

const CARD_BASE_STYLES =
  'team-card group overflow-hidden bg-card/90 backdrop-blur-md border-primary/30 shadow-lg'

function MemberAvatar({
  member,
  aspectRatio = 'aspect-[3/4]',
  priority = false,
}: {
  member: TeamMember
  aspectRatio?: AspectRatio
  priority?: boolean
}) {
  const [hasError, setHasError] = useState(false);
  // 占位首字母 SVG（非真实照片）用 contain 展示，避免 object-cover 把竖版卡片里的文字切边
  const isPlaceholderAvatar = member.image.includes('dicebear.com')

  return (
    <div className={cn('relative overflow-hidden bg-muted/40 dark:bg-muted/20', aspectRatio)}>
      {!hasError ? (
        <ImageProxy
          src={member.image}
          alt={member.name}
          // imagePosition 允许单成员指定裁剪焦点（如张岩皓从左边裁剪）；未指定时回退 center
          style={{ objectPosition: member.imagePosition ?? 'center' }}
          className={cn(
            'w-full h-full transition-transform duration-500',
            isPlaceholderAvatar
              ? 'object-contain p-[12%] group-hover:scale-105'
              : 'object-cover group-hover:scale-105',
            member.avatarStyle === 'bilevel' && 'avatar-bilevel'
          )}
          fallbackSrc={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setHasError(true)}
        />
      ) : (
        // 注意：不要用裸 AvatarFallback（缺少 Avatar 父级 Radix 会抛错）
        <div className="w-full h-full flex items-center justify-center text-2xl font-bold bg-gradient-to-br from-primary/20 to-secondary/20">
          {member.name.slice(0, 2)}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  )
}

function RoleBadge({ role, compact = false }: { role: string; compact?: boolean }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        'font-medium border transition-colors',
        compact
          ? 'text-[10px] px-1.5 py-0.5 truncate max-w-full bg-primary/15 text-primary border-primary/25 hover:bg-primary/25'
          : 'text-xs px-2.5 py-0.5 bg-primary/15 text-primary border-primary/25 hover:bg-primary/25'
      )}
    >
      {role}
    </Badge>
  )
}

export function MemberCard({
  member,
  variant = 'compact',
  aspectRatio = 'aspect-[3/4]',
  onClick,
  priority = false,
  className,
}: MemberCardProps) {
  const isFeatured = variant === 'featured'
  const hasPublicContact = Boolean(member.gitee || member.github || member.bonjour || member.linkedin || member.email)
  // 品牌规范 v1.0 四部门 Tool-Finder 色标：仅 3px 左侧色条，不做大面积背景
  const department = deriveDepartment(member)
  // 简介默认折叠：仅 DarrenPig 等显式标记 bioCollapsedByDefault 的成员在卡片内默认隐藏简介，个人主页展开显示
  const [bioExpanded, setBioExpanded] = useState(!member.bioCollapsedByDefault)
  const showBio = !member.bioCollapsedByDefault || bioExpanded

  // hover 动画由 index.css 中的 .team-card / .member-avatar-zoom 规则驱动，
  // 不再为每张卡挂 GSAP timeline + 监听器（页面上几十张卡时开销可观）

  return (
    <Card
      className={cn(CARD_BASE_STYLES, department && 'border-l-[3px]', onClick && 'cursor-pointer', className)}
      style={department ? { borderLeftColor: department.colorVar } : undefined}
      onClick={(e) => {
        const target = e.target as HTMLElement
        if (target.closest('a, button')) return
        onClick?.()
      }}
    >
      <div className="member-avatar-zoom">
        <MemberAvatar member={member} aspectRatio={aspectRatio} priority={priority} />
      </div>

      <CardHeader
        className={cn(
          'text-center relative z-10',
          isFeatured ? 'py-4 px-4' : 'py-3 px-2'
        )}
      >
        <CardTitle
          className={cn(
            'text-foreground dark:text-white drop-shadow-md truncate',
            isFeatured ? 'text-xl' : 'text-sm'
          )}
        >
          {member.github ? (
            <a
              href={member.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {member.name}
            </a>
          ) : (
            member.name
          )}
        </CardTitle>
        <div className={cn('font-medium flex justify-center', isFeatured ? 'text-base mt-1.5' : 'text-xs mt-1')}>
          <RoleBadge role={member.role} compact={!isFeatured} />
        </div>
      </CardHeader>

      {isFeatured && (
        <CardContent className="px-4 pb-4 pt-0">
          {showBio ? (
            <p className="text-sm text-muted-foreground dark:text-gray-200 text-center mb-4 leading-relaxed drop-shadow-sm">
              {member.bio}
            </p>
          ) : null}
          {member.bioCollapsedByDefault && (
            <div className="flex justify-center mb-4">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setBioExpanded((expanded) => !expanded)
                }}
                aria-expanded={bioExpanded}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                {bioExpanded ? (
                  <>
                    收起简介
                    <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    展开简介
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          )}

          {/* ROBOCON 赛季标注：有依据才填，无则不渲染 */}
          {member.roboconSeasons && member.roboconSeasons.length > 0 && (
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-muted-foreground dark:text-gray-300 mb-2 text-center drop-shadow-sm">
                ROBOCON 赛季
              </h4>
              <div className="flex flex-wrap gap-2 justify-center">
                {member.roboconSeasons.map((season) => (
                  <Badge
                    key={season}
                    variant="outline"
                    className="text-xs px-2.5 py-1 font-mono tabular-nums border-primary/40 bg-primary/10 text-primary font-medium shadow-sm"
                  >
                    ROBOCON {season}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 技术栈标签 */}
          {member.tags && member.tags.length > 0 && (
            <div className="mb-4">
              <h4 className="text-xs font-semibold text-muted-foreground dark:text-gray-300 mb-2 text-center drop-shadow-sm">
                技能标签
              </h4>
              <div className="flex flex-wrap gap-2 justify-center">
                {member.tags.slice(0, 6).map((tag, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="text-xs px-2.5 py-1 bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 hover:from-primary/30 hover:via-secondary/30 hover:to-primary/30 transition-all duration-300 border-primary/30 hover:border-primary/50 hover:scale-105 hover:shadow-lg backdrop-blur-sm bg-white/20 font-medium cursor-default shadow-sm hover:shadow-md"
                  >
                    {tag}
                  </Badge>
                ))}
                {member.tags.length > 6 && (
                  <Badge
                    variant="outline"
                    className="text-xs px-2 py-1 border-primary/20 text-muted-foreground"
                  >
                    +{member.tags.length - 6}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* 代表作 / 参与项目 */}
          {member.projects && member.projects.length > 0 && (
            <div className="mb-5">
              <h4 className="text-xs font-semibold text-muted-foreground dark:text-gray-300 mb-2 text-center">
                代表作
              </h4>
              <div className="flex flex-wrap gap-2 justify-center">
                {member.projects.slice(0, 2).map((project) => {
                  const fullProject = getProjectById(project.id)
                  return (
                    <a
                      key={project.id}
                      href={
                        project.url ||
                        fullProject?.projectUrl ||
                        fullProject?.githubUrl ||
                        `/projects#project-${project.id}`
                      }
                      target={
                        project.url?.startsWith('http') || fullProject?.githubUrl?.startsWith('http')
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        project.url?.startsWith('http') || fullProject?.githubUrl?.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="group/badge inline-flex flex-col items-center px-3 py-1.5 rounded-md bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 border border-primary/30 hover:border-primary/50 hover:from-primary/30 hover:via-secondary/30 hover:to-primary/30 transition-all duration-300 hover:scale-105 hover:shadow-lg backdrop-blur-sm"
                    >
                      <span className="text-xs font-medium text-foreground dark:text-white leading-tight flex items-center gap-1">
                        {project.name}
                        <ExternalLink className="h-2.5 w-2.5 opacity-60 group-hover/badge:opacity-100 transition-opacity" />
                      </span>
                      <span className="text-[10px] text-primary/80 dark:text-primary/90 leading-tight">
                        {project.role}
                      </span>
                    </a>
                  )
                })}
                {member.projects.length > 2 && (
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] text-muted-foreground bg-muted/50 border border-border/50">
                    +{member.projects.length - 2}
                  </span>
                )}
              </div>
            </div>
          )}

          {hasPublicContact && <MemberContactLinks member={member} />}
        </CardContent>
      )}

      {!isFeatured && hasPublicContact && (
        <CardContent className="px-2 pb-3 pt-0">
          <MemberContactLinks member={member} compact />
        </CardContent>
      )}
    </Card>
  )
}
