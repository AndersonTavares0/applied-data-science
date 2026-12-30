import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './lib/theme'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { CollectionPage } from './pages/CollectionPage'
import { ArchivePage } from './pages/ArchivePage'
import { MethodPage } from './pages/MethodPage'

// ProjectPage pulls in Recharts; lazy keeps it out of the home chunk.
const ProjectPage = lazy(() => import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage })))
const projectPage = (
  <Suspense fallback={null}>
    <ProjectPage />
  </Suspense>
)

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="pt" element={<HomePage />} />
            <Route path="projects/:slug" element={projectPage} />
            <Route path="pt/projects/:slug" element={projectPage} />
            <Route path="collections/olist" element={<CollectionPage slug="olist" />} />
            <Route path="pt/collections/olist" element={<CollectionPage slug="olist" />} />
            <Route path="collections/tested-claims" element={<Navigate to="/archive" replace />} />
            <Route path="pt/collections/tested-claims" element={<Navigate to="/pt/archive" replace />} />
            <Route path="collections/reliability" element={<CollectionPage slug="reliability" />} />
            <Route path="pt/collections/reliability" element={<CollectionPage slug="reliability" />} />
            <Route path="archive" element={<ArchivePage />} />
            <Route path="pt/archive" element={<ArchivePage />} />
            <Route path="method" element={<MethodPage />} />
            <Route path="pt/method" element={<MethodPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="pt/about" element={<AboutPage />} />
            <Route path="projects" element={<Navigate to="/#projects" replace />} />
            <Route path="pt/projects" element={<Navigate to="/pt/#projects" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}
