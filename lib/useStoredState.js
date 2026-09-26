import { useEffect, useState } from 'react'

// useState that is saved in this browser's localStorage. Storage can be
// unavailable (private windows, blocked site data), so every access is guarded
// and the app keeps working in memory.
export default function useStoredState(key, initialValue) {
  const [value, setValue] = useState(initialValue)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key)
      if (saved !== null) setValue(JSON.parse(saved))
    } catch {}
    setLoaded(true)
  }, [key])

  useEffect(() => {
    if (!loaded) return
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value, loaded])

  return [value, setValue]
}
