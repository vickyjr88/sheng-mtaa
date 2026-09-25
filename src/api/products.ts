import { apiClient } from './client'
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

export type OrderableProduct = Pick<Product, 'name' | 'display_price' | 'slug'>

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
    `Price: ${product.display_price}`,
    '',
    `${window.location.origin}/products/${product.slug}`,
  ]
  return `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(lines.join('\n'))}`
}
