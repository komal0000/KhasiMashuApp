import { useState, useEffect, useMemo } from 'react'
import NepaliDatePicker from '../components/NepaliDatePicker'
import EntriesTable from '../components/EntriesTable'
import EntryFormModal from '../components/EntryFormModal'
import { subscribeToEntriesByDate, subscribeToAllEntries } from '../utils/firestore'
import { getTodayBS, bsToAD, adDateToString, formatBSDateFull, bsDateToString } from '../utils/nepaliDate'

export default function HomePage({ settings }) {
  const todayBS = getTodayBS()
  const todayAD = new Date()

  const [selectedDate, setSelectedDate] = useState({
    year: todayBS.year,
    month: todayBS.month,
    day: todayBS.day,
    adDate: todayAD,
    adString: adDateToString(todayAD),
    bsString: bsDateToString(todayBS.year, todayBS.month, todayBS.day)
  })

  const [entries, setEntries] = useState([])
  const [allEntries, setAllEntries] = useState([])
  const [showForm, setShowForm] = useState(false)

  // Subscribe to entries for selected date
  useEffect(() => {
    const unsub = subscribeToEntriesByDate(selectedDate.adString, setEntries)
    return unsub
  }, [selectedDate.adString])

  // Subscribe to all entries to build the "has entries" map for calendar
  useEffect(() => {
    const unsub = subscribeToAllEntries(setAllEntries)
    return unsub
  }, [])

  // Build a map: bsString -> count
  const entriesByDate = useMemo(() => {
    const map = {}
    allEntries.forEach(e => {
      const k = e.date_bs
      if (k) map[k] = (map[k] || 0) + 1
    })
    return map
  }, [allEntries])

  // Daily summary stats
  const totalKg = entries.reduce((s, e) => s + (e.quantityKg || 0), 0)
  const totalRevenue = entries.reduce((s, e) => s + (e.totalAmount || 0), 0)
  const totalCollected = entries.reduce((s, e) => s + (e.paidAmount || 0), 0)
  const totalDue = entries.reduce((s, e) => s + (e.dueAmount || 0), 0)

  const todayLabel = selectedDate.year === todayBS.year && selectedDate.month === todayBS.month && selectedDate.day === todayBS.day

  return (
    <>
      <NepaliDatePicker
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        entriesByDate={entriesByDate}
      />

      {/* Selected date strip */}
      <div className="selected-date-strip">
        <div>
          <div className="bs-date">
            {todayLabel && '📅 आज — '}
            {formatBSDateFull(selectedDate.year, selectedDate.month, selectedDate.day)}
          </div>
          <div className="ad-date">{selectedDate.adString} AD</div>
        </div>
        <div style={{ fontSize: 12, opacity: 0.8 }}>
          {entries.length} entries
        </div>
      </div>

      {/* Daily summary */}
      {entries.length > 0 && (
        <div className="daily-summary">
          <div className="summary-stat">
            <div className="stat-value">{totalKg.toFixed(2)} kg</div>
            <div className="stat-label">बेचिएको</div>
          </div>
          <div className="summary-stat">
            <div className="stat-value">रु {totalCollected.toFixed(0)}</div>
            <div className="stat-label">संकलित</div>
          </div>
          <div className="summary-stat">
            <div className="stat-value" style={{ color: totalDue > 0 ? '#c0392b' : '#1e8449' }}>
              रु {totalDue.toFixed(0)}
            </div>
            <div className="stat-label">बाँकी</div>
          </div>
        </div>
      )}

      {/* Entries table */}
      <div className="entries-section">
        <div className="entries-header">
          <div className="section-title" style={{ marginBottom: 0 }}>
            दैनिक रेकर्ड / Daily Entries
          </div>
          <div className="entries-count">{entries.length} records</div>
        </div>
        <EntriesTable
          entries={entries}
          selectedDate={selectedDate}
          pricePerKg={settings.pricePerKg}
        />
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => setShowForm(true)} title="नयाँ entry थप्नुहोस्">
        ＋
      </button>

      {showForm && (
        <EntryFormModal
          selectedDate={selectedDate}
          pricePerKg={settings.pricePerKg}
          editEntry={null}
          onClose={() => setShowForm(false)}
        />
      )}
    </>
  )
}
