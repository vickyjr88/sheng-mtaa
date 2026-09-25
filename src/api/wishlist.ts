import { apiClient } from './client'
import type { WishlistItemsResponse } from '../types/api'

export async function fetchWishlist() {
  const { data } = await apiClient.get<WishlistItemsResponse>('/v2/wishlist_items')
  return data.items
}

export async function addToWishlist(productId: number) {
  await apiClient.post('/v2/wishlist_items', { product_id: productId })
}

export async function removeFromWishlist(productId: number) {
  await apiClient.delete(`/v2/wishlist_items/${productId}`)
}
