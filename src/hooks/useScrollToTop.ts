import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Opens each new page at the top. Back/forward (POP) is left alone so the
// browser can put the reader back where they were.
export function useScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navigationType])
}
