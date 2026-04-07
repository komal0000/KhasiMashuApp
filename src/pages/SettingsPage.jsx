import { useState } from 'react'
import { saveSettings } from '../utils/firestore'
import toast from 'react-hot-toast'

export default function SettingsPage({ settings }) {
  const [price, setPrice] = useState(settings.pricePerKg || 1000)
  const [saving, setSaving] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    const val = parseFloat(price)
    if (!val || val <= 0) { toast.error('कृपया सही मूल्य लेख्नुहोस्'); return }
    setSaving(true)
    try {
      await saveSettings({ pricePerKg: val })
      toast.success('✅ मूल्य सुरक्षित भयो! सबै staff लाई update हुनेछ।')
    } catch (err) {
      toast.error('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="settings-page">
      {/* Current price display */}
      <div className="price-display-card">
        <div className="price-label">🐐 हालको मूल्य / Current Price</div>
        <div className="price-value">रु {settings.pricePerKg?.toLocaleString()}</div>
        <div className="price-unit">प्रति केजी / per kilogram</div>
      </div>

      {/* Price update form */}
      <div className="price-form-card">
        <div className="section-title">मूल्य अपडेट गर्नुहोस्</div>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">
              <span className="label-ne">नयाँ मूल्य (रु/kg)</span>
              <span style={{ color: '#9ca3af', fontSize: 12, marginLeft: 6 }}>New Price per kg</span>
            </label>
            <input
              className="form-input"
              type="number"
              min="1"
              step="1"
              value={price}
              onChange={e => setPrice(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
            style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 15 }}
          >
            {saving ? '⏳ सुरक्षित हुँदैछ...' : '💾 मूल्य सुरक्षित गर्नुहोस्'}
          </button>
        </form>
      </div>

      {/* App info */}
      <div style={{ marginTop: 24, padding: '0 4px' }}>
        <div className="section-title">App बारे</div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <InfoRow label="App नाम" value="KhasiKoMashuApp 🐐" />
            <InfoRow label="Version" value="1.0.0" />
            <InfoRow label="Database" value="Firebase Firestore" />
            <InfoRow label="Offline Support" value="✅ Enabled" />
            <InfoRow label="Nepali Calendar" value="Bikram Sambat (BS)" />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, padding: '0 4px' }}>
        <div className="card" style={{ padding: 16, background: '#fff8f0', border: '1px solid #fdebd0' }}>
          <div style={{ fontSize: 13, color: '#7d6608', lineHeight: 1.6 }}>
            <strong>📌 नोट:</strong> मूल्य परिवर्तन गर्दा सबै Staff को device मा automatically update हुन्छ।
            Offline भएमा पनि डाटा locally save हुन्छ र Internet आएपछि sync हुन्छ।
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottom: '1px solid #f3f4f6' }}>
      <span style={{ fontSize: 13, color: '#4b5563', fontFamily: 'Inter, sans-serif' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>{value}</span>
    </div>
  )
}
