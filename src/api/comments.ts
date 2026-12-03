import { apiClient } from './client'
import type { Comment, CommentListResponse, CommentableType } from '../types/api'

const PAGE_SIZE = 20

// Comment length limits enforced by the backend.
export const COMMENT_MIN_LENGTH = 2
export const COMMENT_MAX_LENGTH = 1000

export async function fetchComments(
  commentableId: number,
  commentableType: CommentableType,
  page: number,
) {
  const { data } = await apiClient.get<CommentListResponse>('/v2/comments', {
    params: { commentable_id: commentableId, commentable_type: commentableType, page, count: PAGE_SIZE },
  })
  return data
}

// The server sets the author from the auth token. Use commentableType
// 'Comment' to reply to a comment.
export async function createComment(text: string, commentableId: number, commentableType: CommentableType) {
  const { data } = await apiClient.post<Comment['comment']>('/v2/comments', {
    comment: { text, commentable_id: commentableId, commentable_type: commentableType },
  })
  return data
}

// Only the author may edit or delete; anyone else gets a 403.
export async function updateComment(commentId: number, text: string) {
  const { data } = await apiClient.patch<Comment['comment']>(`/v2/comments/${commentId}`, { comment: { text } })
  return data
}

export async function deleteComment(commentId: number) {
  await apiClient.delete(`/v2/comments/${commentId}`, {
    // The endpoint answers a successful delete with 404 (kept for the
    // Android app), and 404 also means it is already gone.
    validateStatus: (status) => (status >= 200 && status < 300) || status === 404,
  })
}

export { PAGE_SIZE as COMMENTS_PAGE_SIZE }
