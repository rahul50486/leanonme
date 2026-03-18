import { useState, useEffect, useCallback } from 'react'
import { db, toDateStr } from '../db/db'
import { TASK_KEYS } from '../data/mealPlan'

const TOTAL_TASKS = TASK_KEYS.length // 8

export function useTodayCompliance() {
  const [tasks, setTasks] = useState({})
  const [pct, setPct] = useState(0)
  const today = toDateStr(new Date())

  const load = useCallback(async () => {
    const log = await db.dailyLogs.get(today)
    const t = log?.tasks || {}
    setTasks(t)
    const done = Object.values(t).filter(Boolean).length
    setPct(Math.round((done / TOTAL_TASKS) * 100))
  }, [today])

  useEffect(() => { load() }, [load])

  const toggle = useCallback(async (key) => {
    const log = await db.dailyLogs.get(today) || { date: today, tasks: {} }
    const tasks = { ...log.tasks, [key]: !log.tasks?.[key] }
    await db.dailyLogs.put({ ...log, tasks, date: today })
    load()
  }, [today, load])

  return { tasks, pct, toggle, reload: load }
}

export function useWeekCompliance(weekNumber) {
  const [data, setData] = useState([])
  const [weekPct, setWeekPct] = useState(0)

  useEffect(() => {
    async function load() {
      // Get all logs for this week (days 1–7 of the week)
      const all = await db.dailyLogs.toArray()
      // Filter by weekNumber stored on the log
      const weekLogs = all.filter(l => l.weekNumber === weekNumber)
      const rows = weekLogs.map(l => {
        const done = Object.values(l.tasks || {}).filter(Boolean).length
        return { date: l.date, done, pct: Math.round((done / TOTAL_TASKS) * 100) }
      })
      setData(rows)
      if (rows.length > 0) {
        const avg = Math.round(rows.reduce((s, r) => s + r.pct, 0) / rows.length)
        setWeekPct(avg)
      }
    }
    load()
  }, [weekNumber])

  return { data, weekPct }
}

export function useAllWeeksCompliance() {
  const [weeks, setWeeks] = useState([])

  useEffect(() => {
    async function load() {
      const all = await db.dailyLogs.toArray()
      const byWeek = {}
      all.forEach(l => {
        const wk = l.weekNumber || 1
        if (!byWeek[wk]) byWeek[wk] = []
        const done = Object.values(l.tasks || {}).filter(Boolean).length
        byWeek[wk].push(Math.round((done / TOTAL_TASKS) * 100))
      })
      const result = Array.from({ length: 16 }, (_, i) => {
        const wk = i + 1
        const vals = byWeek[wk] || []
        const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null
        return { week: wk, pct: avg }
      })
      setWeeks(result)
    }
    load()
  }, [])

  return weeks
}

export function compColor(pct) {
  if (pct === null) return 'text-slate-500'
  if (pct >= 80) return 'text-green-400'
  if (pct >= 60) return 'text-orange-400'
  return 'text-red-400'
}

export function compBg(pct) {
  if (pct === null) return 'bg-slate-800'
  if (pct >= 80) return 'bg-green-900/40'
  if (pct >= 60) return 'bg-orange-900/40'
  return 'bg-red-900/40'
}
