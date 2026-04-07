import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage'
import SummaryPage from './pages/SummaryPage'
import SettingsPage from './pages/SettingsPage'
import { subscribeToSettings } from './utils/firestore'

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [settings, setSettings] = useState({ pricePerKg: 1000 })
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const unsub = subscribeToSettings(setSettings)
    return unsub
  }, [])

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>🐐 KhasiKoMashuApp</h1>
          <div className="subtitle">खसीको मासु पसल व्यवस्थापन</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <div className="header-price-badge">रु {settings.pricePerKg}/kg</div>
          <div className={`connectivity-badge ${isOnline ? 'online' : 'offline'}`}>
            <span className="connectivity-dot"></span>
            {isOnline ? 'Online' : 'Offline'}
          </div>
        </div>
      </header>

      <div className="page-content">
        {activeTab === 'home' && <HomePage settings={settings} />}
        {activeTab === 'summary' && <SummaryPage />}
        {activeTab === 'settings' && <SettingsPage settings={settings} />}
      </div>

      <nav className="bottom-nav">
        <button className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
          <HomeIcon />
          <span className="nav-label">गृहपृष्ठ</span>
        </button>
        <button className={`nav-item ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
          <ChartIcon />
          <span className="nav-label">रिपोर्ट</span>
        </button>
        <button className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
          <SettingsIcon />
          <span className="nav-label">सेटिङ</span>
        </button>
      </nav>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { fontFamily: "'Noto Sans Devanagari', sans-serif", fontSize: '14px', borderRadius: '10px', maxWidth: '340px' }
        }}
      />
    </div>
  )
}
