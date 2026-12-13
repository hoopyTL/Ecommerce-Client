import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { ProductListItem } from '@/contracts/catalog.contract'
import type { PaginatedResponse } from '@/contracts/common.contract'
import type {
  CreateProductBody,
  CreateProductTranslationBody,
  ManageProductsQuery,
  UpdateProductBody,
  UpdateProductTranslationBody,
} from '@/contracts/seller.contract'
import { normalizeApiError } from '@/lib/api'
import {
  createManageProduct,
  deleteManageProduct,
  getManageProductDetail,
  getManageProducts,
  updateManageProduct,
} from './manage-products.api'
import {
  createProductTranslation,
  deleteProductTranslation,
  updateProductTranslation,
} from './product-translations.api'

type ProductListSnapshot = Array<[QueryKey, PaginatedResponse<ProductListItem> | undefined]>

export function useManageProducts(query: ManageProductsQuery) {
  const { lang } = useI18n()
  return useQuery({
    queryKey: ['manage-products', lang, query],
    queryFn: () => getManageProducts(query),
    placeholderData: keepPreviousData,
  })
}

export function useManageProductDetail(productId: number | null) {
  const { lang } = useI18n()
  return useQuery({
    queryKey: ['manage-product', lang, productId],
    queryFn: () => getManageProductDetail(productId!),
    enabled: Boolean(productId && Number.isInteger(productId) && productId > 0),
  })
}

export function useManageProductMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const createMutation = useMutation({
    mutationFn: (body: CreateProductBody) => createManageProduct(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['manage-products'] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success(t.createdToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ productId, body }: { productId: number; body: UpdateProductBody }) =>
      updateManageProduct(productId, body),
    onSuccess: (_data, { productId }) => {
      void queryClient.invalidateQueries({ queryKey: ['manage-products'] })
      void queryClient.invalidateQueries({ queryKey: ['manage-product'] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
      void queryClient.invalidateQueries({ queryKey: ['product', lang, productId] })
      toast.success(t.updatedToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (productId: number) => deleteManageProduct(productId),
    onMutate: async (productId): Promise<{ previous: ProductListSnapshot }> => {
      await queryClient.cancelQueries({ queryKey: ['manage-products'] })
      const previous = queryClient.getQueriesData<PaginatedResponse<ProductListItem>>({
        queryKey: ['manage-products'],
      })

      queryClient.setQueriesData<PaginatedResponse<ProductListItem>>(
        { queryKey: ['manage-products'] },
        (old) => {
          if (!old) {
            return old
          }
          const filtered = old.data.filter((item) => item.id !== productId)
          if (filtered.length === old.data.length) {
            return old
          }
          return {
            ...old,
            data: filtered,
            totalItems: Math.max(0, old.totalItems - 1),
          }
        },
      )

      return { previous }
    },
    onSuccess: () => {
      toast.success(t.deletedToast)
    },
    onError: (err, _productId, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
      toast.error(normalizeApiError(err, lang).message)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['manage-products'] })
      void queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  return { createMutation, updateMutation, deleteMutation }
}

export function useProductTranslationMutations(productId: number) {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['manage-product'] })
    void queryClient.invalidateQueries({ queryKey: ['manage-products'] })
    void queryClient.invalidateQueries({ queryKey: ['product', lang, productId] })
  }

  const createMutation = useMutation({
    mutationFn: (body: CreateProductTranslationBody) => createProductTranslation(body),
    onSuccess: () => {
      invalidate()
      toast.success(t.createdToast)
    },
    onError: (err) => toast.error(normalizeApiError(err, lang).message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateProductTranslationBody }) =>
      updateProductTranslation(id, body),
    onSuccess: () => {
      invalidate()
      toast.success(t.updatedToast)
    },
    onError: (err) => toast.error(normalizeApiError(err, lang).message),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteProductTranslation(id),
    onSuccess: () => {
      invalidate()
      toast.success(t.deletedToast)
    },
    onError: (err) => toast.error(normalizeApiError(err, lang).message),
  })

  return { createMutation, updateMutation, deleteMutation }
}
