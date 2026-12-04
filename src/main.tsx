import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App.tsx'
import { AuthProvider } from './contexts/AuthContext.tsx'
import { CartProvider } from './contexts/CartContext.tsx'
import { initAnalytics } from './lib/analytics'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A word/quote genuinely not existing won't start existing on retry,
      // and the default 3-retry exponential backoff made a bad slug spin
      // for several seconds before showing an error.
      retry: (failureCount, error) =>
        !(error instanceof Error && error.message.includes('not found')) && failureCount < 3,
    },
  },
})

initAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
