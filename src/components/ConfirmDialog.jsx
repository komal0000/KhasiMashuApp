export default function ConfirmDialog({ title, message, onConfirm, onCancel, confirmLabel = 'हटाउनुहोस्', danger = true }) {
  return (
    <div className="confirm-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="confirm-box">
        <div className="confirm-icon">{danger ? '🗑️' : '❓'}</div>
        <div className="confirm-title">{title}</div>
        <div className="confirm-message">{message}</div>
        <div className="confirm-actions">
          <button className="btn btn-ghost" onClick={onCancel}>रद्द गर्नुहोस्</button>
          <button className={`btn ${danger ? 'btn-primary' : 'btn-success'}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
