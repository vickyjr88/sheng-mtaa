import { apiClient } from './client'
import type { SearchResponse } from '../types/api'

export const SEARCH_MIN_LENGTH = 2

// One search across Sheng words, Mchongoano and Riengs
// (sheng-mchongoano-web: Api::Private::V2::SearchController).
export async function fetchSearch(query: string, limit = 5) {
  const { data } = await apiClient.get<SearchResponse>('/v2/search', { params: { q: query, limit } })
  return data
}
