import { useEffect } from 'react';

const preloadRoute = async (path: string) => {
  try {
    // 根据路径动态导入对应组件
    switch (path) {
      case '/projects':
        await import('@/pages/ProjectsPage');
        break;
      case '/contact':
        await import('@/pages/ContactPage');
        break;
      case '/team':
        await import('@/pages/TeamPage');
        break;
      case '/join':
        await import('@/pages/JoinPage');
        break;
      case '/events':
        await import('@/pages/EventsPage');
        break;
      case '/resources':
        await import('@/pages/ResourcesPage');
        break;
      case '/alumni':
        await import('@/pages/AlumniPage');
        break;
      case '/timeline':
        await import('@/pages/TimelinePage');
        break;
      case '/engineering':
        await import('@/pages/EngineeringPage');
        break;
      case '/dashboard':
        await import('@/pages/DashboardPage');
        break;
      case '/sponsors':
        await import('@/pages/SponsorsPage');
        break;
      default:
        console.log(`No preload configuration for route: ${path}`);
    }
  } catch (error) {
    console.warn(`Failed to preload route ${path}:`, error);
  }
};

export function RoutePreloader() {
  useEffect(() => {
    const connection = (navigator as Navigator & {
      connection?: { effectiveType?: string; saveData?: boolean };
    }).connection;
    if (connection?.saveData || connection?.effectiveType?.endsWith('2g')) return;

    const onIntent = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.origin !== location.origin || link.pathname === location.pathname) return;
      void preloadRoute(link.pathname);
    };
    document.addEventListener('mouseover', onIntent);
    document.addEventListener('focusin', onIntent);
    return () => {
      document.removeEventListener('mouseover', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, []);
  return null;
}

export default RoutePreloader;
