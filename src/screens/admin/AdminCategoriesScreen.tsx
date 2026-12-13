import { useMemo, useState } from 'react'
import { useQueries } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, Languages, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { Category } from '@/contracts/catalog.contract'
import { EntityTranslationsDialog } from '@/features/admin/components/EntityTranslationsDialog'
import { useAdminCategoryMutations, useAdminLanguages } from '@/features/admin/useAdminCatalog'
import { getCategories } from '@/features/catalog/catalog.api'
import { useCategories } from '@/features/catalog/useCatalog'
import { uploadAvatarImage } from '@/features/profile/media.api'
import { normalizeApiError } from '@/lib/api'
import { resolveTranslation } from '@/lib/i18n'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { Select } from '@/ui/Select'
import { TableSkeleton } from '@/ui/Skeleton'

const ROOT_VALUE = '__root__'

export function AdminCategoriesScreen() {
  const { lang, t } = useI18n()
  const rootQuery = useCategories()
  const languagesQuery = useAdminLanguages()
  const mutations = useAdminCategoryMutations()

  const rootCategories = useMemo(() => rootQuery.data?.data ?? [], [rootQuery.data])

  const childQueries = useQueries({
    queries: rootCategories.map((root) => ({
      queryKey: ['categories', lang, root.id],
      queryFn: () => getCategories(root.id),
      staleTime: 5 * 60_000,
    })),
  })

  const childrenMap = useMemo(() => {
    const map = new Map<number, Category[]>()
    rootCategories.forEach((root, idx) => {
      map.set(root.id, childQueries[idx]?.data?.data ?? [])
    })
    return map
  }, [rootCategories, childQueries])

  const allCategories = useMemo(() => {
    const list: Category[] = []
    rootCategories.forEach((root) => {
      list.push(root)
      list.push(...(childrenMap.get(root.id) ?? []))
    })
    return list
  }, [rootCategories, childrenMap])

  const [expandedRoots, setExpandedRoots] = useState<Record<number, boolean>>({})
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [logo, setLogo] = useState('')
  const [parentValue, setParentValue] = useState(ROOT_VALUE)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [deletingTarget, setDeletingTarget] = useState<Category | null>(null)
  const [translationTargetId, setTranslationTargetId] = useState<number | null>(null)

  const translationTarget = useMemo(
    () => allCategories.find((cat) => cat.id === translationTargetId) ?? null,
    [allCategories, translationTargetId],
  )

  const languageOptions = useMemo(
    () =>
      (languagesQuery.data?.data ?? []).map((item) => ({
        value: item.id,
        label: `${item.name} (${item.id})`,
      })),
    [languagesQuery.data],
  )

  const parentSelectOptions = useMemo(() => {
    const opts: Array<{ value: string; label: string }> = [
      { value: ROOT_VALUE, label: t.adminCategoryRootOption },
    ]
    rootCategories.forEach((root) => {
      if (editing && root.id === editing.id) {
        return
      }
      const txt = resolveTranslation(root.categoryTranslations, root.name, '', lang)
      opts.push({ value: String(root.id), label: txt.name })
    })
    return opts
  }, [rootCategories, editing, lang, t])

  const openCreate = (defaultParentId?: number) => {
    setEditing(null)
    setName('')
    setLogo('')
    setParentValue(defaultParentId ? String(defaultParentId) : ROOT_VALUE)
    setFormOpen(true)
  }

  const openEdit = (category: Category) => {
    setEditing(category)
    setName(category.name)
    setLogo(category.logo ?? '')
    setParentValue(category.parentCategoryId ? String(category.parentCategoryId) : ROOT_VALUE)
    setFormOpen(true)
  }

  const handleUploadLogo = async (file: File | undefined) => {
    if (!file) {
      return
    }
    setUploadingLogo(true)
    try {
      const url = await uploadAvatarImage(file)
      setLogo(url)
    } catch (err) {
      toast.error(normalizeApiError(err, lang).message)
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      return
    }
    const body = {
      name: name.trim(),
      logo: logo.trim() ? logo.trim() : null,
      parentCategoryId: parentValue === ROOT_VALUE ? null : Number(parentValue),
    }
    try {
      if (editing) {
        await mutations.updateCategoryMutation.mutateAsync({ id: editing.id, body })
      } else {
        await mutations.createCategoryMutation.mutateAsync(body)
      }
      setFormOpen(false)
    } catch {
      // Handled by hook
    }
  }

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.adminCategoriesTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.adminCategoriesSub}</p>
        </div>
        <Button size="sm" onClick={() => openCreate()}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      <Gate
        isLoading={rootQuery.isLoading}
        isError={rootQuery.isError}
        error={rootQuery.error}
        isEmpty={rootCategories.length === 0}
        onRetry={() => void rootQuery.refetch()}
        skeleton={<TableSkeleton rows={5} />}
        emptyState={
          <EmptyState
            title={t.adminEmptyTitle}
            description={t.adminEmptyDesc}
            action={
              <Button size="sm" onClick={() => openCreate()}>
                {t.actionCreate}
              </Button>
            }
          />
        }
      >
        <div className="divide-y divide-border border-y border-border">
          {rootCategories.map((root) => {
            const rootTxt = resolveTranslation(root.categoryTranslations, root.name, '', lang)
            const children = childrenMap.get(root.id) ?? []
            const isExpanded = expandedRoots[root.id] ?? true

            return (
              <div key={root.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-3 py-1.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRoots((prev) => ({ ...prev, [root.id]: !isExpanded }))
                      }
                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                      className="inline-flex size-7 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:bg-surface hover:text-ink cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="size-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="size-4" aria-hidden="true" />
                      )}
                    </button>
                    <span className="font-mono text-[12px] text-ink-muted">#{root.id}</span>
                    <span className="font-semibold text-[15px] text-ink">{rootTxt.name}</span>
                    <span className="text-[12.5px] text-ink-muted">
                      ({children.length} {t.adminCategoryChildrenCount})
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button variant="ghost" size="sm" onClick={() => openCreate(root.id)}>
                      <Plus className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setTranslationTargetId(root.id)}
                    >
                      <Languages className="size-3.5" aria-hidden="true" />
                      <span>{t.actionManageTranslations}</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(root)}>
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button variant="row-danger" onClick={() => setDeletingTarget(root)}>
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {isExpanded && children.length > 0 && (
                  <div className="ml-8 mt-2 flex flex-col divide-y divide-border border-l border-border pl-4">
                    {children.map((child) => {
                      const childTxt = resolveTranslation(child.categoryTranslations, child.name, '', lang)
                      return (
                        <div
                          key={child.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="font-mono text-[12px] text-ink-muted">#{child.id}</span>
                            <span className="font-medium text-[14px] text-ink">{childTxt.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setTranslationTargetId(child.id)}
                            >
                              <Languages className="size-3.5" aria-hidden="true" />
                              <span>{t.actionManageTranslations}</span>
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openEdit(child)}>
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </Button>
                            <Button variant="row-danger" onClick={() => setDeletingTarget(child)}>
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Gate>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `${t.actionEdit}: ${editing.name}` : t.adminCategoriesTitle}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Input
            label={t.adminCategoryNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Select
            label={t.adminCategoryParentLabel}
            value={parentValue}
            onValueChange={setParentValue}
            options={parentSelectOptions}
          />
          <div className="flex flex-col gap-2">
            <Input
              label={t.adminBrandLogoLabel}
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="Optional URL"
            />
            <label className="inline-flex w-fit min-h-[36px] items-center gap-2 rounded-full border border-border-strong px-3 text-[13px] font-medium text-ink hover:border-ink cursor-pointer">
              <Upload className="size-3.5" aria-hidden="true" />
              <span>{uploadingLogo ? t.loading : t.sellerImagesUploadBtn}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploadingLogo}
                onChange={(e) => void handleUploadLogo(e.target.files?.[0])}
              />
            </label>
          </div>
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              {t.actionCancel}
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={
                mutations.createCategoryMutation.isPending ||
                mutations.updateCategoryMutation.isPending
              }
            >
              {t.actionSave}
            </Button>
          </div>
        </form>
      </Dialog>

      {translationTarget && (
        <EntityTranslationsDialog
          open={Boolean(translationTarget)}
          onClose={() => setTranslationTargetId(null)}
          entityTitle={translationTarget.name}
          translations={translationTarget.categoryTranslations}
          languageOptions={languageOptions}
          isSaving={
            mutations.createTranslationMutation.isPending ||
            mutations.updateTranslationMutation.isPending
          }
          onCreate={async (payload) => {
            await mutations.createTranslationMutation.mutateAsync({
              categoryId: translationTarget.id,
              ...payload,
            })
          }}
          onUpdate={async (id, payload) => {
            await mutations.updateTranslationMutation.mutateAsync({
              id,
              body: { categoryId: translationTarget.id, ...payload },
            })
          }}
          onDelete={async (id) => {
            await mutations.deleteTranslationMutation.mutateAsync(id)
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={() => {
          if (!deletingTarget) {
            return
          }
          const id = deletingTarget.id
          setDeletingTarget(null)
          mutations.deleteCategoryMutation.mutate(id)
        }}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.actionConfirmDelete}
        cancelLabel={t.actionCancel}
      />
    </div>
  )
}
