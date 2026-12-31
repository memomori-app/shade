import { useLinkProps } from '@tanstack/react-router'

export function splitHref(href: string) {
  const [to, hash] = href.split('#')
  return { to, hash }
}

export function useLink(href: string) {
  return useLinkProps({ ...splitHref(href), activeOptions: { exact: true } })
}
