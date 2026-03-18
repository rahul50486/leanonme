import { useState, useEffect } from 'react'
import { usePlan } from '../hooks/usePlan'
import { db, toDateStr, saveTodayLog } from '../db/db'
import { MEAL_PLAN } from '../data/mealPlan'
import { useNavigate } from 'react-router-dom'

const GYM_ROUTINES = {
  'Upper Push': ['Bench Press', 'Shoulder Press', 'Incline DB Press', 'Lateral Raises', 'Tricep Pushdown', 'Cable Fly'],
  'Lower Body': ['Squat', 'Romanian Deadlift', 'Leg Press', 'Leg Curl', 'Calf Raises', 'Leg Extension'],
  'Upper Pull': ['Pull-ups / Lat Pulldown', 'Seated Cable Row', 'Single-arm DB Row', 'Face Pulls', 'Bicep Curl', 'Hammer Curl'],
  'Legs + Core': ['Deadlift', 'Bulgarian Split Squat', 'Walking Lunges', 'Ab Wheel / Plank', 'Hanging Leg Raise', 'Russian Twist'],
  'Full Body': ['Squat', 'Bench Press', 'Pull-ups', 'Deadlift', 'Shoulder Press', 'Dumbbell Row'],
  'Rest / Recovery': [],
}

export default function GymTracker() {
  const { planInfo } = usePlan()
  const nav = useNavigate()
  const [gymData, setGymData] = useState({
    sessionDone: false,
    cardioDone: false,
    duration: '',
    exercises: {},
    notes: '',
  })
  const [saved, setSaved] = useState(false)
  const today = toDateStr(new Date())

  const dayPlan = planInfo ? MEAL_PLAN[planInfo.dayOfPlan - 1] : null
  const routine = dayPlan?.gymRoutine || 'Upper Push'
  const exercises = GYM_ROUTINES[routine] || []

  useEffect(() => {
    async function load() {
      const log = await db.dailyLogs.get(today)
      if (log?.gymData) setGymData(log.gymData)
    }
    load()
  }, [today])

  function updateExercise(name, field, value) {
    setGymData(prev => ({
      ...prev,
      exercises: {
        ...prev.exercises,
        [name]: { ...prev.exercises[name], [field]: value }
      }
    }))
  }

  async function save() {
    await saveTodayLog({
      gymData,
      weekNumber: planInfo?.weekNumber,
      dayOfPlan: planInfo?.dayOfPlan,
      dayType: dayPlan?.type,
    })
    // Also mark gym task done
    const log = await db.dailyLogs.get(today) || { date: today, tasks: {} }
    if (gymData.sessionDone) {
      await db.dailyLogs.put({ ...log, tasks: { ...log.tasks, gym: true }, date: today })
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="page-scroll screen-enter">
      <div className="px-4 pt-4 pb-2 safe-top flex items-center gap-3">
        <button onClick={() => nav(-1)} className="text-slate-400 hover:text-white">
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div>
          <h1 className="text-white font-bold text-xl">Gym Tracker</h1>
          <p className="text-slate-400 text-sm">{routine} — {dayPlan?.cardio}</p>
        </div>
      </div>

      <div className="px-4 space-y-3">
        {/* Session toggles */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white font-semibold">Gym Session Done?</p>
              <p className="text-slate-400 text-xs">{routine}</p>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={gymData.sessionDone}
                onChange={e => setGymData(d => ({ ...d, sessionDone: e.target.checked }))} />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold">Cardio Done?</p>
              <p className="text-slate-400 text-xs">{dayPlan?.cardio}</p>
            </div>
            <label className="toggle">
              <input type="checkbox" checked={gymData.cardioDone}
                onChange={e => setGymData(d => ({ ...d, cardioDone: e.target.checked }))} />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>

        {/* Duration */}
        <div className="card">
          <label className="text-slate-300 text-sm font-medium block mb-2">Total Session Duration (mins)</label>
          <input type="number" placeholder="60" value={gymData.duration}
            onChange={e => setGymData(d => ({ ...d, duration: e.target.value }))} />
        </div>

        {/* Exercise log */}
        {exercises.length > 0 && (
          <div className="card">
            <h3 className="text-white font-semibold text-sm mb-3">Exercise Log</h3>
            <div className="space-y-3">
              {exercises.map(ex => (
                <div key={ex} className="bg-slate-700/40 rounded-xl p-3">
                  <p className="text-white text-sm font-medium mb-2">{ex}</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-slate-500 text-xs block mb-1">Sets</label>
                      <input type="number" placeholder="3" min="1" max="10"
                        value={gymData.exercises[ex]?.sets || ''}
                        onChange={e => updateExercise(ex, 'sets', e.target.value)}
                        className="text-center" />
                    </div>
                    <div>
                      <label className="text-slate-500 text-xs block mb-1">Reps</label>
                      <input type="number" placeholder="10" min="1" max="50"
                        value={gymData.exercises[ex]?.reps || ''}
                        onChange={e => updateExercise(ex, 'reps', e.target.value)}
                        className="text-center" />
                    </div>
                    <div>
                      <label className="text-slate-500 text-xs block mb-1">Weight (kg)</label>
                      <input type="number" placeholder="50" step="0.5"
                        value={gymData.exercises[ex]?.weight || ''}
                        onChange={e => updateExercise(ex, 'weight', e.target.value)}
                        className="text-center" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {dayPlan?.type === 'REST' && (
          <div className="card bg-orange-900/20 border border-orange-800/30">
            <p className="text-orange-300 text-sm">🧘 Rest Day — {dayPlan.cardio}</p>
            <p className="text-slate-400 text-xs mt-1">Focus on recovery, sleep, and staying hydrated.</p>
          </div>
        )}

        {/* Notes */}
        <div className="card">
          <label className="text-slate-300 text-sm font-medium block mb-2">Session Notes</label>
          <textarea rows={3} placeholder="How was the session? Any PRs? How did you feel?" className="resize-none"
            value={gymData.notes} onChange={e => setGymData(d => ({ ...d, notes: e.target.value }))} />
        </div>

        <button onClick={save}
          className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-colors mb-4">
          {saved ? '✓ Saved!' : 'Save Session'}
        </button>
      </div>
    </div>
  )
}
