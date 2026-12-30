import type { FromPage, ToPage } from '@memomori-app/shade/editor-page/protocol'

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void }
    shadeEditor?: { receive: (message: ToPage) => void }
  }
}

export function send(message: FromPage) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(message))
}
