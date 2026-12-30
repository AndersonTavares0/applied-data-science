import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { useLang } from '../../lib/useLang'
import { cn } from '../../lib/utils'

const hint = {
  en: 'Scroll sideways for more columns',
  pt: 'Role para o lado para ver mais colunas',
}

/**
 * A focusable sideways-scrolling region for a wide table. A column can end exactly at
 * the edge of the box, which looks like the end of the table, so the region says when
 * there is more and fades the side that is cut.
 */
export function ScrollTable({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  const { lang } = useLang()
  const region = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [atEnd, setAtEnd] = useState(true)

  const measure = useCallback(() => {
    const box = region.current
    if (!box) return
    const hidden = box.scrollWidth - box.clientWidth
    setOverflows(hidden > 1)
    setAtEnd(box.scrollLeft >= hidden - 1)
  }, [])

  // Layout effect: the hint is placed before the first paint, so it moves nothing.
  useLayoutEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    if (region.current) observer.observe(region.current)
    return () => observer.disconnect()
  }, [measure])

  return (
    <div className={className}>
      {overflows ? (
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-ink-soft" aria-hidden="true">
          {hint[lang]}
          <ArrowRight className="h-3.5 w-3.5" />
        </p>
      ) : null}
      <div className="relative">
        <div
          ref={region}
          onScroll={measure}
          className="overflow-x-auto overscroll-x-contain pb-2"
          tabIndex={0}
          role="region"
          aria-label={label}
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-surface to-transparent',
            atEnd && 'hidden',
          )}
        />
      </div>
    </div>
  )
}
