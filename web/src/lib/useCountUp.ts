import { useEffect, useState } from 'react'

/** Eases a number from 0 to `target`. Returns `target` at once under reduced motion. */
export function useCountUp(target: number, durationMs = 1600): number {
  const [value, setValue] = useState(0)

  useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (still) {
      setValue(target)
      return
    }
    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const x = Math.min(1, (now - start) / durationMs)
      setValue(target * (1 - Math.pow(1 - x, 3)))
      if (x < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])

  return value
}
