import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'
import { Input } from '@/ui/Input'
import { Select } from '@/ui/Select'
import { Textarea } from '@/ui/Textarea'

export interface GenericTranslation {
  id: number
  languageId: string
  name: string
  description: string
}

export interface EntityTranslationsDialogProps {
  open: boolean
  onClose: () => void
  entityTitle: string
  translations: GenericTranslation[]
  languageOptions: Array<{ value: string; label: string }>
  isSaving: boolean
  onCreate: (payload: { languageId: string; name: string; description: string }) => Promise<void>
  onUpdate: (id: number, payload: { languageId: string; name: string; description: string }) => Promise<void>
  onDelete: (id: number) => Promise<void>
}

export function EntityTranslationsDialog({
  open,
  onClose,
  entityTitle,
  translations,
  languageOptions,
  isSaving,
  onCreate,
  onUpdate,
  onDelete,
}: EntityTranslationsDialogProps) {
  const { t } = useI18n()
  const [editing, setEditing] = useState<GenericTranslation | null>(null)
  const [formVisible, setFormVisible] = useState(false)
  const [languageId, setLanguageId] = useState('vi')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const options =
    languageOptions.length > 0
      ? languageOptions
      : [
          { value: 'vi', label: 'Tiếng Việt (vi)' },
          { value: 'en', label: 'English (en)' },
        ]

  const startCreate = () => {
    const used = new Set(translations.map((tr) => tr.languageId))
    const firstAvailable = options.find((opt) => !used.has(opt.value))?.value ?? options[0].value
    setEditing(null)
    setLanguageId(firstAvailable)
    setName('')
    setDescription('')
    setFormVisible(true)
  }

  const startEdit = (item: GenericTranslation) => {
    setEditing(item)
    setLanguageId(item.languageId)
    setName(item.name)
    setDescription(item.description)
    setFormVisible(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      return
    }
    const payload = {
      languageId,
      name: name.trim(),
      description: description.trim(),
    }
    try {
      if (editing) {
        await onUpdate(editing.id, payload)
      } else {
        await onCreate(payload)
      }
      setFormVisible(false)
      setEditing(null)
    } catch {
      // Error toast emitted by caller hook
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        setFormVisible(false)
        setEditing(null)
        onClose()
      }}
      title={`${t.adminTranslationsTitle}: ${entityTitle}`}
      maxWidthClass="max-w-[560px]"
    >
      <div className="flex flex-col gap-4">
        {!formVisible && (
          <div className="flex justify-end">
            <Button variant="secondary" size="sm" onClick={startCreate}>
              <Plus className="size-3.5" aria-hidden="true" />
              <span>{t.actionCreate}</span>
            </Button>
          </div>
        )}

        {formVisible && (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex flex-col gap-3.5 rounded-[var(--radius-md)] border border-border bg-surface p-4"
          >
            <Select
              label={t.adminTranslationLangLabel}
              value={languageId}
              onValueChange={setLanguageId}
              options={options}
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
              rows={3}
            />
            <div className="flex items-center justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setFormVisible(false)}>
                {t.actionCancel}
              </Button>
              <Button type="submit" size="sm" isLoading={isSaving}>
                {t.actionSave}
              </Button>
            </div>
          </form>
        )}

        {translations.length === 0 ? (
          <p className="m-0 py-4 text-center text-[13.5px] text-ink-muted">{t.adminEmptyDesc}</p>
        ) : (
          <div className="divide-y divide-border border-t border-border">
            {translations.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11.5px] font-semibold uppercase text-ink border border-border-strong rounded-[var(--radius-xs)] px-1.5 py-0.5">
                      {item.languageId}
                    </span>
                    <span className="truncate font-semibold text-[14px] text-ink">{item.name}</span>
                  </div>
                  {item.description && (
                    <p className="m-0 mt-1 text-[13px] text-ink-muted">{item.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => startEdit(item)}>
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button variant="row-danger" onClick={() => void onDelete(item.id)}>
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  )
}
