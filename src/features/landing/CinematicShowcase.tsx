import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { Category } from '@/contracts/catalog.contract'
import { cn } from '@/lib/cn'
import { HERO_EDITORIAL_BANNER } from '@/lib/media'
import { ROUTES } from '@/lib/routes'

export interface CinematicShowcaseProps {
  rootCategories: Category[]
}

interface ShowcaseChapter {
  id: string
  image: string
  fallbackImage: string
  title: string
  subtitle: string
  ctaTo: string
}

export function CinematicShowcase({ rootCategories }: CinematicShowcaseProps) {
  const { t } = useI18n()
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})

  const chapters = useMemo<ShowcaseChapter[]>(() => {
    const findCatLink = (pattern: RegExp) => {
      const hit = rootCategories.find((c) => pattern.test(c.name))
      return hit ? `${ROUTES.products}?categories=${hit.id}` : ROUTES.products
    }

    return [
      {
        id: 'tech',
        image: '/images/editorial/showcase-tech.jpg',
        fallbackImage: HERO_EDITORIAL_BANNER,
        title: t.showcaseChapter1Title,
        subtitle: t.showcaseChapter1Sub,
        ctaTo: findCatLink(/dien tu|electronic/i),
      },
      {
        id: 'audio',
        image: '/images/editorial/showcase-audio.jpg',
        fallbackImage: '/images/studio/sony.jpg',
        title: t.showcaseChapter2Title,
        subtitle: t.showcaseChapter2Sub,
        ctaTo: `${ROUTES.products}?name=Sony`,
      },
      {
        id: 'fashion',
        image: '/images/editorial/showcase-fashion.jpg',
        fallbackImage: '/images/studio/af1-white.jpg',
        title: t.showcaseChapter3Title,
        subtitle: t.showcaseChapter3Sub,
        ctaTo: findCatLink(/thoi trang|fashion/i),
      },
    ]
  }, [rootCategories, t])

  useEffect(() => {
    if (paused) return
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % chapters.length)
    }, 6200)
    return () => window.clearInterval(timer)
  }, [paused, chapters.length])

  const activeChapter = chapters[activeIdx] ?? chapters[0]

  return (
    <section
      id="showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-[min(76vh,680px)] min-h-[460px] w-full overflow-hidden bg-[#161618]"
    >
      {/* Layered Full-Bleed Architectural Frames with Horizontal clip-path Curtain Wipe */}
      {chapters.map((chapter, idx) => {
        const revealed = idx <= activeIdx
        const src = brokenImages[chapter.id] ? chapter.fallbackImage : chapter.image
        return (
          <figure
            key={chapter.id}
            aria-hidden={idx !== activeIdx}
            className="showcase-curtain absolute inset-0 m-0"
            style={{
              zIndex: idx + 1,
              clipPath: idx === 0 || revealed ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)',
            }}
          >
            <img
              src={src}
              alt={chapter.title}
              loading={idx === 0 ? 'eager' : 'lazy'}
              onError={() =>
                setBrokenImages((prev) => ({ ...prev, [chapter.id]: true }))
              }
              className="size-full object-cover object-center"
            />
          </figure>
        )
      })}

      {/* Directional Bottom-Left Editorial Scrim (ensures crisp AA contrast over concrete) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 72% 78% at 14% 88%, rgba(10, 10, 12, 0.62) 0%, transparent 72%), linear-gradient(180deg, transparent 22%, rgba(12, 12, 14, 0.34) 58%, rgba(12, 12, 14, 0.84) 100%)',
        }}
      />

      {/* Bottom HUD Overlay: Massive Caption Left + Frosted Capsule Tabs Right */}
      <div className="absolute inset-x-0 bottom-0 z-20 mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 pb-8 sm:px-6 sm:pb-12 md:flex-row md:items-end">
        <div key={activeChapter.id} className="showcase-caption-swap max-w-[400px]">
          <h2 className="m-0 text-[clamp(30px,4.5vw,56px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-balance text-white">
            {activeChapter.title}
          </h2>
          <p className="mt-3 mb-0 max-w-[36ch] text-[15px] sm:text-[16px] leading-relaxed text-white/88">
            {activeChapter.subtitle}
          </p>
          <Link
            to={activeChapter.ctaTo}
            className="mt-5 inline-flex items-center gap-1.5 border-b border-white/60 pb-1 text-[14px] font-semibold text-white transition-[opacity,border-color] duration-150 hover:border-white hover:opacity-90"
          >
            <span>{t.showcaseExploreChapter}</span>
            <ArrowUpRight className="size-4 stroke-[1.75]" aria-hidden="true" />
          </Link>
        </div>

        {/* Expanding Capsule Tab Indicator (Material Flask signature control) */}
        <div
          role="tablist"
          aria-label="Showcase chapters"
          className="inline-flex items-center gap-2 rounded-full bg-[#141416]/70 px-3.5 py-2.5 backdrop-blur-md"
        >
          {chapters.map((chapter, idx) => {
            const isSelected = idx === activeIdx
            return (
              <button
                key={chapter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={chapter.title}
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  'h-[6px] rounded-full transition-[width,background-color] duration-300 ease-[var(--ease-out)] cursor-pointer',
                  isSelected ? 'w-11 bg-white' : 'w-6 bg-white/35 hover:bg-white/60',
                )}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
