import { useEffect } from 'react'

export const useKeyboardShortcut = (key, callback, options = {}) => {
  const { ctrlKey = false, shiftKey = false, altKey = false, metaKey = false, enabled = true } = options

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event) => {
      if (
        event.key === key &&
        event.ctrlKey === ctrlKey &&
        event.shiftKey === shiftKey &&
        event.altKey === altKey &&
        event.metaKey === metaKey
      ) {
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
          return
        }
        event.preventDefault()
        callback(event)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, callback, ctrlKey, shiftKey, altKey, metaKey, enabled])
}

