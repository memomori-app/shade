export function titleWhenCut({
  currentTarget: element,
}: {
  currentTarget: HTMLElement
}) {
  if (element.scrollWidth > element.clientWidth)
    element.title = element.textContent ?? ''
  else element.removeAttribute('title')
}
