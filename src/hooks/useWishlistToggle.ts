import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { addToWishlist, removeFromWishlist } from '../api/wishlist'
import { useAuth } from '../contexts/AuthContext'
import type { Product, ProductListResponse, ProductResponse } from '../types/api'

// Toggles a product's wishlisted state, optimistically updating every cached
// query that embeds this product (the products list, its own detail page,
// and the wishlist page itself) so the heart icon flips instantly wherever
// it's shown, then reconciles with the server response.
export function useWishlistToggle(product: Pick<Product, 'id' | 'wishlisted'>) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (nextWishlisted: boolean) =>
      nextWishlisted ? addToWishlist(product.id) : removeFromWishlist(product.id),
    onMutate: async (nextWishlisted) => {
      await queryClient.cancelQueries({ queryKey: ['products'] })
      await queryClient.cancelQueries({ queryKey: ['product', String(product.id)] })

      queryClient.setQueriesData<ProductListResponse>({ queryKey: ['products'] }, (old) =>
        old
          ? { ...old, products: old.products.map((p) => (p.id === product.id ? { ...p, wishlisted: nextWishlisted } : p)) }
          : old,
      )
      queryClient.setQueriesData<ProductResponse>({ queryKey: ['product'] }, (old) =>
        old && old.product.id === product.id ? { ...old, product: { ...old.product, wishlisted: nextWishlisted } } : old,
      )
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['product'] })
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  function toggle() {
    if (!user) {
      navigate('/sign-in')
      return
    }
    mutation.mutate(!product.wishlisted)
  }

  return { toggle, isPending: mutation.isPending }
}
