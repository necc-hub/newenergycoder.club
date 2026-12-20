import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Lazy load pages for code splitting
const HomePage = React.lazy(() => import("@/pages/HomePage"));
const NotFoundPage = React.lazy(() => import("@/pages/NotFoundPage"));
const JoinPage = React.lazy(() => import("@/pages/JoinPage").then(module => ({ default: module.JoinPage })));
const FeishuJoinFormPage = React.lazy(() => import("@/pages/FeishuJoinFormPage").then(module => ({ default: module.FeishuJoinFormPage })));
const DashboardPage = React.lazy(() => import("@/pages/DashboardPage"));
const ProjectsPage = React.lazy(() => import("@/pages/ProjectsPage").then(module => ({ default: module.ProjectsPage })));
const EventsPage = React.lazy(() => import("@/pages/EventsPage").then(module => ({ default: module.EventsPage })));
const ResourcesPage = React.lazy(() => import("@/pages/ResourcesPage").then(module => ({ default: module.ResourcesPage })));
const ContactPage = React.lazy(() => import("@/pages/ContactPage").then(module => ({ default: module.ContactPage })));
const LearningDetailPage = React.lazy(() => import("@/pages/LearningDetailPage"));
const ElectronicsBasicsPage = React.lazy(() => import("@/pages/ElectronicsBasicsPage"));
const ElectronicsQuizPage = React.lazy(() => import("@/pages/ElectronicsQuizPage"));
const UpdateLearningPage = React.lazy(() => import("@/pages/UpdateLearningPage"));
const TeamPage = React.lazy(() => import("@/pages/TeamPage").then(module => ({ default: module.TeamPage })));
const RecruitRosterPage = React.lazy(() => import("@/pages/RecruitRosterPage"));
const MemberProfilePage = React.lazy(() => import("@/pages/MemberProfilePage").then(module => ({ default: module.MemberProfilePage })));
const GalleryPage = React.lazy(() => import("@/pages/GalleryPage").then(module => ({ default: module.GalleryPage })));
const InnovationShowcasePage = React.lazy(() => import("@/pages/InnovationShowcasePage").then(module => ({ default: module.InnovationShowcasePage })));
const SponsorsPage = React.lazy(() => import("@/pages/SponsorsPage").then(module => ({ default: module.SponsorsPage })));
const AlumniPage = React.lazy(() => import("@/pages/AlumniPage").then(module => ({ default: module.AlumniPage })));
const TimelinePage = React.lazy(() => import("@/pages/TimelinePage").then(module => ({ default: module.TimelinePage })));
const EngineeringPage = React.lazy(() => import("@/pages/EngineeringPage").then(module => ({ default: module.EngineeringPage })));
const AdminDashboard = React.lazy(() => import("@/pages/AdminDashboard"));
const MarkdownViewer = React.lazy(() => import("@/pages/MarkdownViewer").then(module => ({ default: module.MarkdownViewer })));
const DocumentPage = React.lazy(() => import("@/components/DocumentPage").then(module => ({ default: module.DocumentPage })));
const TechnicalDocsLayout = React.lazy(() => import("@/components/TechnicalDocsLayout").then(module => ({ default: module.TechnicalDocsLayout })));
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelmetProvider } from "react-helmet-async";
import { PageLayout } from "@/components/layout/PageLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import ErrorBoundary from "@/components/ErrorBoundary";
import PerformanceMonitor from "@/components/PerformanceMonitor";
import RoutePreloader from "@/components/RoutePreloader";
import ChristmasAmbience from "@/components/seasonal/ChristmasAmbience";
import { initFontOptimization } from "@/utils/fontOptimization";
import './styles/LinkDetection.css'



function App() {
  // 初始化字体优化
  React.useEffect(() => {
    initFontOptimization();
  }, []);

  return (
    <ErrorBoundary>
      <PerformanceMonitor />
      <HelmetProvider>
      <LanguageProvider>
        {typeof window !== 'undefined' ? (
          <TooltipProvider>
          <BrowserRouter>
            <RoutePreloader />
            {/* AI 助手悬浮入口已按品牌规范 v1.0 下线（角落悬浮按钮不符合入口规范）。
                恢复方式：重新挂载 @/components/AssistantWidget，或改用可自绘样式的 Dify provider。 */}
            <ChristmasAmbience />
          <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div></div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            
            {/* Primary site routes */}
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/team/member/:memberId" element={<MemberProfilePage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/sponsors" element={<PageLayout><SponsorsPage /></PageLayout>} />
            <Route path="/alumni" element={<PageLayout><AlumniPage /></PageLayout>} />
            <Route path="/timeline" element={<PageLayout><TimelinePage /></PageLayout>} />
            <Route path="/engineering" element={<PageLayout><EngineeringPage /></PageLayout>} />
            <Route path="/team/roster" element={<PageLayout><RecruitRosterPage /></PageLayout>} />
            <Route path="/gallery" element={<PageLayout><GalleryPage /></PageLayout>} />
            <Route path="/innovation" element={<PageLayout><InnovationShowcasePage /></PageLayout>} />
            <Route path="/learning" element={<Navigate to="/learning/embedded" replace />} />
            <Route path="/learning/electronics" element={<PageLayout><ElectronicsBasicsPage /></PageLayout>} />
            <Route path="/learning/electronics/quiz" element={<PageLayout><ElectronicsQuizPage /></PageLayout>} />
            <Route path="/updates/electronics-learning" element={<PageLayout><UpdateLearningPage /></PageLayout>} />
            <Route path="/learning/:slug" element={<PageLayout><LearningDetailPage /></PageLayout>} />
            
            {/* Document Routes */}
            <Route path="/docs/technical" element={<PageLayout><TechnicalDocsLayout /></PageLayout>} />
            <Route path="/docs/technical/:slug" element={<PageLayout><DocumentPage /></PageLayout>} />
            <Route path="/docs/:category/:subcategory/:slug" element={<PageLayout><DocumentPage /></PageLayout>} />
            <Route path="/docs/:category" element={<PageLayout><DocumentPage /></PageLayout>} />
            <Route path="/docs/:category/:slug" element={<PageLayout><DocumentPage /></PageLayout>} />
            
            {/* Markdown Editor Routes */}
            <Route path="/markdown" element={<PageLayout><MarkdownViewer /></PageLayout>} />
            <Route path="/markdown/editor" element={<PageLayout><MarkdownViewer /></PageLayout>} />
            <Route path="/markdown/viewer" element={<PageLayout><MarkdownViewer /></PageLayout>} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="/join/form" element={<FeishuJoinFormPage />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <PageLayout><DashboardPage /></PageLayout>
              </ProtectedRoute>
            } />
            
            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute>
                <PageLayout><AdminDashboard /></PageLayout>
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<PageLayout><NotFoundPage /></PageLayout>} />
          </Routes>
          </Suspense>
          </BrowserRouter>
          <Toaster />
          {typeof window !== 'undefined' && window.location.hostname === 'www.newenergycoder.club' && <Analytics />}
          {typeof window !== 'undefined' && window.location.hostname === 'www.newenergycoder.club' && <SpeedInsights />}
          </TooltipProvider>
        ) : (
          <BrowserRouter>
            <RoutePreloader />
            <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div></div>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="*" element={<PageLayout><NotFoundPage /></PageLayout>} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        )}
      </LanguageProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
