import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import { uploadAvatarImage, uploadImagesDirect } from '@/features/profile/media.api'
import { normalizeApiError } from '@/lib/api'
import { resolveProductImage } from '@/lib/media'
import { Button } from '@/ui/Button'
import { Input } from '@/ui/Input'

export interface ProductImagesUploaderProps {
  images: string[]
  onChange: (nextImages: string[]) => void
  maxImages?: number
}

export function ProductImagesUploader({ images, onChange, maxImages = 20 }: ProductImagesUploaderProps) {
  const { lang, t } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [urlDraft, setUrlDraft] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return
    }
    const available = maxImages - images.length
    if (available <= 0) {
      return
    }
    const batch = Array.from(files).slice(0, available)
    setIsUploading(true)
    try {
      let uploadedUrls: string[] = []
      if (batch.length === 1) {
        const url = await uploadAvatarImage(batch[0])
        uploadedUrls = [url]
      } else {
        try {
          const uploaded = await uploadImagesDirect(batch)
          uploadedUrls = uploaded.map((entry) => entry.url).filter(Boolean)
        } catch {
          const results = await Promise.all(batch.map((file) => uploadAvatarImage(file)))
          uploadedUrls = results.filter(Boolean)
        }
      }
      if (uploadedUrls.length > 0) {
        onChange([...images, ...uploadedUrls].slice(0, maxImages))
      }
    } catch (err) {
      toast.error(normalizeApiError(err, lang).message)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleAddUrl = () => {
    const trimmed = urlDraft.trim()
    if (!trimmed || images.length >= maxImages) {
      return
    }
    onChange([...images, trimmed])
    setUrlDraft('')
  }

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= images.length) {
      return
    }
    const next = [...images]
    const [picked] = next.splice(index, 1)
    next.splice(target, 0, picked)
    onChange(next)
  }

  const removeImage = (index: number) => {
    onChange(images.filter((_, idx) => idx !== index))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => void handleFilesSelected(e.target.files)}
        />
        <Button
          variant="secondary"
          size="sm"
          isLoading={isUploading}
          disabled={images.length >= maxImages}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="size-3.5" aria-hidden="true" />
          <span>{t.sellerImagesUploadBtn}</span>
        </Button>

        <div className="flex flex-1 min-w-[220px] items-center gap-2">
          <div className="flex-1">
            <Input
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://... hoặc /images/studio/..."
              aria-label="Image URL"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddUrl()
                }
              }}
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={!urlDraft.trim() || images.length >= maxImages}
            onClick={handleAddUrl}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>URL</span>
          </Button>
        </div>
      </div>

      <p className="m-0 text-[12.5px] text-ink-muted">{t.sellerImagesHint}</p>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {images.map((src, index) => (
            <div key={`${src}-${index}`} className="flex flex-col gap-1.5">
              <div className="studio-media aspect-square rounded-[var(--radius-sm)] border border-border">
                <img src={resolveProductImage(src)} alt={`Product ${index + 1}`} loading="lazy" />
              </div>
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    aria-label="Move left"
                    className="inline-flex size-7 items-center justify-center rounded-[var(--radius-xs)] border border-border text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    aria-label="Move right"
                    className="inline-flex size-7 items-center justify-center rounded-[var(--radius-xs)] border border-border text-ink-muted hover:text-ink disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={t.remove}
                  className="inline-flex size-7 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:text-danger cursor-pointer"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
