import { apiClient } from './client'

export type LikeableType = 'Sheng' | 'Mchongoano' | 'Rieng'

export interface LikeState {
  liked: boolean
  count: number
}

// Public: `liked` is only ever true for a signed-in user.
export async function fetchLikeState(likeableType: LikeableType, likeableId: number) {
  const { data } = await apiClient.get<LikeState>('/likes/status', {
    params: { likeable_type: likeableType, likeable_id: likeableId },
  })
  return data
}

// Likes the item, or removes the like if the signed-in user already liked it.
// The server takes the user from the auth token, never from the request body.
export async function toggleLike(likeableType: LikeableType, likeableId: number) {
  const { data } = await apiClient.post<LikeState>('/likes/toggle', {
    likeable_type: likeableType,
    likeable_id: likeableId,
  })
  return data
}
