import { isAxiosError } from 'axios'
import { apiClient } from './client'

export interface ShippingMethod {
  name: string
  cost: string
  display_cost: string
  description: string | null
}

export interface NewOrder {
  name: string
  email: string
  phone: string
  address: string
  shipping_method: string
  notes?: string
  line_items: { variant_id: number; quantity: number; selected_size?: string | null }[]
}

export interface PaymentStart {
  status: true
  order_id: number
  reference: string
  authorization_url: string
}

export interface OrderStatus {
  status: true
  order_id: number
  payment_status: 'pending' | 'success' | 'failed' | null
  paid: boolean
  total: string
}

export interface OrderSummary {
  id: number
  status: string
  display_status: string
  payment_status: string | null
  paid: boolean
  total: string
  display_total: string
  items_count: number
  created_at: string
  tracking_number: string | null
  line_items: { product_name: string; variant_details: string; quantity: number; display_total: string }[]
}

export interface DonationStatus {
  status: true
  payment_status: 'pending' | 'success' | 'failed'
  paid: boolean
  amount: string
  display_amount: string
}

// Paystack sends the payer back here; the API adds ?order_id= (and Paystack
// adds &reference=).
const checkoutReturnUrl = () => `${window.location.origin}/checkout/complete`
const donateReturnUrl = () => `${window.location.origin}/donate/complete`

export async function fetchShippingMethods() {
  const { data } = await apiClient.get<{ shipping_methods: ShippingMethod[] }>('/mobile_orders/shipping_methods')
  return data.shipping_methods
}

export async function createOrder(order: NewOrder) {
  const { data } = await apiClient.post<PaymentStart>('/mobile_orders', { ...order, callback_url: checkoutReturnUrl() })
  return data
}

export async function payOrder(orderId: number) {
  const { data } = await apiClient.post<PaymentStart>(`/mobile_orders/${orderId}/pay`, {
    callback_url: checkoutReturnUrl(),
  })
  return data
}

export async function fetchOrderStatus(orderId: number) {
  const { data } = await apiClient.get<OrderStatus>(`/mobile_orders/${orderId}/status`)
  return data
}

export async function fetchMyOrders() {
  const { data } = await apiClient.get<{ orders: OrderSummary[] }>('/mobile_orders')
  return data.orders
}

export async function startDonation(amount: number, email: string, turnstileToken: string) {
  const { data } = await apiClient.post<{ data: { authorization_url: string; reference: string } }>('/donate-mobile', {
    amount,
    email,
    turnstile_token: turnstileToken,
    website: '', // trap field: real visitors never fill it
    callback_url: donateReturnUrl(),
  })
  return data.data
}

export async function fetchDonationStatus(reference: string) {
  const { data } = await apiClient.get<DonationStatus>('/donations/status', { params: { reference } })
  return data
}

// The order and donate endpoints answer errors as { message } or { error }.
export function shopErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (isAxiosError(error)) {
    const body = error.response?.data as { message?: string; error?: string } | undefined
    if (body?.message) return body.message
    if (body?.error) return body.error
  }
  return fallback
}

const kesFormat = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 })

export function formatKes(amount: number | string) {
  return `KSh ${kesFormat.format(Number(amount))}`
}
