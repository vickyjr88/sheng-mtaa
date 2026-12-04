import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchMchongoano } from '../api/mchongoanos'
import { CommentForm } from '../components/CommentForm'
import { Comments } from '../components/Comments'
import { ErrorMessage } from '../components/ErrorMessage'
import { LikeButton } from '../components/LikeButton'
import { ShareButton } from '../components/ShareButton'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'
import { mchongoanoDescription, mchongoanoTitle } from '../seo/describe'

export function MchongoanoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: mchongoano, error, isPending } = useQuery({
    queryKey: ['mchongoano', id],
    queryFn: () => fetchMchongoano(id!),
    enabled: Boolean(id),
  })

  usePageTitle(mchongoano ? mchongoanoTitle(mchongoano) : null, {
    description: mchongoano ? mchongoanoDescription(mchongoano) : null,
    type: 'article',
  })

  if (isPending) return <Spinner />
  if (error || !mchongoano) return <ErrorMessage />

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm font-semibold text-tan hover:text-ink">
        &larr; Back
      </button>
      <p className="text-lg text-ink-soft">{mchongoano.text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <LikeButton likeableType="Mchongoano" likeableId={mchongoano.id} />
        <ShareButton
          path={`/mchongoanos/${mchongoano.id}`}
          title="Mchongoano · Sheng Mtaa"
          text={mchongoano.text}
          contentType="Mchongoano"
          itemId={mchongoano.id}
        />
      </div>

      <section className="mt-6 border-t border-line pt-4">
        <h2 className="mb-2 text-base font-bold text-ink">Comments</h2>
        <Comments commentableId={mchongoano.id} commentableType="Mchongoano" />
        <div className="mt-4">
          <CommentForm commentableId={mchongoano.id} commentableType="Mchongoano" />
        </div>
      </section>
    </div>
  )
}
