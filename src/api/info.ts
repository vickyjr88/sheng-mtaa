import { isAxiosError } from 'axios'
import { apiClient } from './client'

export interface Faq {
  title: string
  body: string
}

export interface ContactMessage {
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  /** Hidden from people; bots fill it in. */
  website?: string
  /** Signed by the server when the form was shown (see useFormToken). */
  form_token?: string
}

export interface Deal {
  id: string
  slug: string
  title: string
  name: string
  brand: string | null
  description: string | null
  image_link: string | null
  image_urls: string[]
  price: string
  price_from: number | null
  was_price_formatted: string | null
  on_offer: boolean
  offer_label: string | null
  sizes_in_stock: string[]
  in_stock: boolean
  category: { name: string; slug: string } | null
  link: string
  whatsapp_link: string | null
}

export interface DealDetail extends Deal {
  related: { id: string; slug: string; title: string; price: string; image_link: string | null; link: string }[]
}

export interface DealCategory {
  name: string
  slug: string
  product_count: number
}

export async function fetchFaqs() {
  const { data } = await apiClient.get<Faq[]>('/faqs')
  return data
}

export async function sendContactMessage(message: ContactMessage) {
  await apiClient.post('/contacts', message)
}

export async function joinWaitlist(email: string, formToken?: string, website = '') {
  await apiClient.post('/waitlist', { email, form_token: formToken, website })
}

/** A signed, timestamped token the server expects back with a contact or waitlist submission. */
export async function fetchFormToken() {
  const { data } = await apiClient.get<{ token: string }>('/form_token')
  return data.token
}

export async function fetchDeals() {
  const { data } = await apiClient.get<{ deals: Deal[] }>('/v2/deals')
  return data.deals
}

export async function fetchDeal(slug: string) {
  const { data } = await apiClient.get<{ deal: DealDetail }>(`/v2/deals/${slug}`)
  return data.deal
}

export async function fetchDealCategories() {
  const { data } = await apiClient.get<{ categories: DealCategory[] }>('/v2/deals/categories')
  return data.categories
}

export function infoErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (isAxiosError(error)) {
    const body = error.response?.data as { error?: string } | undefined
    if (body?.error) return body.error
  }
  return fallback
}

export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=net.vitaldigitalmedia.shengmchongoano'
