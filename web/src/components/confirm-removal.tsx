import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from './ui/button'

export function ConfirmRemoval({
  title,
  description,
  confirm,
  busy,
  error,
  onClose,
  onConfirm,
}: {
  title: string
  description: string
  confirm: string
  busy: boolean
  error: string
  onClose: () => void
  onConfirm: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog
      className="book-dialog"
      aria-labelledby="removal-title"
      aria-describedby="removal-description"
      ref={dialog}
      onCancel={(event) => {
        if (busy) event.preventDefault()
      }}
      onClose={onClose}
    >
      <header className="flex items-center justify-between">
        <h2 id="removal-title" className="text-xl font-medium">
          {title}
        </h2>
        <Button
          variant="ghost"
          aria-label="关闭"
          disabled={busy}
          onClick={onClose}
          className="w-11 px-3"
        >
          <X />
        </Button>
      </header>
      <p id="removal-description" className="my-4 text-muted-foreground">
        {description}
      </p>
      {error && (
        <p role="alert" className="mb-4 text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="outline" disabled={busy} onClick={onClose}>
          取消
        </Button>
        <Button variant="destructive" disabled={busy} onClick={onConfirm}>
          {confirm}
        </Button>
      </div>
    </dialog>
  )
}
