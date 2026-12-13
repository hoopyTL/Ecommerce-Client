import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { Language } from '@/contracts/admin.contract'
import { useAdminLanguageMutations, useAdminLanguages } from '@/features/admin/useAdminCatalog'
import { formatDateTime } from '@/lib/format'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { TableSkeleton } from '@/ui/Skeleton'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'

export function AdminLanguagesScreen() {
  const { lang, t } = useI18n()
  const languagesQuery = useAdminLanguages()
  const mutations = useAdminLanguageMutations()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Language | null>(null)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [deletingTarget, setDeletingTarget] = useState<Language | null>(null)

  const items = languagesQuery.data?.data ?? []

  const openCreate = () => {
    setEditing(null)
    setCode('')
    setName('')
    setFormOpen(true)
  }

  const openEdit = (item: Language) => {
    setEditing(item)
    setCode(item.id)
    setName(item.name)
    setFormOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !name.trim()) {
      return
    }
    try {
      if (editing) {
        await mutations.updateMutation.mutateAsync({ id: editing.id, body: { name: name.trim() } })
      } else {
        await mutations.createMutation.mutateAsync({ id: code.trim(), name: name.trim() })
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
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.adminLanguagesTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.adminLanguagesSub}</p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      <Gate
        isLoading={languagesQuery.isLoading}
        isError={languagesQuery.isError}
        error={languagesQuery.error}
        isEmpty={items.length === 0}
        onRetry={() => void languagesQuery.refetch()}
        skeleton={<TableSkeleton rows={4} />}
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
                <TableHead>{t.adminLanguageCodeLabel}</TableHead>
                <TableHead>{t.adminLanguageNameLabel}</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">{t.actionEdit}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-[13.5px] font-semibold uppercase text-ink">
                    {item.id}
                  </TableCell>
                  <TableCell className="font-medium text-ink">{item.name}</TableCell>
                  <TableCell className="text-[13px] text-ink-muted">
                    {formatDateTime(item.updatedAt, lang)}
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                        <Pencil className="size-3.5" aria-hidden="true" />
                        <span>{t.actionEdit}</span>
                      </Button>
                      <Button variant="row-danger" onClick={() => setDeletingTarget(item)}>
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Gate>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `${t.actionEdit}: ${editing.id.toUpperCase()}` : t.adminLanguagesTitle}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Input
            label={t.adminLanguageCodeLabel}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="vi, en, ja..."
            maxLength={10}
            disabled={Boolean(editing)}
            required
          />
          <Input
            label={t.adminLanguageNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tiếng Việt"
            required
          />
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              {t.actionCancel}
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={mutations.createMutation.isPending || mutations.updateMutation.isPending}
            >
              {t.actionSave}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={() => {
          if (!deletingTarget) {
            return
          }
          const id = deletingTarget.id
          setDeletingTarget(null)
          mutations.deleteMutation.mutate(id)
        }}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.actionConfirmDelete}
        cancelLabel={t.actionCancel}
      />
    </div>
  )
}
