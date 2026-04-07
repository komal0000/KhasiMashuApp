import { useState } from 'react'
import {
  getDaysInBSMonth, getBSMonthName, toNepaliDigits,
  getTodayBS, bsToAD, adDateToString, bsDateToString
} from '../utils/nepaliDate'

const DAY_NAMES = ['आइत', 'सोम', 'मङ्गल', 'बुध', 'बिही', 'शुक्र', 'शनि']

// Get day of week for first day of a BS month (0=Sun)
function getFirstDayOfWeek(bsYear, bsMonth) {
  const adDate = bsToAD(bsYear, bsMonth, 1)
  return adDate.getDay()
}

export default function NepaliDatePicker({ selectedDate, onDateChange, entriesByDate }) {
  const todayBS = getTodayBS()
  const [viewYear, setViewYear] = useState(selectedDate.year)
  const [viewMonth, setViewMonth] = useState(selectedDate.month)

  function prevMonth() {
    if (viewMonth === 1) {
      setViewYear(y => y - 1)
      setViewMonth(12)
    } else {
      setViewMonth(m => m - 1)
    }
  }

  function nextMonth() {
    if (viewMonth === 12) {
      setViewYear(y => y + 1)
      setViewMonth(1)
    } else {
      setViewMonth(m => m + 1)
    }
  }

  function selectDay(day) {
    const adDate = bsToAD(viewYear, viewMonth, day)
    onDateChange({
      year: viewYear,
      month: viewMonth,
      day,
      adDate,
      adString: adDateToString(adDate),
      bsString: bsDateToString(viewYear, viewMonth, day)
    })
  }

  const daysInMonth = getDaysInBSMonth(viewYear, viewMonth)
  const firstDayOfWeek = getFirstDayOfWeek(viewYear, viewMonth)

  const cells = []
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div className="nepali-datepicker">
      <div className="datepicker-header">
        <button className="datepicker-nav-btn" onClick={prevMonth}>‹</button>
        <div className="month-year">
          <div>{getBSMonthName(viewMonth)}, {toNepaliDigits(viewYear)}</div>
          <div style={{ fontSize: 12, opacity: 0.85, fontFamily: "'Inter', sans-serif" }}>
            {getBSMonthName(viewMonth, true)} {viewYear} BS
          </div>
        </div>
        <button className="datepicker-nav-btn" onClick={nextMonth}>›</button>
      </div>

      <div className="calendar-grid">
        <div className="day-names">
          {DAY_NAMES.map(d => (
            <div key={d} className="day-name">{d}</div>
          ))}
        </div>

        <div className="days-grid">
          {cells.map((day, idx) => {
            if (day === null) return <div key={`e-${idx}`} className="day-cell empty" />

            const isToday = day === todayBS.day && viewMonth === todayBS.month && viewYear === todayBS.year
            const isSelected = day === selectedDate.day && viewMonth === selectedDate.month && viewYear === selectedDate.year
            const bsStr = bsDateToString(viewYear, viewMonth, day)
            const hasEntries = entriesByDate && entriesByDate[bsStr] > 0

            let className = 'day-cell'
            if (isSelected) className += ' selected'
            else if (isToday) className += ' today'
            if (hasEntries) className += ' has-entries'

            const colIdx = idx % 7
            const style = colIdx === 0 ? { color: isSelected ? 'white' : '#e74c3c' } : {}

            return (
              <button
                key={day}
                className={className}
                style={style}
                onClick={() => selectDay(day)}
              >
                {toNepaliDigits(day)}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
