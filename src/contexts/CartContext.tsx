import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface CartItem {
  variantId: number
  slug: string
  name: string
  price: string
  imageUrl: string | null
  color: string | null
  size: string | null
  quantity: number
  /** Stock when it was added; the server checks it again at checkout. */
  maxQuantity: number
}

type CartKey = Pick<CartItem, 'variantId' | 'size'>

interface CartContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  add: (item: CartItem) => void
  setQuantity: (key: CartKey, quantity: number) => void
  remove: (key: CartKey) => void
  clear: () => void
}

const STORAGE_KEY = 'sheng-mtaa-cart'
const CartContext = createContext<CartContextValue | null>(null)

const sameLine = (a: CartKey, b: CartKey) => a.variantId === b.variantId && (a.size ?? null) === (b.size ?? null)
const clamp = (quantity: number, max: number) => Math.max(1, Math.min(Math.floor(quantity) || 1, Math.max(max, 1)))

function readCart(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((i) => typeof i?.variantId === 'number') : []
  } catch {
    return []
  }
}

// The cart lives in this browser (like the Rails site's session cart), so
// guests can shop without an account. Other tabs stay in step through the
// storage event.
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setItems(readCart())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const add = useCallback((item: CartItem) => {
    setItems((current) => {
      const existing = current.find((i) => sameLine(i, item))
      if (!existing) return [...current, { ...item, quantity: clamp(item.quantity, item.maxQuantity) }]
      return current.map((i) =>
        sameLine(i, item) ? { ...i, ...item, quantity: clamp(i.quantity + item.quantity, item.maxQuantity) } : i,
      )
    })
  }, [])

  const setQuantity = useCallback((key: CartKey, quantity: number) => {
    setItems((current) => current.map((i) => (sameLine(i, key) ? { ...i, quantity: clamp(quantity, i.maxQuantity) } : i)))
  }, [])

  const remove = useCallback((key: CartKey) => {
    setItems((current) => current.filter((i) => !sameLine(i, key)))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [items, add, setQuantity, remove, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
