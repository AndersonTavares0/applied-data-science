import { useCallback, useState } from 'react'

/** A boolean preference kept in localStorage; storage can throw (private mode), so it is optional. */
export function usePref(key: string, initial = false): [boolean, (value: boolean) => void] {
  const [value, setValue] = useState<boolean>(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored === null ? initial : stored === '1'
    } catch {
      return initial
    }
  })
  const set = useCallback(
    (next: boolean) => {
      setValue(next)
      try {
        window.localStorage.setItem(key, next ? '1' : '0')
      } catch {
        /* the preference just won't persist */
      }
    },
    [key],
  )
  return [value, set]
}
