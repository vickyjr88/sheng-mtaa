import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchRieng } from '../api/riengs'
import { CommentForm } from '../components/CommentForm'
import { Comments } from '../components/Comments'
import { ErrorMessage } from '../components/ErrorMessage'
import { LikeButton } from '../components/LikeButton'
import { ShareButton } from '../components/ShareButton'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { riengDescription, riengTitle } from '../seo/describe'

export function RiengDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: rieng, error, isPending } = useQuery({
    queryKey: ['rieng', id],
    queryFn: () => fetchRieng(id!),
    enabled: Boolean(id),
  })

  usePageTitle(rieng ? riengTitle(rieng) : null, {
    description: rieng ? riengDescription(rieng) : null,
    type: 'article',
  })

  if (isPending) return <Spinner />
  if (error || !rieng) return <ErrorMessage />

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-semibold text-tan hover:text-ink">
        &larr; Back
      </button>
      <p className="text-lg text-ink-soft">{rieng.text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <LikeButton likeableType="Rieng" likeableId={rieng.id} />
        <ShareButton
          path={`/riengs/${rieng.id}`}
          title="Rieng · Sheng Mtaa"
          text={rieng.text}
          contentType="Rieng"
          itemId={rieng.id}
        />
      </div>
      {rieng.reference && <p className="mt-2 text-sm text-tan">Reference: {rieng.reference}</p>}

      <section className="mt-6 border-t border-line pt-4">
        <h2 className="mb-2 text-base font-bold text-ink">Comments</h2>
        <Comments commentableId={rieng.id} commentableType="Rieng" />
        <div className="mt-4">
          <CommentForm commentableId={rieng.id} commentableType="Rieng" />
        </div>
      </section>
    </div>
  )
}
