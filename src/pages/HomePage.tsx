import { PageLayout } from '@/components/layout/PageLayout'
import SEO from '@/components/SEO'
import { HeroSection } from '@/components/home/HeroSection'
import { AboutSection } from '@/components/home/AboutSection'
import { ManifestoSection } from '@/components/home/ManifestoSection'
// 原成员墙暂时隐藏（成员展示已由宣言区三行滚动墙承担）
// import { TeamSection } from '@/components/home/TeamSection'
import { TeamAnalysisSection } from '@/components/home/TeamAnalysisSection'
import { ProjectsSection } from '@/components/home/ProjectsSection'
import { CTASection } from '@/components/home/CTASection'
import { type AspectRatio } from '@/components/ui/floating-controls'
import { useEffect, useState } from 'react'

function HomePage() {
  // 显示比例状态管理 - 控制页面中卡片图片的宽高比显示
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('aspect-[3/4]')
  
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  
  return (
    <PageLayout 
      showAspectRatio={true}
      aspectRatio={selectedRatio}
      onAspectRatioChange={setSelectedRatio}
    >
      {/* JSON-LD 不在此处重复输出：index.html 的静态 @graph 是唯一权威来源，
          避免同 @id 的 Organization/WebSite 双份不一致 */}
      <SEO
        fullTitle="新能源编程俱乐部 | New Energy Coder Club - 连接新能源领域开发者"
        path="/"
      />
      <HeroSection />
      <AboutSection />
      <ManifestoSection />
      {/* 原成员墙暂时注释隐藏
      <TeamSection selectedRatio={selectedRatio} />
      */}
      <TeamAnalysisSection />
      <ProjectsSection />
      <CTASection />
    </PageLayout>
  )
}

export default HomePage