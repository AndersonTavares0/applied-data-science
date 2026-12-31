import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './home/HomePage'
import { ThemeProvider } from './lib/theme'
import { AboutPage } from './pages/AboutPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { StoryPage } from './story/StoryPage'

// The reports carry the long copy and Recharts; nobody else should download them.
const ReportPage = lazy(() => import('./pages/ReportPage').then((module) => ({ default: module.ReportPage })))

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

const report = (
  <Suspense fallback={<div aria-busy="true" className="min-h-screen" />}>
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
            <Route path="projects/:slug" element={<StoryPage />} />
            <Route path="pt/projects/:slug" element={<StoryPage />} />
            <Route path="projects/:slug/report" element={report} />
            <Route path="pt/projects/:slug/report" element={report} />
            <Route path="about" element={<AboutPage />} />
            <Route path="pt/about" element={<AboutPage />} />
            {/* Addresses of the previous site. On a direct visit, static pages answer for them; /projects goes through 404.html. */}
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
