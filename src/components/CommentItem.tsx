import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { COMMENT_MAX_LENGTH, COMMENT_MIN_LENGTH, deleteComment, updateComment } from '../api/comments'
import { useAuth } from '../contexts/AuthContext'
import type { Comment } from '../types/api'
import { CommentForm } from './CommentForm'
import { Comments } from './Comments'

function displayName(user: Comment['user']) {
  if (user.first_name) return `${user.first_name} ${user.last_name ?? ''}`.trim()
  return 'A Sheng Mtaa member'
}

const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
]

function timeAgo(iso: string) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relativeTime.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

const actionClass = 'font-semibold text-tan hover:text-ink'

interface CommentItemProps {
  comment: Comment
  // Set for a reply: "Reply" opens the parent comment's reply form.
  onReply?: () => void
}

export function CommentItem({ comment, onReply }: CommentItemProps) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const { id, text, created_at, updated_at, user_id } = comment.comment
  const isReply = Boolean(onReply)
  const isOwn = user?.id === user_id

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(text)
  const [replying, setReplying] = useState(false)
  const [showReplies, setShowReplies] = useState(false)

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['comments'] })

  const save = useMutation({
    mutationFn: () => updateComment(id, draft.trim()),
    onSuccess: () => {
      setEditing(false)
      void refresh()
    },
  })

  const remove = useMutation({
    mutationFn: () => deleteComment(id),
    onSuccess: () => void refresh(),
  })

  const name = displayName(comment.user)
  const edited = new Date(updated_at).getTime() - new Date(created_at).getTime() > 1000
  const replyCount = comment.reply_count ?? 0

  return (
    <div className={isReply ? 'py-1.5' : 'py-3'}>
      <p className="text-sm text-ink-soft">
        {comment.user.slug ? (
          <Link to={`/users/${comment.user.slug}`} className="font-semibold text-ink hover:text-brand-600">
            {name}
          </Link>
        ) : (
          <span className="font-semibold text-ink">{name}</span>
        )}{' '}
        <time dateTime={created_at} title={new Date(created_at).toLocaleString()} className="text-xs text-tan">
          {timeAgo(created_at)}
          {edited && ' · edited'}
        </time>
      </p>

      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (draft.trim().length >= COMMENT_MIN_LENGTH) save.mutate()
          }}
          className="mt-1 space-y-2"
        >
          <label htmlFor={`edit-comment-${id}`} className="sr-only">
            Edit your comment
          </label>
          <textarea
            id={`edit-comment-${id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
            maxLength={COMMENT_MAX_LENGTH}
            rows={2}
            autoFocus
            className="w-full rounded-xl border border-line bg-surface px-4 py-2 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          />
          <div className="flex items-center gap-3 text-sm">
            <button
              type="submit"
              disabled={save.isPending || draft.trim().length < COMMENT_MIN_LENGTH}
              className="rounded-full bg-brand-cta px-4 py-1.5 font-bold text-white hover:bg-brand-cta-hover disabled:opacity-50"
            >
              {save.isPending ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={() => setEditing(false)} className={actionClass}>
              Cancel
            </button>
            {save.isError && <span className="text-tan">Couldn't save that. Try again.</span>}
          </div>
        </form>
      ) : (
        <p className="mt-0.5 whitespace-pre-line text-sm text-ink-soft">{text}</p>
      )}

      {!editing && (
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          {user && (
            <button type="button" onClick={() => (onReply ? onReply() : setReplying(true))} className={actionClass}>
              Reply
            </button>
          )}
          {isOwn && (
            <>
              <button
                type="button"
                onClick={() => {
                  setDraft(text)
                  setEditing(true)
                }}
                className={actionClass}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => {
                  const extra = replyCount > 0 ? ' Its replies will go too.' : ''
                  if (window.confirm(`Delete this comment?${extra}`)) remove.mutate()
                }}
                className={actionClass}
              >
                {remove.isPending ? 'Deleting…' : 'Delete'}
              </button>
              {remove.isError && <span className="text-tan">Couldn't delete it.</span>}
            </>
          )}
          {!isReply && replyCount > 0 && (
            <button
              type="button"
              onClick={() => setShowReplies((value) => !value)}
              aria-expanded={showReplies}
              className="font-semibold text-brand-600 hover:underline"
            >
              {showReplies ? 'Hide replies' : `View ${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}`}
            </button>
          )}
        </div>
      )}

      {!isReply && (showReplies || replying) && (
        <div className="mt-2 space-y-2">
          {showReplies && replyCount > 0 && (
            <Comments commentableId={id} commentableType="Comment" onReply={() => setReplying(true)} />
          )}
          {replying && (
            <CommentForm
              commentableId={id}
              commentableType="Comment"
              onDone={() => {
                setReplying(false)
                setShowReplies(true)
              }}
              onCancel={() => setReplying(false)}
            />
          )}
        </div>
      )}
    </div>
  )
}
