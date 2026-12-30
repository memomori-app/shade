import { createContext } from 'react'

export const FieldContext = createContext<{
  label?: string
  hint?: string
  invalid: boolean
}>({ invalid: false })
