import { useState, useEffect, useMemo } from 'react'
import { subscribeToEntriesByDateRange, subscribeToAllEntries } from '../utils/firestore'
import { getTodayBS, bsToAD, adDateToString } from '../utils/nepaliDate'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

function getAdString(daysAgo) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return adDateToString(d)
}

export default function SummaryPage() {
  const [entries, setEntries] = useState([])
  const [range, setRange] = useState('7') // '7', '30', 'custom'
  const [startDate, setStartDate] = useState(getAdString(6))
  const [endDate, setEndDate] = useState(adDateToString(new Date()))

  useEffect(() => {
    let s = startDate
    let e = endDate
    if (range === '7') { s = getAdString(6); e = adDateToString(new Date()) }
    if (range === '30') { s = getAdString(29); e = adDateToString(new Date()) }

    const unsub = subscribeToEntriesByDateRange(s, e, setEntries)
    return unsub
  }, [range, startDate, endDate])

  // Aggregated stats
  const totalKg = useMemo(() => entries.reduce((s, e) => s + (e.quantityKg || 0), 0), [entries])
  const totalRevenue = useMemo(() => entries.reduce((s, e) => s + (e.totalAmount || 0), 0), [entries])
  const totalCollected = useMemo(() => entries.reduce((s, e) => s + (e.paidAmount || 0), 0), [entries])
  const totalDue = useMemo(() => entries.reduce((s, e) => s + (e.dueAmount || 0), 0), [entries])
  const collectionPct = totalRevenue > 0 ? (totalCollected / totalRevenue) * 100 : 0

  // Kg per day chart data
  const dailyKgMap = useMemo(() => {
    const map = {}
    entries.forEach(e => {
      const d = e.date_ad || ''
      map[d] = (map[d] || 0) + (e.quantityKg || 0)
    })
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).map(([date, kg]) => ({
      date: date.slice(5), // MM-DD
      kg: parseFloat(kg.toFixed(2))
    }))
  }, [entries])

  // Outstanding dues per customer
  const customerDues = useMemo(() => {
    const map = {}
    entries.forEach(e => {
      if (!e.customerName) return
      if (!map[e.customerName]) map[e.customerName] = { name: e.customerName, due: 0, kg: 0 }
      map[e.customerName].due += e.dueAmount || 0
      map[e.customerName].kg += e.quantityKg || 0
    })
    return Object.values(map)
      .filter(c => c.due > 0.01)
      .sort((a, b) => b.due - a.due)
  }, [entries])

  // Top customers by volume
  const topCustomers = useMemo(() => {
    const map = {}
    entries.forEach(e => {
      if (!e.customerName) return
      if (!map[e.customerName]) map[e.customerName] = { name: e.customerName, kg: 0 }
      map[e.customerName].kg += e.quantityKg || 0
    })
    return Object.values(map).sort((a, b) => b.kg - a.kg).slice(0, 5)
  }, [entries])

  return (
    <div className="report-page">
      {/* Range selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[['7', '७ दिन'], ['30', '३० दिन'], ['custom', 'आफ्नो']].map(([val, label]) => (
          <button
            key={val}
            className={`btn ${range === val ? 'btn-primary' : 'btn-ghost'}`}
            style={{ flex: 1, justifyContent: 'center', padding: '10px 4px', fontSize: 13 }}
            onClick={() => setRange(val)}
          >
            {label}
          </button>
        ))}
      </div>

      {range === 'custom' && (
        <div className="date-range-row" style={{ marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4, fontFamily: 'Inter' }}>Start (AD)</div>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 14, fontFamily: 'Inter' }}
            />
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4, fontFamily: 'Inter' }}>End (AD)</div>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '2px solid #e5e7eb', borderRadius: 8, fontSize: 14, fontFamily: 'Inter' }}
            />
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="big-num">{totalKg.toFixed(1)} kg</div>
          <div className="big-label">🐐 कुल बेचिएको</div>
        </div>
        <div className="stat-card">
          <div className="big-num">रु {(totalRevenue / 1000).toFixed(1)}k</div>
          <div className="big-label">💰 कुल राजस्व</div>
        </div>
        <div className="stat-card">
          <div className="big-num" style={{ color: '#1e8449' }}>रु {(totalCollected / 1000).toFixed(1)}k</div>
          <div className="big-label">✅ संकलित</div>
        </div>
        <div className="stat-card">
          <div className="big-num" style={{ color: totalDue > 0 ? '#c0392b' : '#1e8449' }}>
            रु {(totalDue / 1000).toFixed(1)}k
          </div>
          <div className="big-label">⏳ बाँकी</div>
        </div>
      </div>

      {/* Collection progress */}
      <div className="report-section">
        <div className="report-section-title">💳 संकलन प्रगति / Collection Progress</div>
        <div className="progress-bar-wrap">
          <div className="progress-label-row">
            <span>रु {totalCollected.toFixed(0)} collected</span>
            <span>{collectionPct.toFixed(1)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.min(collectionPct, 100)}%` }} />
          </div>
          <div className="progress-label-row" style={{ marginTop: 4 }}>
            <span style={{ color: '#9ca3af' }}>of रु {totalRevenue.toFixed(0)} total</span>
            <span style={{ color: '#c0392b' }}>रु {totalDue.toFixed(0)} due</span>
          </div>
        </div>
      </div>

      {/* Daily kg chart */}
      {dailyKgMap.length > 0 && (
        <div className="report-section">
          <div className="report-section-title">📊 दैनिक बिक्री (kg)</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={dailyKgMap} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fontFamily: 'Inter' }} />
              <YAxis tick={{ fontSize: 11, fontFamily: 'Inter' }} />
              <Tooltip
                formatter={(v) => [`${v} kg`, 'बिक्री']}
                contentStyle={{ borderRadius: 8, fontSize: 13, fontFamily: 'Noto Sans Devanagari, Inter' }}
              />
              <Bar dataKey="kg" radius={[4, 4, 0, 0]}>
                {dailyKgMap.map((_, idx) => (
                  <Cell key={idx} fill={idx === dailyKgMap.length - 1 ? '#e67e22' : '#c0392b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Outstanding dues */}
      {customerDues.length > 0 && (
        <div className="report-section">
          <div className="report-section-title">🔴 बाँकी रकम / Outstanding Dues</div>
          <ul className="customer-due-list">
            {customerDues.map((c, i) => (
              <li key={i} className="customer-due-item">
                <div>
                  <div className="customer-due-name">{c.name}</div>
                  <div style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'Inter' }}>{c.kg.toFixed(2)} kg</div>
                </div>
                <div className="customer-due-amount">रु {c.due.toFixed(0)}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Top 5 customers */}
      {topCustomers.length > 0 && (
        <div className="report-section">
          <div className="report-section-title">🏆 शीर्ष ग्राहक / Top Customers (by kg)</div>
          {topCustomers.map((c, i) => (
            <div key={i} className="top-customer-item">
              <div className={`rank-badge rank-${i + 1}`}>{i + 1}</div>
              <div className="top-customer-name">{c.name}</div>
              <div className="top-customer-kg">{c.kg.toFixed(2)} kg</div>
            </div>
          ))}
        </div>
      )}

      {entries.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">📊</span>
          <div className="empty-text">यस अवधिमा कुनै डाटा छैन</div>
          <div className="empty-subtext">अर्को अवधि छान्नुहोस्</div>
        </div>
      )}
    </div>
  )
}
