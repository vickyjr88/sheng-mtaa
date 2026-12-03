import { isAxiosError } from 'axios'
import { apiClient } from './client'
import type { Mchongoano, Rieng, Sheng } from '../types/api'

// The server sets the author from the auth token and publishes the post.

export interface ShengSubmission {
  word: string
  meaning: string
  use?: string
  origin?: string
  synonyms?: string
  pronounciation?: string
}

export async function submitSheng(sheng: ShengSubmission) {
  const { data } = await apiClient.post<Sheng>('/shengs', { sheng })
  return data
}

export async function submitMchongoano(text: string) {
  const { data } = await apiClient.post<Mchongoano>('/mchongoanos', { mchongoano: { text } })
  return data
}

export async function submitRieng(text: string, reference?: string) {
  const { data } = await apiClient.post<Rieng>('/riengs', { rieng: { text, reference } })
  return data
}

// Rails answers a failed save with { field: ["message", …] }.
export function submissionErrorMessages(error: unknown): string[] {
  const data = isAxiosError(error) ? error.response?.data : undefined
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const messages = Object.entries(data as Record<string, unknown>).flatMap(([field, value]) =>
      Array.isArray(value) ? value.map((message) => `${field.charAt(0).toUpperCase()}${field.slice(1)} ${message}`) : [],
    )
    if (messages.length) return messages
  }
  return ["Couldn't send that. Try again."]
}
