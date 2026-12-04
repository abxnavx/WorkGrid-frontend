import { useEffect, type ReactNode } from 'react'
import { AlertTriangle, X } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  submittingLabel?: string
  variant?: 'danger' | 'warning' | 'primary'
  isSubmitting?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  submittingLabel = 'Processing...',
  variant = 'danger',
  isSubmitting = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, isSubmitting, onCancel])

  if (!isOpen) {
    return null
  }

  const buttonClass =
    variant === 'danger'
      ? 'btn btn-danger'
      : variant === 'warning'
        ? 'btn btn-warning'
        : 'btn wg-btn-primary'

  return (
    <div
      className="wg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wg-confirm-modal-title"
      onClick={() => {
        if (!isSubmitting) {
          onCancel()
        }
      }}
    >
      <div
        className="wg-modal-dialog wg-card-elevated p-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-center gap-2">
            <span
              className={`wg-modal-icon ${
                variant === 'danger'
                  ? 'text-danger bg-danger-subtle'
                  : variant === 'warning'
                    ? 'text-warning-emphasis bg-warning-subtle'
                    : 'text-primary bg-primary-subtle'
              }`}
            >
              <AlertTriangle size={18} aria-hidden="true" />
            </span>
            <h2 id="wg-confirm-modal-title" className="h5 fw-bold mb-0">
              {title}
            </h2>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary border-0"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close confirmation dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="text-muted small mb-4">{message}</div>

        <div className="d-flex justify-content-end gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-3"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`${buttonClass} btn-sm px-3 d-inline-flex align-items-center gap-2`}
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              />
            )}
            <span>{isSubmitting ? submittingLabel : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
