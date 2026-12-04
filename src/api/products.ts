import { apiClient } from './client'
import { formatKes } from './shop'
import type { Product, ProductCategoriesResponse, ProductListResponse, ProductResponse } from '../types/api'

export async function fetchProducts(params?: { brand?: string; category?: string }) {
  const { data } = await apiClient.get<ProductListResponse>('/v2/products', { params })
  return data.products
}

export async function fetchProduct(slug: string) {
  const { data } = await apiClient.get<ProductResponse>(`/v2/products/${slug}`)
  return data.product
}

export async function fetchProductCategories() {
  const { data } = await apiClient.get<ProductCategoriesResponse>('/v2/products/categories')
  return data.categories
}

export type OrderableProduct = Pick<Product, 'name' | 'display_price' | 'slug'> & { price?: string | number }

export function whatsappOrderUrl(
  product: OrderableProduct,
  whatsappPhone: string,
  options?: { color?: string | null; size?: string | null },
) {
  const sizeColour = [options?.color, options?.size].filter(Boolean).join(' / ')
  const lines = [
    "Hi! I'd like to order:",
    '',
    `*${product.name}*`,
    ...(sizeColour ? [`Size/Colour: ${sizeColour}`] : []),
    `Price: ${priceLabel(product)}`,
    '',
    `${window.location.origin}/products/${product.slug}`,
  ]
  return `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(lines.join('\n'))}`
}

// The API's display_price reads "KSh 3800.0"; show "KSh 3,800" instead.
export function priceLabel(item: { display_price: string; price?: string | number }) {
  const amount = item.price ?? item.display_price.replace(/[^\d.]/g, '')
  return amount !== '' && Number.isFinite(Number(amount)) ? formatKes(amount) : item.display_price
}
