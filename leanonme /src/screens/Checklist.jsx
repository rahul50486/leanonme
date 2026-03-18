import { useState, useEffect } from 'react'
import { usePlan } from '../hooks/usePlan'
import { useTodayCompliance } from '../hooks/useCompliance'
import { MEAL_PLAN, TASK_KEYS } from '../data/mealPlan'
import { db, toDateStr, saveTodayLog, getMealLogsForDate } from '../db/db'
import CameraCapture from '../components/CameraCapture'

export default function Checklist() {
  const { planInfo } = usePlan()
  const { tasks, pct, toggle } = useTodayCompliance()
  const [camera, setCamera] = useState(null) // { key, meal }
  const [mealLogs, setMealLogs] = useState([])
  const [notes, setNotes] = useState('')
  const [notesSaved, setNotesSaved] = useState(false)
  const today = toDateStr(new Date())

  const dayPlan = planInfo ? MEAL_PLAN[planInfo.dayOfPlan - 1] : null

  useEffect(() => {
    async function load() {
      const logs = await getMealLogsForDate(today)
      setMealLogs(logs)
      const dl = await db.dailyLogs.get(today)
      if (dl?.notes) setNotes(dl.notes)
    }
    load()
  }, [today])

  async function saveNotes() {
    await saveTodayLog({ notes, weekNumber: planInfo?.weekNumber, dayOfPlan: planInfo?.dayOfPlan, dayType: dayPlan?.type })
    setNotesSaved(true)
    setTimeout(() => setNotesSaved(false), 2000)
  }

  function getMealForTask(key) {
    if (!dayPlan) return null
    if (key === 'dryFruits') return { label: 'Morning Dry Fruits', detail: dayPlan.dryFruits }
    if (key === 'breakfast') return dayPlan.breakfast
    if (key === 'lunch') return dayPlan.lunch
    if (key === 'whey') return dayPlan.evening
    if (key === 'dinner') return dayPlan.dinner
    return null
  }

  function getAiLogForMeal(key) {
    const label = getMealForTask(key)?.label
    return mealLogs.find(l => l.meal === label)
  }

  if (!planInfo) return <div className="flex items-center justify-center h-64 text-slate-400">Loading…</div>

  if (planInfo.isPaused) {
    return (
      <div className="page-scroll screen-enter px-4 pt-6">
        <div className="card text-center py-10">
          <span className="text-5xl">✈️</span>
          <h2 className="text-white font-bold text-xl mt-4 mb-2">Plan is Paused</h2>
          <p className="text-slate-400">Go to Home → Travel to resume your plan.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-scroll screen-enter">
      {camera && (
        <CameraCapture
          meal={getMealForTask(camera.key)}
          dayPlan={dayPlan}
          onDone={async () => {
            const logs = await getMealLogsForDate(today)
            setMealLogs(logs)
          }}
          onClose={() => setCamera(null)}
        />
      )}

      {/* Header */}
      <div className="px-4 pt-4 pb-2 safe-top">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-xl">Today's Checklist</h1>
            <p className="text-slate-400 text-sm">
              Week {planInfo.weekNumber} · {dayPlan?.type} Day · Plan Day {dayPlan?.day}
            </p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${pct >= 80 ? 'text-green-400' : pct >= 60 ? 'text-orange-400' : 'text-red-400'}`}>
              {pct}%
            </div>
            <div className="text-slate-500 text-xs">done</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-orange-500' : 'bg-red-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="px-4 mt-2 space-y-2">
        {TASK_KEYS.map(({ key, label, icon }) => {
          const done = !!tasks[key]
          const meal = getMealForTask(key)
          const aiLog = getAiLogForMeal(key)
          const hasCam = ['breakfast', 'lunch', 'dinner', 'dryFruits', 'whey'].includes(key)

          return (
            <div key={key} className={`card transition-all ${done ? 'opacity-80' : ''}`}>
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                  onClick={() => toggle(key)}
                  className={`shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all mt-0.5
                    ${done ? 'bg-green-500 border-green-500' : 'border-slate-500 hover:border-green-400'}`}
                >
                  {done && <svg width={14} height={14} viewBox="0 0 14 14" fill="none" stroke="white" strokeWidth={2.5}><path d="M2 7l4 4 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{icon}</span>
                    <span className={`font-semibold text-sm ${done ? 'text-slate-400 line-through' : 'text-white'}`}>{label}</span>
                    {aiLog && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ml-auto
                        ${aiLog.matchStatus === 'on-plan' ? 'bg-green-900/40 text-green-400' : 'bg-orange-900/40 text-orange-400'}`}>
                        {aiLog.matchStatus === 'on-plan' ? '✓ On plan' : '⚠ Off plan'}
                      </span>
                    )}
                  </div>
                  {meal?.detail && (
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">{meal.detail}</p>
                  )}
                  {meal?.macros && (
                    <p className="text-blue-400/70 text-xs mt-0.5">{meal.macros}</p>
                  )}
                  {aiLog && (
                    <p className="text-slate-500 text-xs mt-1 italic">AI: {aiLog.identified}</p>
                  )}
                  {/* Special content */}
                  {key === 'sleep' && <p className="text-slate-400 text-xs mt-1">Aim for 7.5–8.5 hours every night</p>}
                  {key === 'water' && <p className="text-slate-400 text-xs mt-1">At least 3.5L — more on gym days in Goa heat</p>}
                  {key === 'gym' && dayPlan && (
                    <p className="text-slate-400 text-xs mt-1">{dayPlan.gymRoutine} + {dayPlan.cardio}</p>
                  )}
                </div>

                {/* Camera button */}
                {hasCam && (
                  <button
                    onClick={() => setCamera({ key })}
                    className="shrink-0 w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 flex items-center justify-center transition-colors"
                    title="Log meal photo"
                  >
                    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                  </button>
                )}
              </div>
            </div>
          )
        })}

        {/* Notes */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-2">Notes / Observations</h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="How did today go? Anything to note…"
            rows={3}
            className="w-full resize-none"
          />
          <button
            onClick={saveNotes}
            className="mt-2 text-blue-400 text-sm font-medium"
          >
            {notesSaved ? '✓ Saved' : 'Save Notes'}
          </button>
        </div>

        {/* Day notes */}
        {dayPlan?.notes && (
          <div className="card bg-blue-900/20 border border-blue-800/30">
            <p className="text-blue-300 text-xs">{dayPlan.notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}
