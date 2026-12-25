import { useState } from 'react'

type ConfirmRequest<T> = { target: T; pending: boolean }

export function useConfirmAction<T>(
  action: (target: T) => Promise<unknown> | unknown,
) {
  const [request, setRequest] = useState<ConfirmRequest<T> | null>(null)

  async function confirm() {
    if (!request || request.pending) return
    const running = { target: request.target, pending: true }
    setRequest(running)
    try {
      await action(running.target)
      setRequest((current) => (current === running ? null : current))
    } catch {
      setRequest((current) =>
        current === running
          ? { target: running.target, pending: false }
          : current,
      )
    }
  }

  return {
    target: request?.target,
    ask: (target: T) => setRequest({ target, pending: false }),
    dialog: {
      open: request !== null,
      pending: request?.pending ?? false,
      onClose: () => setRequest(null),
      onConfirm: confirm,
    },
  }
}
