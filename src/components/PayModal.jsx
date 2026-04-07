import { useState } from 'react'
import { updateEntry } from '../utils/firestore'
import toast from 'react-hot-toast'

export default function PayModal({ entry, onClose }) {
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)

  const remaining = entry.dueAmount || 0

  async function handlePay(e) {
    e.preventDefault()
    const payAmt = parseFloat(amount)
    if (!payAmt || payAmt <= 0) { toast.error('कृपया रकम लेख्नुहोस्'); return }
    if (payAmt > remaining + 0.01) { toast.error(`बाँकी रकम भन्दा बढी तिर्न सकिँदैन (रु ${remaining.toFixed(2)})`); return }

    setSaving(true)
    try {
      const newPayment = { amount: payAmt, timestamp: new Date().toISOString() }
      const payments = [...(entry.payments || []), newPayment]
      const newPaid = (entry.paidAmount || 0) + payAmt
      const newDue = (entry.totalAmount || 0) - newPaid

      await updateEntry(entry.id, {
        paidAmount: newPaid,
        dueAmount: Math.max(0, newDue),
        payments
      })
      toast.success(`✅ रु ${payAmt.toFixed(2)} भुक्तान भयो!`)
      onClose()
    } catch (err) {
      toast.error('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2>💳 भुक्तानी गर्नुहोस्</h2>
            <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{entry.customerName}</div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="calc-row" style={{ marginBottom: 16 }}>
            <div className="calc-display">
              <div className="label">जम्मा / Total</div>
              <div className="value" style={{ fontSize: 16 }}>रु {(entry.totalAmount || 0).toFixed(2)}</div>
            </div>
            <div className="calc-display">
              <div className="label">बाँकी / Due</div>
              <div className="value">रु {remaining.toFixed(2)}</div>
            </div>
          </div>

          <form onSubmit={handlePay}>
            <div className="form-group">
              <label className="form-label">
                <span className="label-ne">भुक्तानी रकम</span>
                <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 6 }}>Payment Amount (रु)</span>
              </label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0.01"
                max={remaining}
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                autoFocus
                required
              />
              <div style={{ marginTop: 6, display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: 12, padding: '4px 10px' }}
                  onClick={() => setAmount(String(remaining.toFixed(2)))}
                >
                  सबै तिर्नुस् (रु {remaining.toFixed(2)})
                </button>
              </div>
            </div>

            {entry.payments && entry.payments.length > 0 && (
              <div className="payment-history">
                <div className="section-title" style={{ marginBottom: 8 }}>भुक्तानी इतिहास / Payment History</div>
                {entry.payments.map((p, i) => (
                  <div key={i} className="payment-history-item">
                    <span style={{ color: '#4b5563', fontFamily: 'Inter, sans-serif', fontSize: 12 }}>
                      {new Date(p.timestamp).toLocaleString('ne-NP', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                    <span style={{ color: '#1e8449', fontWeight: 700 }}>रु {p.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
                रद्द
              </button>
              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? '⏳...' : '✅ भुक्तानी गर्नुहोस्'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
