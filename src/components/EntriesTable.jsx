import { useState } from 'react'
import { updateEntry, deleteEntry } from '../utils/firestore'
import PayModal from './PayModal'
import ConfirmDialog from './ConfirmDialog'
import EntryFormModal from './EntryFormModal'
import toast from 'react-hot-toast'

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  )
}

export default function EntriesTable({ entries, selectedDate, pricePerKg }) {
  const [payEntry, setPayEntry] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)

  async function handleToggleDelivery(entry) {
    try {
      await updateEntry(entry.id, { isDelivered: !entry.isDelivered })
      toast.success(entry.isDelivered ? '📦 Delivery हटाइयो' : '✅ Delivered!')
    } catch (err) {
      toast.error('Error: ' + err.message)
    }
  }

  async function handleDelete() {
    try {
      await deleteEntry(deleteTarget.id)
      toast.success('🗑️ Entry हटाइयो')
      setDeleteTarget(null)
    } catch (err) {
      toast.error('Error: ' + err.message)
    }
  }

  if (entries.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon">🐐</span>
        <div className="empty-text">आजको कुनै entry छैन</div>
        <div className="empty-subtext">तलको + बटन थिचेर थप्नुहोस्</div>
      </div>
    )
  }

  return (
    <>
      <div className="entries-table-wrap">
        <table className="entries-table">
          <thead>
            <tr>
              <th>#</th>
              <th>नाम</th>
              <th>Qty (kg)</th>
              <th>जम्मा (रु)</th>
              <th>तिरेको (रु)</th>
              <th>बाँकी (रु)</th>
              <th>Delivered?</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => {
              const due = entry.dueAmount || 0
              const fullyPaid = due <= 0 && entry.isDelivered
              const hasDue = due > 0

              let rowClass = ''
              if (fullyPaid) rowClass = 'row-paid'
              else if (hasDue) rowClass = 'row-due'

              return (
                <tr key={entry.id} className={rowClass}>
                  <td style={{ color: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>{idx + 1}</td>
                  <td>
                    <div className="customer-name" title={entry.customerName}>
                      {entry.customerName}
                    </div>
                  </td>
                  <td style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600 }}>
                    {entry.quantityKg?.toFixed(2)}
                  </td>
                  <td style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600 }}>
                    {(entry.totalAmount || 0).toFixed(0)}
                  </td>
                  <td className="amount-paid" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {(entry.paidAmount || 0).toFixed(0)}
                  </td>
                  <td>
                    <span className={due > 0 ? 'amount-due' : 'amount-paid'} style={{ fontFamily: 'Inter, sans-serif' }}>
                      {due.toFixed(0)}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      className="delivery-toggle"
                      checked={!!entry.isDelivered}
                      onChange={() => handleToggleDelivery(entry)}
                    />
                  </td>
                  <td>
                    <div className="actions-cell">
                      {due > 0 && (
                        <button
                          className="btn btn-success"
                          style={{ fontSize: 11, padding: '4px 8px' }}
                          onClick={() => setPayEntry(entry)}
                        >
                          💳
                        </button>
                      )}
                      <button
                        className="btn-icon"
                        onClick={() => setEditTarget(entry)}
                        title="Edit"
                      >
                        <EditIcon />
                      </button>
                      <button
                        className="btn-icon"
                        style={{ color: '#c0392b' }}
                        onClick={() => setDeleteTarget(entry)}
                        title="Delete"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {payEntry && (
        <PayModal entry={payEntry} onClose={() => setPayEntry(null)} />
      )}

      {editTarget && (
        <EntryFormModal
          selectedDate={selectedDate}
          pricePerKg={pricePerKg}
          editEntry={editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Entry हटाउने?"
          message={`"${deleteTarget.customerName}" को entry हटाउनुहुन्छ? यो कार्य फिर्ता हुँदैन।`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          confirmLabel="हटाउनुहोस्"
          danger
        />
      )}
    </>
  )
}
