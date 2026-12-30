export function imageOf(width: number, height: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 640 400"><rect width="640" height="400" fill="#e0f2fe"/><circle cx="480" cy="110" r="50" fill="#fbbf24"/><path d="M0 400 L220 170 L380 330 L480 240 L640 400 Z" fill="#0369a1"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
