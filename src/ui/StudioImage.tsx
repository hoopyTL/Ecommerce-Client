import { useEffect, useState, type ImgHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { resolveProductImage, resolveStudioFallback } from '@/lib/media'

export interface StudioImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null | undefined
  hint?: string
  wrapperClassName?: string
}

export function StudioImage({ src, hint, alt = '', wrapperClassName, className, ...rest }: StudioImageProps) {
  const resolved = resolveProductImage(src, hint)
  const [imgSrc, setImgSrc] = useState(resolved)

  useEffect(() => {
    setImgSrc(resolveProductImage(src, hint))
  }, [src, hint])

  return (
    <div className={cn('studio-media', wrapperClassName)}>
      <img
        src={imgSrc}
        alt={alt}
        loading="lazy"
        onError={() => {
          const fallback = resolveStudioFallback(hint)
          if (imgSrc !== fallback) {
            setImgSrc(fallback)
          }
        }}
        className={cn('size-full object-cover', className)}
        {...rest}
      />
    </div>
  )
}
