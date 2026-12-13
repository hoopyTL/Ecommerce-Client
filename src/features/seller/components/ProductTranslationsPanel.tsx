import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { ProductTranslation } from '@/contracts/catalog.contract'
import { useProductTranslationMutations } from '@/features/seller/useManageProducts'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { Input } from '@/ui/Input'
import { Select } from '@/ui/Select'
import { Textarea } from '@/ui/Textarea'

export interface ProductTranslationsPanelProps {
  productId: number
  translations: ProductTranslation[]
  languageOptions?: Array<{ value: string; label: string }>
}

const DEFAULT_LANG_OPTIONS = [
  { value: 'vi', label: 'Tiếng Việt (vi)' },
  { value: 'en', label: 'English (en)' },
]

export function ProductTranslationsPanel({
  productId,
  translations,
  languageOptions = DEFAULT_LANG_OPTIONS,
}: ProductTranslationsPanelProps) {
  const { t } = useI18n()
  const { createMutation, updateMutation, deleteMutation } = useProductTranslationMutations(productId)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ProductTranslation | null>(null)
  const [languageId, setLanguageId] = useState('vi')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [deletingTarget, setDeletingTarget] = useState<ProductTranslation | null>(null)

  const openCreate = () => {
    const used = new Set(translations.map((tr) => tr.languageId))
    const firstUnused = languageOptions.find((opt) => !used.has(opt.value))?.value ?? languageOptions[0]?.value ?? 'vi'
    setEditing(null)
    setLanguageId(firstUnused)
    setName('')
    setDescription('')
    setModalOpen(true)
  }

  const openEdit = (item: ProductTranslation) => {
    setEditing(item)
    setLanguageId(item.languageId)
    setName(item.name)
    setDescription(item.description)
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      return
    }
    const payload = {
      productId,
      languageId,
      name: name.trim(),
      description: description.trim(),
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, body: payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      setModalOpen(false)
    } catch {
      // Handled by hook toast
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTarget) {
      return
    }
    try {
      await deleteMutation.mutateAsync(deletingTarget.id)
      setDeletingTarget(null)
    } catch {
      // Handled by hook toast
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="m-0 text-[16px] font-semibold text-ink">{t.sellerTranslationsHeading}</h3>
          <p className="m-0 mt-0.5 text-[13px] text-ink-muted">{t.sellerTranslationsHint}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={openCreate}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      {translations.length === 0 ? (
        <p className="m-0 border-t border-border py-6 text-[13.5px] text-ink-muted">{t.adminEmptyDesc}</p>
      ) : (
        <div className="divide-y divide-border border-t border-border">
          {translations.map((item) => (
            <div key={item.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[12px] font-semibold uppercase text-ink border border-border-strong rounded-[var(--radius-xs)] px-1.5 py-0.5">
                    {item.languageId}
                  </span>
                  <span className="text-[14.5px] font-semibold text-ink">{item.name}</span>
                </div>
                {item.description && (
                  <p className="m-0 mt-1.5 max-w-[65ch] text-[13.5px] leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                  <Pencil className="size-3.5" aria-hidden="true" />
                  <span>{t.actionEdit}</span>
                </Button>
                <Button variant="row-danger" onClick={() => setDeletingTarget(item)}>
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>{t.actionDelete}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `${t.actionEdit} (${editing.languageId.toUpperCase()})` : t.adminTranslationsTitle}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Select
            label={t.adminTranslationLangLabel}
            value={languageId}
            onValueChange={setLanguageId}
            options={languageOptions}
            disabled={Boolean(editing)}
          />
          <Input
            label={t.adminTranslationNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Textarea
            label={t.adminTranslationDescLabel}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              {t.actionCancel}
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {t.actionSave}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.actionConfirmDelete}
        cancelLabel={t.actionCancel}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
