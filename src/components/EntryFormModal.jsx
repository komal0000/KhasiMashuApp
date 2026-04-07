import { useState, useEffect } from 'react'
import { addEntry, updateEntry } from '../utils/firestore'
import { formatBSDateFull } from '../utils/nepaliDate'
import toast from 'react-hot-toast'

export default function EntryFormModal({ selectedDate, pricePerKg, editEntry, onClose }) {
  const isEdit = !!editEntry

  const [customerName, setCustomerName] = useState(editEntry?.customerName || '')
  const [quantityKg, setQuantityKg] = useState(editEntry?.quantityKg || '')
  const [paidAmount, setPaidAmount] = useState(editEntry?.paidAmount ?? '')
  const [saving, setSaving] = useState(false)

  const qty = parseFloat(quantityKg) || 0
  const totalAmount = qty * pricePerKg
  const paid = parseFloat(paidAmount) || 0
  const dueAmount = totalAmount - paid

  async function handleSubmit(e) {
    e.preventDefault()
    if (!customerName.trim()) { toast.error('कृपया नाम लेख्नुहोस्'); return }
    if (qty <= 0) { toast.error('कृपया परिमाण लेख्नुहोस्'); return }
    if (paid < 0) { toast.error('तिरेको रकम ० भन्दा कम हुन सक्दैन'); return }

    setSaving(true)
    try {
      const entryData = {
        date_ad: selectedDate.adString,
        date_bs: selectedDate.bsString,
        customerName: customerName.trim(),
        quantityKg: qty,
        totalAmount,
        paidAmount: paid,
        dueAmount,
        isDelivered: editEntry?.isDelivered || false,
        payments: editEntry?.payments || []
      }

      if (isEdit) {
        await updateEntry(editEntry.id, entryData)
        toast.success('✏️ Entry अपडेट भयो!')
      } else {
        await addEntry(entryData)
        toast.success('✅ Entry थपियो!')
      }
      onClose()
    } catch (err) {
      console.error(err)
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
            <h2>{isEdit ? '✏️ Entry सम्पादन' : '➕ नयाँ Entry'}</h2>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2, fontFamily: 'Inter, sans-serif' }}>
              {formatBSDateFull(selectedDate.year, selectedDate.month, selectedDate.day)}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <span className="label-ne">ग्राहकको नाम</span>
                <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 6 }}>Customer Name</span>
              </label>
              <input
                className="form-input"
                type="text"
                placeholder="नाम लेख्नुहोस्..."
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span className="label-ne">परिमाण (kg)</span>
                <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 6 }}>Quantity in kg</span>
              </label>
              <input
                className="form-input"
                type="number"
                step="0.1"
                min="0"
                placeholder="0.0"
                value={quantityKg}
                onChange={e => setQuantityKg(e.target.value)}
                required
              />
            </div>

            <div className="calc-row" style={{ marginBottom: 16 }}>
              <div className="calc-display">
                <div className="label">जम्मा रकम / Total</div>
                <div className="value">रु {totalAmount.toFixed(2)}</div>
              </div>
              <div className="calc-display">
                <div className="label">@ मूल्य / Price</div>
                <div className="value" style={{ fontSize: 15, color: '#e67e22' }}>रु {pricePerKg}/kg</div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <span className="label-ne">तिरेको रकम</span>
                <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 6 }}>Paid Amount (रु)</span>
              </label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0"
                placeholder="0"
                value={paidAmount}
                onChange={e => setPaidAmount(e.target.value)}
              />
            </div>

            <div className="calc-row" style={{ marginBottom: 20 }}>
              <div className="calc-display">
                <div className="label">तिरेको / Paid</div>
                <div className="value green">रु {paid.toFixed(2)}</div>
              </div>
              <div className="calc-display">
                <div className="label">बाँकी / Due</div>
                <div className={`value ${dueAmount > 0 ? '' : 'green'}`}>
                  रु {dueAmount.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
                रद्द गर्नुहोस्
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? '⏳ सुरक्षित...' : isEdit ? '✏️ अपडेट गर्नुहोस्' : '✅ थप्नुहोस्'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
