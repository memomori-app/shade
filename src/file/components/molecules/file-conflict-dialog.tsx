import { Button } from '@memomori-app/shade/core/components/atoms/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'

type FileConflictDialogProps = {
  open: boolean
  names: string[]
  title: string
  description: string
  cancelLabel: string
  pending?: boolean
  onChoose: (choice: 'rename' | 'replace' | null) => void
  onSkip?: () => void
}

export function FileConflictDialog({
  open,
  names,
  title,
  description,
  cancelLabel,
  pending,
  onChoose,
  onSkip,
}: FileConflictDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open && !pending) onChoose(null)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <ul className="max-h-48 overflow-auto text-sm break-all">
          {names.map((name, index) => (
            <li key={index}>{name}</li>
          ))}
        </ul>
        <DialogFooter>
          <Button
            variant="ghost"
            disabled={pending}
            onClick={() => onChoose(null)}
          >
            {cancelLabel}
          </Button>
          {onSkip && (
            <Button variant="outline" disabled={pending} onClick={onSkip}>
              Skip
            </Button>
          )}
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => onChoose('rename')}
          >
            Keep both
          </Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => onChoose('replace')}
          >
            Replace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
