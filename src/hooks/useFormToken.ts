import { useQuery } from '@tanstack/react-query'
import { fetchFormToken } from '../api/info'

/**
 * Fetches the server's form token when a contact or waitlist form is shown.
 * The server refuses submissions without one and quietly drops those sent
 * within a couple of seconds of it being issued (bots, not people). Tokens
 * last a day; refetch after a few hours so a tab left open still works.
 */
export function useFormToken() {
  const { data } = useQuery({
    queryKey: ['form-token'],
    queryFn: fetchFormToken,
    staleTime: 4 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
  })
  return data
}
