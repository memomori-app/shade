import { useState } from 'react'

export function useHeldWhileClosed<T>(open: boolean, value: T): T {
  const [held, setHeld] = useState(value)
  if (open && held !== value) setHeld(value)
  return open ? value : held
}
