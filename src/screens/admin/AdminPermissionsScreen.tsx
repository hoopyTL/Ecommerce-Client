import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { HttpMethod, Permission } from '@/contracts/admin.contract'
import {
  useAdminPermissionMutations,
  useAdminPermissions,
} from '@/features/admin/useAdminUsersRbac'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { Pagination } from '@/ui/Pagination'
import { Select } from '@/ui/Select'
import { TableSkeleton } from '@/ui/Skeleton'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'
import { Textarea } from '@/ui/Textarea'

const HTTP_METHOD_OPTIONS: Array<{ value: HttpMethod; label: HttpMethod }> = [
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'PATCH', label: 'PATCH' },
  { value: 'DELETE', label: 'DELETE' },
  { value: 'OPTIONS', label: 'OPTIONS' },
  { value: 'HEAD', label: 'HEAD' },
]

export function AdminPermissionsScreen() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const permissionsQuery = useAdminPermissions(page, 100)
  const mutations = useAdminPermissionMutations()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Permission | null>(null)
  const [name, setName] = useState('')
  const [path, setPath] = useState('/api/v1/')
  const [method, setMethod] = useState<HttpMethod>('GET')
  const [moduleName, setModuleName] = useState('')
  const [description, setDescription] = useState('')
  const [deletingTarget, setDeletingTarget] = useState<Permission | null>(null)

  const rawItems = useMemo(() => permissionsQuery.data?.data ?? [], [permissionsQuery.data])
  const totalPages = permissionsQuery.data?.totalPages ?? 1

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) {
      return rawItems
    }
    return rawItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q),
    )
  }, [rawItems, search])

  const openCreate = () => {
    setEditing(null)
    setName('')
    setPath('/api/v1/')
    setMethod('GET')
    setModuleName('')
    setDescription('')
    setFormOpen(true)
  }

  const openEdit = (item: Permission) => {
    setEditing(item)
    setName(item.name)
    setPath(item.path)
    setMethod(item.method)
    setModuleName(item.module)
    setDescription(item.description)
    setFormOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !path.trim()) {
      return
    }
    const body = {
      name: name.trim(),
      path: path.trim(),
      method,
      module: moduleName.trim().toUpperCase(),
      description: description.trim(),
    }
    try {
      if (editing) {
        await mutations.updateMutation.mutateAsync({ id: editing.id, body })
      } else {
        await mutations.createMutation.mutateAsync(body)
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
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.adminPermissionsTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.adminPermissionsSub}</p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      <div className="relative max-w-[380px]">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.adminSearchPermissions}
          aria-label={t.adminSearchPermissions}
          className="h-[40px] w-full rounded-full border border-border-strong bg-bg pl-9 pr-3.5 text-[13.5px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
        />
      </div>

      <Gate
        isLoading={permissionsQuery.isLoading}
        isError={permissionsQuery.isError}
        error={permissionsQuery.error}
        isEmpty={filteredItems.length === 0}
        onRetry={() => void permissionsQuery.refetch()}
        skeleton={<TableSkeleton rows={8} />}
        emptyState={<EmptyState title={t.adminEmptyTitle} description={t.adminEmptyDesc} />}
      >
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.adminPermissionMethodLabel}</TableHead>
                <TableHead>{t.adminPermissionPathLabel}</TableHead>
                <TableHead>{t.adminPermissionModuleLabel}</TableHead>
                <TableHead>{t.adminPermissionNameLabel}</TableHead>
                <TableHead className="text-right">{t.actionEdit}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-nowrap">
                    <span className="font-mono text-[11.5px] font-semibold uppercase border border-border-strong rounded-[var(--radius-xs)] px-1.5 py-0.5 text-ink">
                      {item.method}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-[13px] text-ink">{item.path}</TableCell>
                  <TableCell className="font-mono text-[12px] uppercase text-ink-muted">
                    {item.module || '—'}
                  </TableCell>
                  <TableCell className="text-[13.5px] text-ink-muted">{item.name}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                        <Pencil className="size-3.5" aria-hidden="true" />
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

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </Gate>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `${t.actionEdit} #${editing.id}` : t.adminPermissionsTitle}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Input
            label={t.adminPermissionNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[140px_1fr]">
            <Select
              label={t.adminPermissionMethodLabel}
              value={method}
              onValueChange={(val) => setMethod(val as HttpMethod)}
              options={HTTP_METHOD_OPTIONS}
            />
            <Input
              label={t.adminPermissionPathLabel}
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder="/api/v1/..."
              required
            />
          </div>
          <Input
            label={t.adminPermissionModuleLabel}
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            placeholder="ORDERS, BRANDS, USERS..."
          />
          <Textarea
            label={t.adminPermissionDescLabel}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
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
