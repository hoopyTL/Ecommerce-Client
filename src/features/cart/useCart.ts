import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { AddToCartBody, GetCartRes, UpdateCartItemBody } from '@/contracts/cart.contract'
import { normalizeApiError } from '@/lib/api'
import { hasPermission, PERMISSIONS } from '@/lib/permissions'
import { addToCart, deleteCartItems, getCart, updateCartItem } from './cart.api'

type CartSnapshot = Array<[QueryKey, GetCartRes | undefined]>

export function useCart() {
  const { user, isAuthenticated } = useAuth()
  const { lang } = useI18n()
  const canReadCart = isAuthenticated && hasPermission(user, PERMISSIONS.CART_LIST)

  const query = useQuery({
    queryKey: ['cart', lang],
    queryFn: () => getCart(1, 50),
    enabled: canReadCart,
  })

  const totalCount = useMemo(() => {
    if (!query.data) {
      return 0
    }
    return query.data.data.reduce(
      (sum, group) => sum + group.cartItems.reduce((sub, item) => sub + item.quantity, 0),
      0,
    )
  }, [query.data])

  const totalAmount = useMemo(() => {
    if (!query.data) {
      return 0
    }
    return query.data.data.reduce(
      (sum, group) => sum + group.cartItems.reduce((sub, item) => sub + item.sku.price * item.quantity, 0),
      0,
    )
  }, [query.data])

  return { ...query, totalCount, totalAmount }
}

export function useCartMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const addMutation = useMutation({
    mutationFn: (body: AddToCartBody) => addToCart(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      toast.success(t.addedToCart)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  const updateMutation = useMutation({
    mutationKey: ['cart-update'],
    mutationFn: ({ cartItemId, body }: { cartItemId: number; body: UpdateCartItemBody }) =>
      updateCartItem(cartItemId, body),
    onMutate: async ({ cartItemId, body }): Promise<{ previous: CartSnapshot }> => {
      await queryClient.cancelQueries({ queryKey: ['cart'] })
      const previous = queryClient.getQueriesData<GetCartRes>({ queryKey: ['cart'] })

      queryClient.setQueriesData<GetCartRes>({ queryKey: ['cart'] }, (old) => {
        if (!old) {
          return old
        }
        return {
          ...old,
          data: old.data.map((group) => ({
            ...group,
            cartItems: group.cartItems.map((item) =>
              item.id === cartItemId && item.skuId === body.skuId
                ? { ...item, quantity: body.quantity }
                : item,
            ),
          })),
        }
      })

      return { previous }
    },
    onError: (err, _variables, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      toast.error(normalizeApiError(err, lang).message)
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: ['cart-update'] }) <= 1) {
        void queryClient.invalidateQueries({ queryKey: ['cart'] })
      }
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (cartItemIds: number[]) => deleteCartItems({ cartItemIds }),
    onMutate: async (cartItemIds): Promise<{ previous: CartSnapshot }> => {
      await queryClient.cancelQueries({ queryKey: ['cart'] })
      const previous = queryClient.getQueriesData<GetCartRes>({ queryKey: ['cart'] })
      const idSet = new Set(cartItemIds)

      queryClient.setQueriesData<GetCartRes>({ queryKey: ['cart'] }, (old) => {
        if (!old) {
          return old
        }
        const nextGroups = old.data
          .map((group) => ({
            ...group,
            cartItems: group.cartItems.filter((item) => !idSet.has(item.id)),
          }))
          .filter((group) => group.cartItems.length > 0)

        return {
          ...old,
          data: nextGroups,
          totalItems: Math.max(0, old.totalItems - cartItemIds.length),
        }
      })

      return { previous }
    },
    onError: (err, _variables, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      toast.error(normalizeApiError(err, lang).message)
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: ['cart-update'] }) <= 1) {
        void queryClient.invalidateQueries({ queryKey: ['cart'] })
      }
    },
  })

  return { addMutation, updateMutation, deleteMutation }
}
