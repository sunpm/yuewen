import '@/fonts.css'
import '@/styles.css'
import '@/study.css'
import '@/reading.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from '@/app'
import { ErrorBoundary } from '@/components/error-boundary'
import { startAnalytics } from '@/lib/analytics'
import { queries } from '@/lib/business'

startAnalytics()

const root = document.getElementById('app')
if (!root) throw new Error('Missing app root')
createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queries}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
)
