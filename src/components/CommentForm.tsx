import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { COMMENT_MAX_LENGTH, COMMENT_MIN_LENGTH, createComment } from '../api/comments'
import { useAuth } from '../contexts/AuthContext'
import { trackEvent } from '../lib/analytics'
import type { CommentableType } from '../types/api'

interface CommentFormProps {
  commentableId: number
  commentableType: CommentableType
  // Reply mode: smaller, focused, with a Cancel button.
  onDone?: () => void
  onCancel?: () => void
}

export function CommentForm({ commentableId, commentableType, onDone, onCancel }: CommentFormProps) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const id = useId()
  const isReply = commentableType === 'Comment'
  const valid = text.trim().length >= COMMENT_MIN_LENGTH

  const mutation = useMutation({
    mutationFn: () => createComment(text.trim(), commentableId, commentableType),
    onSuccess: () => {
      setText('')
      trackEvent('comment', { content_type: commentableType, reply: isReply })
      // Covers this list and, for a reply, the parent's reply count.
      queryClient.invalidateQueries({ queryKey: ['comments'] })
      onDone?.()
    },
  })

  if (!user) {
    return (
      <p className="rounded-xl border border-line bg-cream-deep px-4 py-3 text-sm text-tan">
        <Link to="/sign-in" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign in
        </Link>{' '}
        to leave a comment.
      </p>
    )
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) mutation.mutate()
      }}
      className={isReply ? 'space-y-2' : 'space-y-3'}
    >
      <label htmlFor={id} className={isReply ? 'sr-only' : 'block text-sm font-semibold text-ink'}>
        {isReply ? 'Your reply' : 'Leave a comment'}
      </label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && onCancel) onCancel()
        }}
        placeholder={isReply ? 'Write a reply…' : 'Say something…'}
        rows={isReply ? 2 : 3}
        maxLength={COMMENT_MAX_LENGTH}
        autoFocus={isReply}
        className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink placeholder:text-tan focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={mutation.isPending || !valid}
          className="rounded-full bg-brand-cta px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {mutation.isPending ? 'Posting…' : isReply ? 'Reply' : 'Post comment'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm font-semibold text-tan hover:text-ink">
            Cancel
          </button>
        )}
        {mutation.isError && <span className="text-sm text-tan">Couldn't post that. Try again.</span>}
      </div>
    </form>
  )
}
