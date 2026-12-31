import { useEffect, useRef, useState } from 'react'

/**
 * Class for a drawing that plays once, when someone is looking. Out of sight it is complete, so a
 * capture of the whole page never shows an empty figure. It goes back to its start just before
 * coming on screen (`s-near`) and plays when it is well inside (`s-seen`).
 */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [state, setState] = useState('')
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const near = new IntersectionObserver(
      ([entry]) => setState((now) => (now === ' s-seen' ? now : entry.isIntersecting ? ' s-near' : '')),
      { rootMargin: '160px 0px' },
    )
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState(' s-seen')
        near.disconnect()
        seen.disconnect()
      },
      { rootMargin: '0px', threshold: 0.01 },
    )
    near.observe(node)
    seen.observe(node)
    return () => {
      near.disconnect()
      seen.disconnect()
    }
  }, [])
  return { ref, state }
}
