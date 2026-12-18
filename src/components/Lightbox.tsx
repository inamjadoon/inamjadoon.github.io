import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from './Icon'

export type LightboxImage = { src: string; caption: string; alt: string }

/**
 * Full-screen image viewer on the native <dialog> element (Esc closes, focus is trapped).
 * Arrow keys / buttons move between images.
 * Usage: const lb = useLightbox(images); ... onClick={() => lb.open(i)} ... {lb.dialog}
 */
export function useLightbox(images: LightboxImage[]) {
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const n = images.length

  const open = useCallback((i: number) => {
    setIndex(i)
    ref.current?.showModal()
  }, [])
  const step = useCallback((d: number) => setIndex((i) => (i + d + n) % n), [n])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    el.addEventListener('keydown', onKey)
    return () => el.removeEventListener('keydown', onKey)
  }, [step])

  const img = images[index]
  const dialog = (
    <dialog
      ref={ref}
      aria-label="Image viewer"
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto max-h-[94vh] w-[min(96vw,1280px)] overflow-visible bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      {img && (
        <figure className="flex flex-col items-center gap-3">
          <img src={img.src} alt={img.alt} className="max-h-[80vh] w-auto max-w-full rounded-xl border border-white/10 object-contain shadow-2xl" />
          <figcaption className="flex w-full flex-wrap items-center justify-between gap-3 text-sm text-white/85">
            <span className="min-w-0 flex-1">{img.caption}</span>
            <span className="flex items-center gap-2">
              {n > 1 && (
                <>
                  <span className="font-mono text-xs text-white/60">
                    {index + 1} / {n}
                  </span>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="grid size-9 place-items-center rounded-full border border-white/25 transition hover:bg-white/10">
                    <Icon name="back" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next image" className="grid size-9 place-items-center rounded-full border border-white/25 transition hover:bg-white/10">
                    <Icon name="arrow" />
                  </button>
                </>
              )}
              <button type="button" onClick={() => ref.current?.close()} aria-label="Close image viewer" className="grid size-9 place-items-center rounded-full border border-white/25 transition hover:bg-white/10">
                <Icon name="close" />
              </button>
            </span>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
  return { open, dialog }
}

/** Grid of screenshots (mixed sizes are fine) that open in the lightbox. */
export function Gallery({ images, offset = 0, onOpen }: { images: LightboxImage[]; offset?: number; onOpen: (i: number) => void }) {
  return (
    <ul className="columns-1 gap-4 sm:columns-2 [&>li]:mb-4">
      {images.map((img, i) => (
        <li key={img.src} className="break-inside-avoid">
          <button
            type="button"
            onClick={() => onOpen(i + offset)}
            className="group block w-full overflow-hidden rounded-xl border border-line bg-card text-left transition hover:border-accent/60"
            aria-label={`Enlarge: ${img.caption || img.alt}`}
          >
            <img src={img.src} alt={img.alt} loading="lazy" decoding="async" className="w-full transition duration-500 group-hover:scale-[1.02]" />
            {img.caption && <span className="block border-t border-line px-3.5 py-2.5 text-sm text-muted">{img.caption}</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}
