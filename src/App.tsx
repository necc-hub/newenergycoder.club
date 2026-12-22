import SEO from "@/components/SEO";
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
const VendorDocsPage = React.lazy(() => import("@/pages/VendorDocsPage").then(module => ({ default: module.VendorDocsPage })));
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
const RobopediaLabPage = React.lazy(() => import("@/pages/RobopediaLabPage"));
const RobopediaQuotesPage = React.lazy(() => import("@/pages/RobopediaQuotesPage"));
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
import { isChristmasSeason } from "@/components/seasonal/season";
const ChristmasAmbience = React.lazy(() => import("@/components/seasonal/ChristmasAmbience"));
import './styles/LinkDetection.css'



function App() {
  return (
    <ErrorBoundary>
      {import.meta.env.DEV && <PerformanceMonitor />}
      <HelmetProvider>
      <LanguageProvider>
        {typeof window !== 'undefined' ? (
          <TooltipProvider>
          <BrowserRouter>
            <RoutePreloader />
            {/* AI 助手悬浮入口已按品牌规范 v1.0 下线（角落悬浮按钮不符合入口规范）。
                恢复方式：重新挂载 @/components/AssistantWidget，或改用可自绘样式的 Dify provider。 */}
            {isChristmasSeason() && <Suspense fallback={null}><ChristmasAmbience /></Suspense>}
          <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div></div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            
            {/* Primary site routes */}
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/vendors" element={<VendorDocsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/team/member/:memberId" element={<MemberProfilePage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/sponsors" element={<>
              <SEO title="赞助案例" description="了解 NEC 社区的赞助伙伴、合作案例与支持方式。" />
              <PageLayout><SponsorsPage /></PageLayout>
            </>} />
            <Route path="/alumni" element={<PageLayout><AlumniPage /></PageLayout>} />
            <Route path="/timeline" element={<PageLayout><TimelinePage /></PageLayout>} />
            <Route path="/engineering" element={<PageLayout><EngineeringPage /></PageLayout>} />
            <Route path="/team/roster" element={<PageLayout><RecruitRosterPage /></PageLayout>} />
            <Route path="/gallery" element={<PageLayout><GalleryPage /></PageLayout>} />
            <Route path="/innovation" element={<PageLayout><InnovationShowcasePage /></PageLayout>} />
            <Route path="/learning" element={<Navigate to="/learning/embedded" replace />} />
            <Route path="/learning/electronics" element={<>
              <SEO title="电控学习路径" description="NEC 电控学习路径：从电路基础、单片机最小系统到电机驱动、电源设计与机器人电控实战的完整成长路线。" />
              <PageLayout><ElectronicsBasicsPage /></PageLayout>
            </>} />
            <Route path="/learning/electronics/quiz" element={<>
              <SEO title="电控学习测验" description="NEC 电控学习路径配套测验，帮助成员巩固电路基础、单片机与电机驱动知识。" />
              <PageLayout><ElectronicsQuizPage /></PageLayout>
            </>} />
            <Route path="/updates/electronics-learning" element={<>
              <SEO title="电控学习路径更新" description="NEC 电控学习路径的发布记录与更新说明。" />
              <PageLayout><UpdateLearningPage /></PageLayout>
            </>} />
            <Route path="/learning/:slug" element={<PageLayout><LearningDetailPage /></PageLayout>} />
            
            {/* Document Routes */}
            <Route path="/docs/technical" element={<>
              <SEO title="技术文档" description="查阅 NEC 机器人开发与工程实践技术文档。" />
              <PageLayout><TechnicalDocsLayout /></PageLayout>
            </>} />
            <Route path="/docs/technical/:slug" element={<PageLayout><DocumentPage /></PageLayout>} />
            <Route path="/docs/:category/:subcategory/:slug" element={<PageLayout><DocumentPage /></PageLayout>} />
            <Route path="/docs/:category" element={<PageLayout><DocumentPage /></PageLayout>} />
            <Route path="/docs/:category/:slug" element={<PageLayout><DocumentPage /></PageLayout>} />
            
            {/* Markdown Editor Routes */}
            <Route path="/markdown" element={<PageLayout><MarkdownViewer /></PageLayout>} />
            <Route path="/markdown/editor" element={<PageLayout><MarkdownViewer /></PageLayout>} />
            <Route path="/markdown/viewer" element={<PageLayout><MarkdownViewer /></PageLayout>} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="/join/form" element={<>
              <SEO title="加入申请表" description="通过飞书表单提交加入新能源编程俱乐部的申请。" />
              <FeishuJoinFormPage />
            </>} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <PageLayout><DashboardPage /></PageLayout>
              </ProtectedRoute>
            } />
            
            <Route path="/robopedia" element={<RobopediaLabPage />} />
            <Route path="/robopedia-quotes" element={<RobopediaQuotesPage />} />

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
