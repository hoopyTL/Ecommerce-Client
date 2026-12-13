import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type {
  CreateBrandBody,
  CreateBrandTranslationBody,
  CreateCategoryBody,
  CreateCategoryTranslationBody,
  CreateLanguageBody,
  UpdateBrandBody,
  UpdateBrandTranslationBody,
  UpdateCategoryBody,
  UpdateCategoryTranslationBody,
  UpdateLanguageBody,
} from '@/contracts/admin.contract'
import { getBrands } from '@/features/catalog/catalog.api'
import { normalizeApiError } from '@/lib/api'
import {
  createBrand,
  createBrandTranslation,
  createCategory,
  createCategoryTranslation,
  createLanguage,
  deleteBrand,
  deleteBrandTranslation,
  deleteCategory,
  deleteCategoryTranslation,
  deleteLanguage,
  getLanguages,
  updateBrand,
  updateBrandTranslation,
  updateCategory,
  updateCategoryTranslation,
  updateLanguage,
} from './admin.api'

export function useAdminBrands(page: number, limit = 15) {
  const { lang } = useI18n()
  return useQuery({
    queryKey: ['admin-brands', lang, page, limit],
    queryFn: () => getBrands(page, limit),
    placeholderData: keepPreviousData,
  })
}

export function useAdminBrandMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-brands'] })
    void queryClient.invalidateQueries({ queryKey: ['brands'] })
  }

  return {
    createBrandMutation: useMutation({
      mutationFn: (body: CreateBrandBody) => createBrand(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateBrandMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdateBrandBody }) => updateBrand(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteBrandMutation: useMutation({
      mutationFn: (id: number) => deleteBrand(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    createTranslationMutation: useMutation({
      mutationFn: (body: CreateBrandTranslationBody) => createBrandTranslation(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateTranslationMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdateBrandTranslationBody }) =>
        updateBrandTranslation(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteTranslationMutation: useMutation({
      mutationFn: (id: number) => deleteBrandTranslation(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
  }
}

export function useAdminCategoryMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['categories'] })
  }

  return {
    createCategoryMutation: useMutation({
      mutationFn: (body: CreateCategoryBody) => createCategory(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateCategoryMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdateCategoryBody }) => updateCategory(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteCategoryMutation: useMutation({
      mutationFn: (id: number) => deleteCategory(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    createTranslationMutation: useMutation({
      mutationFn: (body: CreateCategoryTranslationBody) => createCategoryTranslation(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateTranslationMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdateCategoryTranslationBody }) =>
        updateCategoryTranslation(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteTranslationMutation: useMutation({
      mutationFn: (id: number) => deleteCategoryTranslation(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
  }
}

export function useAdminLanguages(enabled = true) {
  return useQuery({
    queryKey: ['admin-languages'],
    queryFn: getLanguages,
    enabled,
    staleTime: 5 * 60_000,
  })
}

export function useAdminLanguageMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-languages'] })
  }

  return {
    createMutation: useMutation({
      mutationFn: (body: CreateLanguageBody) => createLanguage(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateMutation: useMutation({
      mutationFn: ({ id, body }: { id: string; body: UpdateLanguageBody }) => updateLanguage(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteMutation: useMutation({
      mutationFn: (id: string) => deleteLanguage(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
  }
}
