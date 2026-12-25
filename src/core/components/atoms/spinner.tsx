import { Loader2, type LucideProps } from 'lucide-react'

export function Spinner(props: Omit<LucideProps, 'className' | 'style'>) {
  return <Loader2 {...props} className="shrink-0 animate-spin" />
}
