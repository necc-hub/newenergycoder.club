import { trainingCategories } from '@/data/resources'
import {
  DifficultyLevel,
  ResourceType,
} from '@/types/learning'
import type {
  SiteResource,
  SiteResourceCategory,
  SiteResourceDifficulty,
} from '@/types/site-resource'

type ResourcePageCategory = Exclude<SiteResourceCategory, 'all'>

const toSiteDifficulty = (
  difficulty: DifficultyLevel,
): SiteResourceDifficulty => {
  switch (difficulty) {
    case DifficultyLevel.EASY:
      return 'beginner'
    case DifficultyLevel.MEDIUM:
      return 'intermediate'
    case DifficultyLevel.HARD:
      return 'advanced'
  }
}

const toSiteCategory = (type: ResourceType): ResourcePageCategory => {
  switch (type) {
    case ResourceType.DOCUMENTATION:
    case ResourceType.COMMUNITY:
      return 'documentation'
    case ResourceType.VIDEO:
    case ResourceType.PRACTICE:
      return 'tutorials'
    case ResourceType.TOOL:
      return 'tools'
    case ResourceType.BOOK:
      return 'books'
    case ResourceType.COURSE:
      return 'courses'
  }
}

export const siteResources: SiteResource[] = trainingCategories.flatMap(
  (category) =>
    category.resources.map((resource) => ({
      id: resource.id,
      title: resource.title,
      description: resource.description,
      // 资源卡片已不渲染图片，留空避免请求外部占位图服务
      image: '',
      category: toSiteCategory(resource.type),
      difficulty: toSiteDifficulty(resource.difficulty),
      type: resource.isFree ? 'free' : 'paid',
      author: category.name,
      rating: category.recommendationLevel,
      url: resource.url,
      tags: resource.tags,
    })),
)
