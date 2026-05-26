import { Modal } from '@/components/ui/Modal'
import { cn } from '@/utils/cn'

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) {
  const confirmStyles = {
    danger: 'gradient-reddit text-white',
    warning: 'bg-warning/20 text-warning border border-warning/40',
    primary: 'gradient-reddit text-white',
  }

  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      {message && <p className="text-sm text-pulse-silver">{message}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-lg border border-pulse-border px-4 py-2 text-sm font-medium text-pulse-silver hover:bg-pulse-muted disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={cn(
            'rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50',
            confirmStyles[variant],
          )}
        >
          {loading ? 'Processing…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
