import { useState, useEffect } from 'react'
import { getSettings, saveSettings, db } from '../db/db'
import { requestNotificationPermission, scheduleNotifications } from '../hooks/useNotifications'
import { useNavigate } from 'react-router-dom'

export default function Settings() {
  const nav = useNavigate()
  const [settings, setSettings] = useState(null)
  const [saved, setSaved] = useState('')
  const [showReset, setShowReset] = useState(false)
  const [notifGranted, setNotifGranted] = useState(Notification?.permission === 'granted')

  useEffect(() => {
    getSettings().then(setSettings)
  }, [])

  async function save(partial) {
    const updated = { ...settings, ...partial }
    setSettings(updated)
    await saveSettings(partial)
    setSaved('Saved ✓')
    setTimeout(() => setSaved(''), 2000)
    scheduleNotifications(updated)
  }

  async function requestNotif() {
    const granted = await requestNotificationPermission()
    setNotifGranted(granted)
    if (granted) scheduleNotifications(settings)
  }

  async function resetAllData() {
    await db.dailyLogs.clear()
    await db.weeklyLogs.clear()
    await db.mealLogs.clear()
    await db.pauseLogs.clear()
    localStorage.clear()
    await saveSettings({ totalPauseDays: 0, isPaused: false, pausedOnActiveDay: null })
    setShowReset(false)
    nav('/')
  }

  if (!settings) return <div className="flex items-center justify-center h-64 text-slate-400">Loading…</div>

  return (
    <div className="page-scroll screen-enter">
      <div className="px-4 pt-4 pb-2 safe-top">
        <h1 className="text-white font-bold text-xl">Settings</h1>
        <p className="text-slate-400 text-sm">LeanOnMe — Goa Lean Cut Plan</p>
      </div>

      <div className="px-4 space-y-4">
        {/* OpenAI API Key */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-1">OpenAI API Key</h3>
          <p className="text-slate-400 text-xs mb-3">Required for AI meal photo analysis. Stored on this device only — never sent anywhere except OpenAI directly.</p>
          <input
            type="password"
            placeholder="sk-proj-…"
            value={settings.openAIKey || ''}
            onChange={e => setSettings(s => ({ ...s, openAIKey: e.target.value }))}
          />
          <button onClick={() => save({ openAIKey: settings.openAIKey })}
            className="mt-2 text-blue-400 text-sm font-medium">
            Save API Key
          </button>
          <p className="text-slate-600 text-xs mt-2">Get your key at platform.openai.com → API Keys</p>
        </div>

        {/* Plan Start Date */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">Plan Start Date</h3>
          <input
            type="date"
            value={settings.planStartDate || '2026-03-19'}
            onChange={e => save({ planStartDate: e.target.value })}
          />
          <p className="text-slate-500 text-xs mt-2">Changing this resets your week/day calculations. Pause days are preserved.</p>
        </div>

        {/* Notifications */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">Reminders</h3>
          {!notifGranted && (
            <button onClick={requestNotif}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl mb-4 transition-colors text-sm">
              Enable Notifications
            </button>
          )}
          {notifGranted && <p className="text-green-400 text-xs mb-3">✓ Notifications enabled</p>}
          <div className="space-y-3">
            {[
              { key: 'notifMorning', label: '🌅 Morning (weight + dry fruits)' },
              { key: 'notifLunch',   label: '☀️ Lunch reminder' },
              { key: 'notifEvening', label: '🥤 Evening whey reminder' },
              { key: 'notifDinner',  label: '🌙 Dinner reminder' },
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <label className="text-slate-300 text-sm">{label}</label>
                <input
                  type="time"
                  value={settings[key] || '07:00'}
                  onChange={e => save({ [key]: e.target.value })}
                  className="w-28"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Plan info */}
        <div className="card bg-slate-700/20 border border-slate-600/30">
          <h3 className="text-slate-300 font-semibold text-sm mb-2">Plan Details</h3>
          <div className="space-y-1.5 text-sm">
            <Row label="Goal" value="92 kg → 82 kg (−10 kg)" />
            <Row label="Duration" value="16 active weeks" />
            <Row label="Target pace" value="0.5–0.7 kg/week" />
            <Row label="Gym days" value="5x/week" />
            <Row label="Protein" value="170–180 g/day" />
            <Row label="Gym day kcal" value="2050–2150 kcal" />
            <Row label="Rest day kcal" value="1850–1950 kcal" />
          </div>
        </div>

        {/* App info */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-2">About LeanOnMe</h3>
          <div className="space-y-1 text-xs text-slate-400">
            <p>• All data stored on this device only (IndexedDB)</p>
            <p>• Meal photos are analysed and immediately deleted</p>
            <p>• No account or login required</p>
            <p>• Plan pauses during travel — end date auto-extends</p>
          </div>
        </div>

        {/* Danger zone */}
        <div className="card border border-red-900/40 bg-red-900/10">
          <h3 className="text-red-400 font-semibold text-sm mb-2">Danger Zone</h3>
          <p className="text-slate-400 text-xs mb-3">This will permanently delete all your logs, weight entries, and progress data. This cannot be undone.</p>
          <button onClick={() => setShowReset(true)}
            className="w-full bg-red-900/40 hover:bg-red-800/40 border border-red-700/40 text-red-400 font-bold py-2.5 rounded-xl transition-colors text-sm">
            Reset All Data
          </button>
        </div>

        {saved && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-green-800 text-green-100 text-sm font-medium px-4 py-2 rounded-full shadow-lg">
            {saved}
          </div>
        )}
      </div>

      {/* Reset confirm modal */}
      {showReset && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-6">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-white font-bold text-lg mb-2">Reset All Data?</h2>
            <p className="text-slate-400 text-sm mb-5">All progress, weight logs, compliance data and gym sessions will be permanently deleted.</p>
            <button onClick={resetAllData} className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl mb-2 transition-colors">
              Yes, Delete Everything
            </button>
            <button onClick={() => setShowReset(false)} className="w-full text-slate-400 py-2 text-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{label}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  )
}
