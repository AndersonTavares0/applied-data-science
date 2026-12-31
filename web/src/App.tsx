import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './home/HomePage'
import { ThemeProvider } from './lib/theme'
import { NotFoundPage } from './pages/NotFoundPage'

// Route-level chunks: keep the home shell small and load stories, about, and reports on demand.
const StoryPage = lazy(() => import('./story/StoryPage').then((module) => ({ default: module.StoryPage })))
const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })))
const ReportPage = lazy(() => import('./pages/ReportPage').then((module) => ({ default: module.ReportPage })))

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

const routeFallback = <div aria-busy="true" className="min-h-screen" />

const story = (
  <Suspense fallback={routeFallback}>
    <StoryPage />
  </Suspense>
)

const about = (
  <Suspense fallback={routeFallback}>
    <AboutPage />
  </Suspense>
)

const report = (
  <Suspense fallback={routeFallback}>
    <ReportPage />
  </Suspense>
)

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="pt" element={<HomePage />} />
            <Route path="projects/:slug" element={story} />
            <Route path="pt/projects/:slug" element={story} />
            <Route path="projects/:slug/report" element={report} />
            <Route path="pt/projects/:slug/report" element={report} />
            <Route path="about" element={about} />
            <Route path="pt/about" element={about} />
            {/* Addresses of the previous site. On a direct visit, static redirect shells answer for them. */}
            <Route path="projects" element={<Navigate to="/" replace />} />
            <Route path="pt/projects" element={<Navigate to="/pt" replace />} />
            <Route path="archive" element={<Navigate to="/" replace />} />
            <Route path="pt/archive" element={<Navigate to="/pt" replace />} />
            <Route path="method" element={<Navigate to="/about" replace />} />
            <Route path="pt/method" element={<Navigate to="/pt/about" replace />} />
            <Route path="collections/:slug" element={<Navigate to="/" replace />} />
            <Route path="pt/collections/:slug" element={<Navigate to="/pt" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
