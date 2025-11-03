import { useState, useEffect } from 'react'

export const useLocalStorage = (key, initialValue, debounceMs = 0) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Failed to load ${key} from localStorage:`, error)
      return initialValue
    }
  })

  useEffect(() => {
    if (debounceMs > 0) {
      const timeoutId = setTimeout(() => {
        try {
          window.localStorage.setItem(key, JSON.stringify(storedValue))
        } catch (error) {
          console.error(`Failed to save ${key} to localStorage:`, error)
          if (error.name === 'QuotaExceededError') {
            alert('Storage quota exceeded. Please export your data and clear some space.')
          }
        }
      }, debounceMs)
      return () => clearTimeout(timeoutId)
    } else {
      try {
        window.localStorage.setItem(key, JSON.stringify(storedValue))
      } catch (error) {
        console.error(`Failed to save ${key} to localStorage:`, error)
        if (error.name === 'QuotaExceededError') {
          alert('Storage quota exceeded. Please export your data and clear some space.')
        }
      }
    }
  }, [key, storedValue, debounceMs])

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
    } catch (error) {
      console.error(`Failed to set value for ${key}:`, error)
    }
  }

  return [storedValue, setValue]
}

