const PAGE_WIDTH = 794
const PAGE_HEIGHT = 1123
const MARGIN = 68

export const PRINT_WIDTH = PAGE_WIDTH - 2 * MARGIN

const WAIT_MS = 30_000
const KEEP_MS = 60_000
const MIN_ZOOM = 0.5

const PAGE_CSS = `
@page {
  margin: ${MARGIN}px;
  @top-left { content: ''; }
  @top-center { content: ''; }
  @top-right { content: ''; }
  @bottom-right {
    content: counter(page) ' / ' counter(pages);
    color: #737373;
    font: 11px system-ui, sans-serif;
  }
}
html, body {
  margin: 0;
  background: #fff !important;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
`

export type PrintPage = {
  body: HTMLElement
  prepare: () => Promise<void>
  print: () => Promise<void>
  remove: () => void
}

export async function openPrintPage(title: string): Promise<PrintPage> {
  const frame = document.createElement('iframe')
  frame.title = title
  frame.tabIndex = -1
  frame.ariaHidden = 'true'
  Object.assign(frame.style, {
    position: 'fixed',
    top: '0',
    left: '-10000px',
    width: `${PRINT_WIDTH}px`,
    height: `${PAGE_HEIGHT - 2 * MARGIN}px`,
    border: '0',
  })
  // Without a doctype the page would print in quirks mode.
  frame.srcdoc = '<!doctype html><html><head></head><body></body></html>'
  const opened = new Promise((resolve) =>
    frame.addEventListener('load', resolve, { once: true }),
  )
  document.body.append(frame)
  await opened

  const page = frame.contentDocument!
  copyRoot(page.documentElement)
  page.title = title
  const styled = copyStyles(page)

  return {
    body: page.body,
    prepare: async () => {
      await within(WAIT_MS, styled)
      await within(WAIT_MS, loadImages(page.body))
      await within(WAIT_MS, page.fonts.ready)
      openDetails(page.body)
      keepNumbersWhole(page.body)
      shrinkWideParts(page.body)
    },
    print: () => printFrame(frame, title),
    remove: () => frame.remove(),
  }
}

function copyRoot(root: HTMLElement) {
  for (const { name, value } of document.documentElement.attributes)
    root.setAttribute(name, value)
  root.classList.add('print-page')
  root.dataset.theme = 'light'
  root.style.colorScheme = 'light'
}

function copyStyles(page: Document): Promise<unknown> {
  const loads: Promise<unknown>[] = []
  for (const sheet of document.querySelectorAll<HTMLElement>(
    'link[rel~="stylesheet"], style',
  )) {
    const copy = page.importNode(sheet, true)
    if (copy.matches('link')) loads.push(settled(copy))
    page.head.append(copy)
  }
  const own = page.createElement('style')
  own.textContent = PAGE_CSS
  page.head.append(own)
  return Promise.all(loads)
}

function settled(element: Element): Promise<unknown> {
  return new Promise((resolve) => {
    element.addEventListener('load', resolve, { once: true })
    element.addEventListener('error', resolve, { once: true })
  })
}

function loadImages(root: HTMLElement): Promise<unknown> {
  return Promise.all(
    [...root.querySelectorAll('img')].map((img) => {
      img.loading = 'eager'
      return img.complete ? undefined : settled(img)
    }),
  )
}

function within(ms: number, work: Promise<unknown>): Promise<unknown> {
  return Promise.race([work, new Promise((resolve) => setTimeout(resolve, ms))])
}

function openDetails(root: HTMLElement) {
  for (const details of root.querySelectorAll('details')) {
    details.removeAttribute('name')
    details.open = true
  }
}

// A date such as 2026-12-31 may break at its hyphens.
function keepNumbersWhole(root: HTMLElement) {
  for (const cell of root.querySelectorAll('td'))
    if (/^[\d\s.,:/%+-]{1,24}$/.test(cell.textContent))
      cell.style.whiteSpace = 'nowrap'
}

function shrinkWideParts(root: HTMLElement) {
  for (const part of root.querySelectorAll<HTMLElement>(
    'table, .katex-display',
  )) {
    if (part.parentElement?.closest('table')) continue
    const room = part.parentElement!.clientWidth
    const wide = part.scrollWidth
    if (room === 0 || wide <= room + 1) continue
    part.style.zoom = String(Math.max(room / wide, MIN_ZOOM))
  }
}

async function printFrame(frame: HTMLIFrameElement, title: string) {
  const view = frame.contentWindow!
  const { title: shown } = document
  // Browsers name the PDF after the page that holds the frame, not the frame.
  document.title = title
  const closed = new Promise((resolve) =>
    view.addEventListener('afterprint', resolve, { once: true }),
  )
  try {
    view.focus()
    view.print()
    await within(KEEP_MS, closed)
  } finally {
    document.title = shown
  }
  // Safari still reads the frame after it reports the print as done.
  setTimeout(() => frame.remove(), KEEP_MS)
}
