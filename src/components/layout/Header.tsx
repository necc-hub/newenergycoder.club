import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Zap, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LoginButton } from '@/components/auth/LoginModal'
import { UserMenu } from '@/components/auth/UserMenu'
import { useAuthStore } from '@/store/auth-store'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { useTranslation } from '@/contexts/LanguageContext'

// Navigation items will be translated dynamically

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { isAuthenticated } = useAuthStore()
  const { pathname } = useLocation()
  const t = useTranslation()
  
  // 定义导航菜单项数组
  // 每个菜单项包含标签(label)和对应的路由地址(href)
  const navItems = [
    // 首页导航项
    { label: t.nav.home, href: '/' },

    // 团队页面导航项
    { label: t.nav.team, href: '/team' },
    // 项目展示页面导航项
    { label: t.nav.projects, href: '/projects' },
    // 学习资源页面导航项
    { label: t.nav.resources, href: '/resources' },
    // 电控基础知识点与刷题
    { label: t.nav.learning, href: '/learning/electronics' },
    // 活动页面导航项
    { label: t.nav.events, href: '/events' },
    // 里程碑时间线导航项
    { label: t.nav.timeline, href: '/timeline' },
    // 工程落地导航项（赞助致谢 / 招新任务 / BOM 目录）
    { label: t.nav.engineering, href: '/engineering' },
    { label: t.nav.dataHub, href: '/data' },
    // 照片墙页面导航项
    { label: t.nav.gallery, href: '/gallery' },
    // 联系我们页面导航项
    { label: t.nav.contact, href: '/contact' },
  ]

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href === '/data') return pathname === '/data' || pathname.startsWith('/robopedia')
    return pathname === href || pathname.startsWith(`${href}/`)
  }
  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b bg-background/90 text-foreground backdrop-blur-sm',
        // 赞助案例页是固定暗色编辑版，让顶栏跟随页面保持同一暗色体系
        pathname.startsWith('/sponsors') ||
        pathname.startsWith('/alumni') ||
        pathname.startsWith('/timeline') ||
        pathname.startsWith('/engineering') ||
        pathname.startsWith('/data') ||
        pathname.startsWith('/robopedia')
          ? 'dark bg-background'
          : '',
      )}
    >
      <div className="container flex h-16 items-center gap-8">
        <Link to="/" className="flex items-center gap-2">
          <Zap className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold tracking-tight truncate">
            New Energy Coder Club
          </span>
        </Link>
        
        <nav className="ml-auto hidden items-center gap-4 xl:flex 2xl:gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-foreground',
                  isActive(item.href) ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="gap-2" asChild>
                <a href="https://docs.newenergycoder.club/start-here" target="_blank" rel="noopener noreferrer">
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">入门文档</span>
                </a>
              </Button>
              <LanguageSwitcher />
              {isAuthenticated ? (
                <UserMenu />
              ) : (
                <>
                  <LoginButton className="text-sm">{t.nav.login}</LoginButton>
                  <Button size="sm" asChild>
                    <Link to="/join">{t.nav.joinClub}</Link>
                  </Button>
                </>
              )}
            </div>
        </nav>

        <Button
          variant="ghost"
          size="icon"
          className="ml-auto xl:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? '关闭菜单' : '打开菜单'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="container py-4 flex flex-col gap-4 pb-6 border-t bg-background xl:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'rounded-sm py-2 text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                isActive(item.href) ? 'font-semibold text-primary' : 'text-muted-foreground'
              )}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div className="flex items-center gap-2 mt-2">
            <Button variant="ghost" size="sm" className="gap-2" asChild>
              <a href="https://docs.newenergycoder.club/start-here" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)}>
                <BookOpen className="h-4 w-4" />
                <span>入门文档</span>
              </a>
            </Button>
            <LanguageSwitcher />
          </div>
          {isAuthenticated ? (
            <div className="flex items-center gap-2 mt-2">
              <Button 
                size="sm" 
                variant="destructive" 
                className="w-full"
                onClick={() => {
                  useAuthStore.getState().logout();
                  setMobileMenuOpen(false);
                }}
              >
                {t.nav.logout}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 mt-2">
              <Button 
                size="sm" 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  document.querySelector('[role="dialog"]')?.classList.remove('hidden');
                  setMobileMenuOpen(false);
                }}
              >
                Log in
              </Button>
              <Button size="sm" className="w-full" asChild>
                <Link to="/join" onClick={() => setMobileMenuOpen(false)}>Join Club</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  )
}