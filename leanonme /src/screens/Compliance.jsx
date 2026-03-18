import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts'
import { useTodayCompliance, useAllWeeksCompliance, compColor, compBg } from '../hooks/useCompliance'
import { TASK_KEYS } from '../data/mealPlan'
import { db, toDateStr } from '../db/db'
import { usePlan } from '../hooks/usePlan'
import { useNavigate } from 'react-router-dom'

export default function Compliance() {
  const { planInfo } = usePlan()
  const { tasks, pct } = useTodayCompliance()
  const allWeeks = useAllWeeksCompliance()
  const [weekAvg, setWeekAvg] = useState(null)
  const nav = useNavigate()

  useEffect(() => {
    async function calcWeekAvg() {
      const allLogs = await db.dailyLogs.toArray()
      const thisWeek = allLogs.filter(l => l.weekNumber === planInfo?.weekNumber)
      if (!thisWeek.length) { setWeekAvg(null); return }
      const avg = Math.round(thisWeek.reduce((s, l) => {
        const done = Object.values(l.tasks || {}).filter(Boolean).length
        return s + (done / TASK_KEYS.length) * 100
      }, 0) / thisWeek.length)
      setWeekAvg(avg)
    }
    if (planInfo) calcWeekAvg()
  }, [planInfo])

  const barColor = (pct) => {
    if (pct === null) return '#334155'
    if (pct >= 80) return '#22c55e'
    if (pct >= 60) return '#f97316'
    return '#ef4444'
  }

  return (
    <div className="page-scroll screen-enter">
      <div className="px-4 pt-4 pb-2 safe-top flex items-center gap-3">
        <button onClick={() => nav(-1)} className="text-slate-400 hover:text-white">
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <h1 className="text-white font-bold text-xl">Compliance Tracker</h1>
      </div>

      <div className="px-4 space-y-4">
        {/* Today + This Week */}
        <div className="grid grid-cols-2 gap-3">
          <ScoreCard label="Today" pct={pct} />
          <ScoreCard label={`Week ${planInfo?.weekNumber || 1} Avg`} pct={weekAvg} />
        </div>

        {/* Legend */}
        <div className="flex gap-3 text-xs">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> ≥80% On track</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-orange-500 inline-block" /> 60–79% Push</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> &lt;60% Review</span>
        </div>

        {/* Today's task breakdown */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">Today's Tasks</h3>
          <div className="space-y-2">
            {TASK_KEYS.map(({ key, label, icon }) => (
              <div key={key} className="flex items-center gap-3">
                <span className="text-base w-6 text-center">{icon}</span>
                <span className="text-slate-300 text-sm flex-1">{label}</span>
                <span className={`text-sm font-bold ${tasks[key] ? 'text-green-400' : 'text-slate-600'}`}>
                  {tasks[key] ? '✓' : '○'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 16-week bar chart */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">16-Week Compliance History</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={allWeeks} margin={{ top: 0, right: 5, left: -25, bottom: 0 }}>
              <XAxis dataKey="week" tickFormatter={w => `W${w}`} stroke="#475569" tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <YAxis domain={[0, 100]} stroke="#475569" tick={{ fontSize: 9, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                formatter={(v) => [v != null ? `${v}%` : 'No data', 'Compliance']}
                labelFormatter={w => `Week ${w}`}
              />
              <ReferenceLine y={80} stroke="#22c55e" strokeDasharray="4 4" />
              <ReferenceLine y={60} stroke="#f97316" strokeDasharray="4 4" />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                {allWeeks.map((entry, i) => (
                  <Cell key={i} fill={barColor(entry.pct)} opacity={entry.pct === null ? 0.3 : 1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly list */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">All Weeks</h3>
          <div className="grid grid-cols-4 gap-2">
            {allWeeks.map(({ week, pct: p }) => (
              <div key={week} className={`rounded-xl p-2 text-center ${compBg(p)}`}>
                <p className="text-slate-400 text-xs">W{week}</p>
                <p className={`font-bold text-sm ${compColor(p)}`}>{p != null ? `${p}%` : '—'}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div className="card bg-slate-700/20 border border-slate-600/30 mb-4">
          <h3 className="text-slate-300 font-semibold text-xs mb-2">How to Improve Compliance</h3>
          <div className="space-y-1 text-slate-400 text-xs">
            <p>• Prep dry fruits the night before (soak almonds + fig)</p>
            <p>• Cook dal/sabzi in batches for 2 days at a time</p>
            <p>• Keep whey protein on your desk as a reminder</p>
            <p>• Set phone reminders for each meal slot</p>
            <p>• Log weight before checking phone every morning</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ScoreCard({ label, pct }) {
  const color = pct === null ? 'text-slate-500' : pct >= 80 ? 'text-green-400' : pct >= 60 ? 'text-orange-400' : 'text-red-400'
  const bg = pct === null ? 'bg-slate-800' : pct >= 80 ? 'bg-green-900/20 border-green-800/30' : pct >= 60 ? 'bg-orange-900/20 border-orange-800/30' : 'bg-red-900/20 border-red-800/30'
  return (
    <div className={`card border text-center ${bg}`}>
      <p className={`text-3xl font-bold ${color}`}>{pct != null ? `${pct}%` : '—'}</p>
      <p className="text-slate-400 text-xs mt-1">{label}</p>
    </div>
  )
}
