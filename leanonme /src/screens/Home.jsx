import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePlan } from '../hooks/usePlan'
import { useTodayCompliance } from '../hooks/useCompliance'
import { db, toDateStr, saveTodayLog } from '../db/db'
import { MEAL_PLAN } from '../data/mealPlan'
import TravelModal from '../components/TravelModal'

export default function Home() {
  const { planInfo, settings, pause, resume } = usePlan()
  const { pct } = useTodayCompliance()
  const [todayWeight, setTodayWeight] = useState('')
  const [savedWeight, setSavedWeight] = useState(null)
  const [showTravel, setShowTravel] = useState(false)
  const [latestWeeklyLogs, setLatestWeeklyLogs] = useState([])
  const nav = useNavigate()

  const today = toDateStr(new Date())
  const dayPlan = planInfo ? MEAL_PLAN[planInfo.dayOfPlan - 1] : null

  useEffect(() => {
    async function load() {
      const log = await db.dailyLogs.get(today)
      if (log?.weight) setSavedWeight(log.weight)
      const wLogs = await db.weeklyLogs.orderBy('weekNumber').reverse().limit(4).toArray()
      setLatestWeeklyLogs(wLogs)
    }
    load()
  }, [today])

  async function logWeight() {
    const w = parseFloat(todayWeight)
    if (isNaN(w) || w < 40 || w > 200) return
    await saveTodayLog({
      weight: w,
      weekNumber: planInfo?.weekNumber,
      dayOfPlan: planInfo?.dayOfPlan,
      dayType: dayPlan?.type,
    })
    setSavedWeight(w)
    setTodayWeight('')
  }

  const radius = 42
  const circ = 2 * Math.PI * radius
  const offset = circ - (pct / 100) * circ

  return (
    <div className="page-scroll screen-enter">
      {showTravel && planInfo && (
        <TravelModal
          isPaused={planInfo.isPaused}
          totalPauseDays={planInfo.totalPauseDays}
          projectedEndDate={planInfo.projectedEndDate}
          onPause={async (reason) => { await pause(reason); setShowTravel(false) }}
          onResume={async () => { await resume(); setShowTravel(false) }}
          onClose={() => setShowTravel(false)}
        />
      )}

      {/* Header */}
      <div className="px-4 pt-4 pb-2 safe-top">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h1 className="text-white font-bold text-2xl tracking-tight">LeanOnMe</h1>
            <p className="text-slate-400 text-sm">{new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'short' })}</p>
          </div>
          <button
            onClick={() => setShowTravel(true)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors
              ${planInfo?.isPaused
                ? 'bg-orange-900/40 border-orange-700/40 text-orange-300'
                : 'bg-slate-700/60 border-slate-600/40 text-slate-300 hover:border-slate-500'}`}
          >
            {planInfo?.isPaused ? '⏸ Paused' : '✈️ Travel'}
          </button>
        </div>

        {planInfo?.isPaused && (
          <div className="bg-orange-900/30 border border-orange-700/40 rounded-xl p-3 mb-3 text-sm text-orange-200">
            Plan paused — tap Travel to resume
          </div>
        )}
      </div>

      {/* Progress + Stats */}
      <div className="px-4">
        <div className="card flex items-center gap-5">
          {/* Ring */}
          <div className="relative w-28 h-28 shrink-0">
            <svg width={112} height={112} viewBox="0 0 112 112">
              <circle cx={56} cy={56} r={radius} fill="none" stroke="#1e3a5f" strokeWidth={10} />
              <circle
                cx={56} cy={56} r={radius}
                fill="none" stroke="#3b82f6" strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                className="progress-ring__circle"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-white font-bold text-xl leading-none">{pct}%</span>
              <span className="text-slate-400 text-[10px]">today</span>
            </div>
          </div>
          {/* Stats */}
          <div className="flex-1 space-y-2">
            <Stat label="Active Day" value={planInfo ? `Day ${planInfo.activeDayNumber}` : '—'} />
            <Stat label="Week" value={planInfo ? `${planInfo.weekNumber} / 16` : '—'} />
            <Stat label="Plan Day" value={dayPlan ? `Day ${dayPlan.day} (${dayPlan.type})` : '—'} />
            <Stat label="Plan End" value={planInfo?.projectedEndDate || '—'} />
          </div>
        </div>

        {/* Today's Day */}
        {dayPlan && (
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${dayPlan.type === 'GYM' ? 'bg-green-900/50 text-green-400' : 'bg-orange-900/50 text-orange-400'}`}>
                  {dayPlan.type}
                </span>
                <h3 className="text-white font-bold text-base mt-1">{dayPlan.gymRoutine}</h3>
              </div>
              <button onClick={() => nav('/checklist')} className="text-blue-400 text-sm font-medium">Open Checklist →</button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <InfoPill icon="🔥" label={dayPlan.calories} />
              <InfoPill icon="💪" label={dayPlan.protein} />
              <InfoPill icon="🏃" label={dayPlan.cardio} />
              <InfoPill icon="🥜" label="Dry fruits done?" />
            </div>
          </div>
        )}

        {/* Weight Log */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">
            Morning Weight {savedWeight ? <span className="text-green-400 ml-2">{savedWeight} kg ✓</span> : ''}
          </h3>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              min="40" max="200"
              value={todayWeight}
              onChange={e => setTodayWeight(e.target.value)}
              placeholder="e.g. 91.4"
              className="flex-1"
            />
            <button
              onClick={logWeight}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 rounded-xl transition-colors"
            >
              Log
            </button>
          </div>
          {planInfo && (
            <p className="text-slate-500 text-xs mt-2">Target this week: {planInfo.targetWeight} kg</p>
          )}
        </div>

        {/* Quick nav cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <QuickCard label="Meal Plan" icon="🍛" sub="View 7-day plan" onClick={() => nav('/mealplan')} />
          <QuickCard label="Progress" icon="📈" sub="16-week tracker" onClick={() => nav('/progress')} />
          <QuickCard label="Compliance" icon="✅" sub="Weekly scores" onClick={() => nav('/compliance')} />
          <QuickCard label="Gym Log" icon="💪" sub="Log session" onClick={() => nav('/gym')} />
        </div>

        {/* Recent weekly weights */}
        {latestWeeklyLogs.length > 0 && (
          <div className="card">
            <h3 className="text-white font-semibold text-sm mb-3">Recent Weeks</h3>
            <div className="space-y-2">
              {latestWeeklyLogs.map(wl => (
                <div key={wl.weekNumber} className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Week {wl.weekNumber}</span>
                  <span className="text-white">{wl.endWeight ? `${wl.endWeight} kg` : '—'}</span>
                  {wl.compliancePct != null && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                      ${wl.compliancePct >= 80 ? 'bg-green-900/40 text-green-400' :
                        wl.compliancePct >= 60 ? 'bg-orange-900/40 text-orange-400' :
                        'bg-red-900/40 text-red-400'}`}>
                      {wl.compliancePct}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400 text-xs">{label}</span>
      <span className="text-white text-sm font-semibold">{value}</span>
    </div>
  )
}

function InfoPill({ icon, label }) {
  return (
    <div className="bg-slate-700/50 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
      <span className="text-sm">{icon}</span>
      <span className="text-slate-300 text-xs truncate">{label}</span>
    </div>
  )
}

function QuickCard({ label, icon, sub, onClick }) {
  return (
    <button onClick={onClick} className="card text-left hover:bg-slate-700 transition-colors">
      <span className="text-2xl">{icon}</span>
      <p className="text-white font-semibold text-sm mt-1">{label}</p>
      <p className="text-slate-400 text-xs">{sub}</p>
    </button>
  )
}
