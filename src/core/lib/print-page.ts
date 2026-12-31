import { within } from '@memomori-app/shade/core/lib/within'

const PAGE_WIDTH = 794
const PAGE_HEIGHT = 1123
const MARGIN = 68

export const PRINT_WIDTH = PAGE_WIDTH - 2 * MARGIN
export const PRINT_PIXEL_WIDTH = Math.round(PRINT_WIDTH * 2.5)
export const PRINT_JPEG_QUALITY = 0.9
export const WHOLE_PAGE_ATTR = 'data-whole-page'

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
[${WHOLE_PAGE_ATTR}] {
  max-height: 82vh !important;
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
  const opened = settled(frame)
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
      await shrinkImages(page.body)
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

const COMPACT_IMAGE_RE = /\.(jpe?g|png|gif|svg)$/i
const BULKY_TYPES = ['image/webp', 'image/avif']

async function shrinkImages(root: HTMLElement) {
  const images = root.querySelectorAll('img').values()
  const shrinkInTurn = async () => {
    for (const img of images) await shrinkImage(img)
  }
  // A decoded photo takes tens of megabytes, so only a few are open at once.
  await Promise.all([shrinkInTurn(), shrinkInTurn(), shrinkInTurn()])
}

// A PDF holds JPEG as it is, but stores WebP and AVIF pixel by pixel, at ten times the size.
async function shrinkImage(img: HTMLImageElement) {
  if (!img.ownerDocument.defaultView) return
  if (!/^(https?|blob):/.test(img.src) || img.naturalWidth === 0) return
  if (COMPACT_IMAGE_RE.test(new URL(img.src).pathname)) return
  const request = new AbortController()
  const timer = setTimeout(() => request.abort(), WAIT_MS)
  try {
    const response = await fetch(img.src, { signal: request.signal })
    if (!BULKY_TYPES.includes(response.headers.get('content-type') ?? ''))
      return request.abort()
    img.src = await jpegOf(await response.blob())
    await img.decode()
  } catch (error) {
    console.warn('Could not shrink an image for the PDF', error)
  } finally {
    clearTimeout(timer)
  }
}

async function jpegOf(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, PRINT_PIXEL_WIDTH / bitmap.width)
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')!
  // Paper is white, and JPEG has no transparency.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', PRINT_JPEG_QUALITY)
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

// Paper cannot scroll sideways.
function shrinkWideParts(root: HTMLElement) {
  const view = root.ownerDocument.defaultView!
  const zooms = new Map<HTMLElement, number>()
  for (const part of root.querySelectorAll<HTMLElement>('*')) {
    const room = part.parentElement!.clientWidth
    const wide = part.scrollWidth
    if (room === 0 || wide <= room + 1) continue
    const scrolls = /auto|scroll/.test(view.getComputedStyle(part).overflowX)
    if (scrolls || part.localName === 'table')
      zooms.set(part, Math.max(room / wide, MIN_ZOOM))
  }
  // Once a wide part fits, the scroller around it fits too.
  for (const [part, zoom] of zooms)
    if (
      ![...zooms.keys()].some((other) => other !== part && part.contains(other))
    )
      part.style.zoom = String(zoom)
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
