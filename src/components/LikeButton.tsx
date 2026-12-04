import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { fetchLikeState, toggleLike, type LikeableType, type LikeState } from '../api/likes'
import { useAuth } from '../contexts/AuthContext'
import { trackEvent } from '../lib/analytics'

interface LikeButtonProps {
  likeableType: LikeableType
  likeableId: number
}

export function LikeButton({ likeableType, likeableId }: LikeButtonProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // The user is part of the key: signing in or out refetches `liked`.
  const queryKey = ['likes', likeableType, likeableId, user?.id ?? null]

  const { data } = useQuery({
    queryKey,
    queryFn: () => fetchLikeState(likeableType, likeableId),
  })

  const mutation = useMutation({
    mutationFn: () => toggleLike(likeableType, likeableId),
    // Flip the heart at once, then settle on what the server says.
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<LikeState>(queryKey)
      if (previous) {
        queryClient.setQueryData<LikeState>(queryKey, {
          liked: !previous.liked,
          count: Math.max(0, previous.count + (previous.liked ? -1 : 1)),
        })
      }
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous)
    },
    onSuccess: (state) => {
      queryClient.setQueryData(queryKey, state)
      if (state.liked) trackEvent('like', { content_type: likeableType, item_id: String(likeableId) })
    },
  })

  const liked = data?.liked ?? false
  const count = data?.count

  return (
    <button
      type="button"
      onClick={() => (user ? mutation.mutate() : navigate('/sign-in'))}
      disabled={mutation.isPending}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike' : 'Like'}
      title={user ? undefined : 'Sign in to like'}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors disabled:opacity-70 ${
        liked
          ? 'border-brand-500 bg-brand-500/10 text-brand-600'
          : 'border-line bg-surface text-ink-soft hover:border-brand-500 hover:text-brand-600'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill={liked ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
        />
      </svg>
      {count === undefined ? 'Like' : count}
    </button>
  )
}
