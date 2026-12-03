export interface Sheng {
  id: number
  word: string
  meaning: string
  status: string
  origin: string
  use: string
  period: string
  synonyms: string
  pronounciation: string
  relate: string
  variation: string
  clarification: string
  history: string
  slug: string
  created_at: string
  updated_at: string
}

export interface Mchongoano {
  id: number
  text: string
  origin: string | null
  status: string
  created_at: string
  updated_at: string
}

export interface Rieng {
  id: number
  text: string
  origin: string | null
  reference: string | null
  status: string
  created_at: string
  updated_at: string
}

export interface Pagination {
  count: number
  page: number
  pages: number
  last: number
  next: number | null
  prev: number | null
}

export interface ShengListResponse {
  pagination: Pagination
  shengs: Sheng[]
}

export interface MchongoanoListResponse {
  pagination: Pagination
  mchongoanos: Mchongoano[]
}

export interface RecentShengsResponse {
  shengs: Sheng[]
}

export interface RecentMchongoanosResponse {
  mchongoanos: Mchongoano[]
}

export interface RiengListResponse {
  pagination: Pagination
  riengs: Rieng[]
}

export interface RecentRiengsResponse {
  riengs: Rieng[]
}

export interface CommentUser {
  id: number
  first_name: string | null
  last_name: string | null
  slug: string | null
}

export interface Comment {
  comment: {
    id: number
    text: string
    created_at: string
    updated_at: string
    user_id: number
    commentable_type: CommentableType
    commentable_id: string
  }
  user: CommentUser
  reply_count: number
}

export interface CommentListResponse {
  pagination: Pagination
  comments: Comment[]
}

// 'Comment' means a reply to that comment (one level deep).
export type CommentableType = 'Sheng' | 'Mchongoano' | 'Rieng' | 'Comment'

export interface AppUser {
  id: number
  email: string
  first_name: string | null
  middle_name?: string | null
  last_name: string | null
  username?: string | null
  phone_number?: string | null
  slug: string
}

// Public profile: never email, phone or tokens.
export interface MemberProfile {
  user: {
    id: number
    slug: string
    display_name: string
    handle: string
    joined_at: string
  }
  is_self: boolean
  counts: { shengs: number; mchongoanos: number; riengs: number; comments: number }
  shengs: Pick<Sheng, 'id' | 'word' | 'meaning' | 'slug' | 'created_at'>[]
  mchongoanos: Pick<Mchongoano, 'id' | 'text' | 'created_at'>[]
  riengs: Pick<Rieng, 'id' | 'text' | 'created_at'>[]
}

export interface ProfileUpdate {
  first_name?: string
  last_name?: string
  username?: string
  phone_number?: string
}

export interface ProductVariant {
  id: number
  size: string | null
  sizes: string[]
  color: string | null
  stock_quantity: number
}

export interface Product {
  id: number
  slug: string
  name: string
  brand: string | null
  category_name: string | null
  category_slug: string | null
  description: string
  price: string
  display_price: string
  image_urls: string[]
  in_stock: boolean
  wishlisted: boolean
  variants?: ProductVariant[]
}

export interface ProductListResponse {
  success: boolean
  products: Product[]
}

export interface ProductResponse {
  success: boolean
  product: Product
}

export interface ProductCategory {
  slug: string
  name: string
  product_count: number
}

export interface ProductCategoriesResponse {
  success: boolean
  categories: ProductCategory[]
}

export interface WishlistItem {
  id: number
  product_id: number
  slug: string
  name: string
  brand: string | null
  display_price: string
  image_url: string | null
  in_stock: boolean
}

export interface WishlistItemsResponse {
  success: boolean
  items: WishlistItem[]
}

export interface SearchResponse {
  query: string
  shengs: Pick<Sheng, 'id' | 'word' | 'meaning' | 'slug'>[]
  mchongoanos: Pick<Mchongoano, 'id' | 'text'>[]
  riengs: Pick<Rieng, 'id' | 'text'>[]
  counts: { shengs: number; mchongoanos: number; riengs: number }
}
