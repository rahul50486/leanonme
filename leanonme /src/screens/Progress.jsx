import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { db, saveWeeklyLog, getAllWeeklyLogs } from '../db/db'
import { usePlan } from '../hooks/usePlan'
import { useNavigate } from 'react-router-dom'

const START_WEIGHT = 92
const GOAL_WEIGHT = 82

export default function Progress() {
  const { planInfo } = usePlan()
  const nav = useNavigate()
  const [weeks, setWeeks] = useState(Array.from({ length: 16 }, (_, i) => ({
    weekNumber: i + 1,
    startWeight: null, endWeight: null, waist: null,
    compliancePct: null, gymSessions: null, proteinDays: null,
    notes: '', status: 'pending',
    target: +(START_WEIGHT - (i + 1) * 0.625).toFixed(1)
  })))
  const [editing, setEditing] = useState(null) // weekNumber
  const [editData, setEditData] = useState({})
  const [pauseLogs, setPauseLogs] = useState([])

  useEffect(() => {
    async function load() {
      const saved = await getAllWeeklyLogs()
      const pl = await db.pauseLogs.toArray()
      setPauseLogs(pl)
      setWeeks(prev => prev.map(w => {
        const found = saved.find(s => s.weekNumber === w.weekNumber)
        return found ? { ...w, ...found } : w
      }))
    }
    load()
  }, [])

  function openEdit(wk) {
    setEditing(wk.weekNumber)
    setEditData({
      startWeight: wk.startWeight || '',
      endWeight: wk.endWeight || '',
      waist: wk.waist || '',
      compliancePct: wk.compliancePct || '',
      gymSessions: wk.gymSessions || '',
      proteinDays: wk.proteinDays || '',
      notes: wk.notes || '',
    })
  }

  async function saveEdit() {
    const data = {
      startWeight: editData.startWeight ? +editData.startWeight : null,
      endWeight: editData.endWeight ? +editData.endWeight : null,
      waist: editData.waist ? +editData.waist : null,
      compliancePct: editData.compliancePct ? +editData.compliancePct : null,
      gymSessions: editData.gymSessions ? +editData.gymSessions : null,
      proteinDays: editData.proteinDays ? +editData.proteinDays : null,
      notes: editData.notes || '',
      status: 'filled',
    }
    await saveWeeklyLog(editing, data)
    setWeeks(prev => prev.map(w => w.weekNumber === editing ? { ...w, ...data } : w))
    setEditing(null)
  }

  // Chart data
  const chartData = weeks
    .filter(w => w.endWeight)
    .map(w => ({ week: `W${w.weekNumber}`, actual: w.endWeight, target: w.target }))

  const totalLost = weeks[weeks.length - 1]?.endWeight
    ? (START_WEIGHT - weeks.find(w => w.endWeight)?.endWeight || 0).toFixed(1)
    : null

  return (
    <div className="page-scroll screen-enter">
      <div className="px-4 pt-4 pb-2 safe-top flex items-center gap-3">
        <button onClick={() => nav(-1)} className="text-slate-400 hover:text-white">
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div>
          <h1 className="text-white font-bold text-xl">16-Week Progress</h1>
          <p className="text-slate-400 text-sm">92 kg → 82 kg goal</p>
        </div>
      </div>

      <div className="px-4 space-y-4">
        {/* Chart */}
        {chartData.length > 0 && (
          <div className="card">
            <h3 className="text-white font-semibold text-sm mb-3">Weight Trend</h3>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="week" stroke="#475569" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis domain={['auto', 93]} stroke="#475569" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <ReferenceLine y={GOAL_WEIGHT} stroke="#4ade80" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#4ade80', fontSize: 10 }} />
                <Line type="monotone" dataKey="target" stroke="#334155" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />
                <Line type="monotone" dataKey="actual" stroke="#3b82f6" dot={{ fill: '#3b82f6', r: 3 }} strokeWidth={2} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-blue-500 inline-block rounded" /> Actual</span>
              <span className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-slate-600 inline-block rounded border-dashed" /> Target</span>
              <span className="flex items-center gap-1.5 text-green-400"><span className="w-4 h-0.5 bg-green-500 inline-block rounded" /> Goal (82kg)</span>
            </div>
          </div>
        )}

        {/* Summary */}
        {planInfo && (
          <div className="grid grid-cols-3 gap-2">
            <SummaryCard label="Current Week" value={`${planInfo.weekNumber}/16`} />
            <SummaryCard label="Active Days" value={planInfo.activeDayNumber} />
            <SummaryCard label="Pause Days" value={planInfo.totalPauseDays} />
          </div>
        )}

        {/* Pause log */}
        {pauseLogs.length > 0 && (
          <div className="card">
            <h3 className="text-white font-semibold text-sm mb-2">Travel / Pause Log</h3>
            {pauseLogs.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-700/50 last:border-0">
                <span className="text-slate-400">{p.pauseDate} → {p.resumeDate || 'ongoing'}</span>
                <span className="text-orange-400 font-medium">{p.days > 0 ? `${p.days} days` : 'ongoing'}</span>
              </div>
            ))}
          </div>
        )}

        {/* 16-week table */}
        <div className="card">
          <h3 className="text-white font-semibold text-sm mb-3">Weekly Log — Tap to Edit</h3>
          <div className="space-y-1.5">
            {weeks.map(wk => {
              const isCurrent = planInfo?.weekNumber === wk.weekNumber
              const isMilestone = [4, 8, 12, 16].includes(wk.weekNumber)
              const onTrack = wk.endWeight ? wk.endWeight <= wk.target : null

              return (
                <button
                  key={wk.weekNumber}
                  onClick={() => openEdit(wk)}
                  className={`w-full text-left rounded-xl px-3 py-2.5 border transition-all
                    ${isCurrent ? 'bg-blue-900/30 border-blue-700/50' :
                      isMilestone && wk.endWeight ? 'bg-yellow-900/20 border-yellow-800/30' :
                      'bg-slate-700/30 border-slate-700/30 hover:border-slate-600'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${isCurrent ? 'text-blue-300' : 'text-slate-400'}`}>
                        W{wk.weekNumber}
                      </span>
                      {isMilestone && <span className="text-xs bg-yellow-900/40 text-yellow-400 px-1.5 rounded">M</span>}
                      {isCurrent && <span className="text-xs bg-blue-900/40 text-blue-300 px-1.5 rounded">NOW</span>}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {wk.endWeight ? (
                        <>
                          <span className="text-white font-bold">{wk.endWeight}kg</span>
                          <span className="text-slate-500">→ {wk.target}kg</span>
                          <span>{onTrack ? '✅' : '⚠️'}</span>
                        </>
                      ) : (
                        <span className="text-slate-600">Tap to log</span>
                      )}
                      {wk.compliancePct != null && (
                        <span className={`font-bold px-1.5 py-0.5 rounded-full
                          ${wk.compliancePct >= 80 ? 'bg-green-900/40 text-green-400' :
                            wk.compliancePct >= 60 ? 'bg-orange-900/40 text-orange-400' :
                            'bg-red-900/40 text-red-400'}`}>
                          {wk.compliancePct}%
                        </span>
                      )}
                    </div>
                  </div>
                  {wk.waist && <p className="text-slate-500 text-xs mt-0.5">Waist: {wk.waist}cm</p>}
                  {wk.notes && <p className="text-slate-500 text-xs mt-0.5 truncate italic">"{wk.notes}"</p>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Adjustment rules */}
        <div className="card bg-slate-700/20 border border-slate-600/30 mb-4">
          <h3 className="text-slate-300 font-semibold text-xs mb-2">Adjustment Rules</h3>
          <div className="space-y-1 text-slate-400 text-xs">
            <p>• Loss &gt;0.8kg/week: increase carbs 20g on gym days</p>
            <p>• Loss &lt;0.3kg for 2 weeks: reduce carbs 20–25g/day or add 10min cardio</p>
            <p>• Compliance &lt;70%: fix the most missed meal first</p>
            <p>• Month check (W4/8/12/16): take photos + measure waist</p>
          </div>
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end" onClick={() => setEditing(null)}>
          <div className="bg-slate-800 w-full max-w-[430px] mx-auto rounded-t-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-slate-600 rounded mx-auto mb-5" />
            <h2 className="text-white font-bold text-lg mb-4">Week {editing}</h2>
            <div className="space-y-3">
              {[
                { key: 'startWeight', label: 'Start Weight (kg)', ph: '92.0' },
                { key: 'endWeight', label: 'End Weight (kg)', ph: '91.4' },
                { key: 'waist', label: 'Waist (cm)', ph: '88' },
                { key: 'compliancePct', label: 'Compliance %', ph: '85' },
                { key: 'gymSessions', label: 'Gym Sessions', ph: '5' },
                { key: 'proteinDays', label: 'Protein ≥170g (days)', ph: '6' },
              ].map(({ key, label, ph }) => (
                <div key={key}>
                  <label className="text-slate-300 text-xs font-medium block mb-1">{label}</label>
                  <input type="number" step="0.1" placeholder={ph}
                    value={editData[key]} onChange={e => setEditData(d => ({ ...d, [key]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="text-slate-300 text-xs font-medium block mb-1">Notes</label>
                <textarea rows={2} placeholder="Any observations, changes made…"
                  value={editData.notes} onChange={e => setEditData(d => ({ ...d, notes: e.target.value }))} className="resize-none" />
              </div>
            </div>
            <button onClick={saveEdit} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl mt-4 transition-colors">
              Save Week {editing}
            </button>
            <button onClick={() => setEditing(null)} className="w-full mt-2 text-slate-400 py-2 text-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ label, value }) {
  return (
    <div className="card text-center py-3">
      <p className="text-white font-bold text-xl">{value}</p>
      <p className="text-slate-400 text-xs mt-1">{label}</p>
    </div>
  )
}
