import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the project site from /applied-data-science/. BrowserRouter uses
// the same base, and 404.html is a copy of index.html so deep links work there.
export default defineConfig({
  base: '/applied-data-science/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        // No 'charts' chunk: a manual chunk for recharts/d3 was statically imported by the
        // home shell, which defeated the lazy-loaded ProjectPage. Recharts now loads with
        // ProjectPage only.
        manualChunks(id) {
          if (id.includes('node_modules/lucide-react')) return 'icons'
          if (id.includes('node_modules/react')) return 'react'
        },
      },
    },
  },
})
