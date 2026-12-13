import { useMemo, useState } from 'react'
import { Languages, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { Brand } from '@/contracts/catalog.contract'
import { EntityTranslationsDialog } from '@/features/admin/components/EntityTranslationsDialog'
import {
  useAdminBrandMutations,
  useAdminBrands,
  useAdminLanguages,
} from '@/features/admin/useAdminCatalog'
import { uploadAvatarImage } from '@/features/profile/media.api'
import { normalizeApiError } from '@/lib/api'
import { resolveTranslation } from '@/lib/i18n'
import { resolveProductImage } from '@/lib/media'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { Pagination } from '@/ui/Pagination'
import { TableSkeleton } from '@/ui/Skeleton'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'

export function AdminBrandsScreen() {
  const { lang, t } = useI18n()
  const [page, setPage] = useState(1)
  const brandsQuery = useAdminBrands(page, 15)
  const languagesQuery = useAdminLanguages()
  const mutations = useAdminBrandMutations()

  const [formOpen, setFormOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [name, setName] = useState('')
  const [logo, setLogo] = useState('')
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [deletingTarget, setDeletingTarget] = useState<Brand | null>(null)
  const [translationTargetId, setTranslationTargetId] = useState<number | null>(null)

  const brands = useMemo(() => brandsQuery.data?.data ?? [], [brandsQuery.data])
  const totalPages = brandsQuery.data?.totalPages ?? 1

  const translationTarget = useMemo(
    () => brands.find((b) => b.id === translationTargetId) ?? null,
    [brands, translationTargetId],
  )

  const languageOptions = useMemo(
    () =>
      (languagesQuery.data?.data ?? []).map((item) => ({
        value: item.id,
        label: `${item.name} (${item.id})`,
      })),
    [languagesQuery.data],
  )

  const openCreate = () => {
    setEditingBrand(null)
    setName('')
    setLogo('')
    setFormOpen(true)
  }

  const openEdit = (brand: Brand) => {
    setEditingBrand(brand)
    setName(brand.name)
    setLogo(brand.logo)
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
    if (!name.trim() || !logo.trim()) {
      return
    }
    const body = { name: name.trim(), logo: logo.trim() }
    try {
      if (editingBrand) {
        await mutations.updateBrandMutation.mutateAsync({ id: editingBrand.id, body })
      } else {
        await mutations.createBrandMutation.mutateAsync(body)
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
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.adminBrandsTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.adminBrandsSub}</p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      <Gate
        isLoading={brandsQuery.isLoading}
        isError={brandsQuery.isError}
        error={brandsQuery.error}
        isEmpty={brands.length === 0}
        onRetry={() => void brandsQuery.refetch()}
        skeleton={<TableSkeleton rows={6} />}
        emptyState={
          <EmptyState
            title={t.adminEmptyTitle}
            description={t.adminEmptyDesc}
            action={
              <Button size="sm" onClick={openCreate}>
                {t.actionCreate}
              </Button>
            }
          />
        }
      >
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>{t.adminBrandNameLabel}</TableHead>
                <TableHead>{t.actionManageTranslations}</TableHead>
                <TableHead className="text-right">{t.actionEdit}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {brands.map((brand) => {
                const txt = resolveTranslation(brand.brandTranslations, brand.name, '', lang)
                return (
                  <TableRow key={brand.id}>
                    <TableCell className="font-mono text-[12.5px] text-ink-muted">#{brand.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="studio-media size-10 shrink-0 rounded-[var(--radius-xs)] border border-border">
                          <img src={resolveProductImage(brand.logo, brand.name)} alt={brand.name} loading="lazy" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-ink">{txt.name}</div>
                          {txt.name !== brand.name && (
                            <div className="text-[12px] text-ink-muted">{brand.name}</div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {brand.brandTranslations.map((tr) => (
                          <span
                            key={tr.id}
                            className="font-mono text-[11.5px] uppercase text-ink-muted border border-border rounded-[var(--radius-xs)] px-1.5 py-0.5"
                          >
                            {tr.languageId}
                          </span>
                        ))}
                        {brand.brandTranslations.length === 0 && (
                          <span className="text-[12.5px] text-ink-muted">—</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setTranslationTargetId(brand.id)}
                        >
                          <Languages className="size-3.5" aria-hidden="true" />
                          <span>{t.actionManageTranslations}</span>
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(brand)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          <span>{t.actionEdit}</span>
                        </Button>
                        <Button variant="row-danger" onClick={() => setDeletingTarget(brand)}>
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </Gate>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingBrand ? `${t.actionEdit}: ${editingBrand.name}` : t.adminBrandsTitle}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Input
            label={t.adminBrandNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div className="flex flex-col gap-2">
            <Input
              label={t.adminBrandLogoLabel}
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="https://..."
              required
            />
            <div className="flex items-center gap-3">
              {logo && (
                <div className="studio-media size-12 shrink-0 rounded-[var(--radius-xs)] border border-border">
                  <img src={resolveProductImage(logo, name)} alt={name || 'Logo'} />
                </div>
              )}
              <label className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-border-strong px-3.5 text-[13px] font-medium text-ink hover:border-ink cursor-pointer">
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
          </div>

          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              {t.actionCancel}
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={mutations.createBrandMutation.isPending || mutations.updateBrandMutation.isPending}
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
          translations={translationTarget.brandTranslations}
          languageOptions={languageOptions}
          isSaving={
            mutations.createTranslationMutation.isPending ||
            mutations.updateTranslationMutation.isPending
          }
          onCreate={async (payload) => {
            await mutations.createTranslationMutation.mutateAsync({
              brandId: translationTarget.id,
              ...payload,
            })
          }}
          onUpdate={async (id, payload) => {
            await mutations.updateTranslationMutation.mutateAsync({
              id,
              body: { brandId: translationTarget.id, ...payload },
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
          mutations.deleteBrandMutation.mutate(id)
        }}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.actionConfirmDelete}
        cancelLabel={t.actionCancel}
      />
    </div>
  )
}
