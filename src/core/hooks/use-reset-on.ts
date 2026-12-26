import { useState } from 'react'

export function useResetOn(scope: string, reset: () => void) {
  const [seen, setSeen] = useState(scope)
  if (seen === scope) return
  setSeen(scope)
  reset()
}
