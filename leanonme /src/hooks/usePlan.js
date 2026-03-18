import { useState, useEffect, useCallback } from 'react'
import { getSettings, saveSettings, toDateStr, addPauseLog, db } from '../db/db'
import { PLAN_START, TOTAL_ACTIVE_DAYS } from '../data/mealPlan'

export function usePlan() {
  const [settings, setSettings] = useState(null)
  const [planInfo, setPlanInfo] = useState(null)

  const load = useCallback(async () => {
    const s = await getSettings()
    setSettings(s)
    setPlanInfo(computePlan(s))
  }, [])

  useEffect(() => { load() }, [load])

  const pause = useCallback(async (reason = 'Travel') => {
    const s = await getSettings()
    if (s.isPaused) return
    const info = computePlan(s)
    await saveSettings({
      isPaused: true,
      pausedOnActiveDay: info.activeDayNumber,
      _pauseStartDate: toDateStr(new Date()),
    })
    // Store pause log
    await addPauseLog(toDateStr(new Date()), reason)
    await load()
  }, [load])

  const resume = useCallback(async () => {
    const s = await getSettings()
    if (!s.isPaused) return
    const pauseStart = new Date(s._pauseStartDate || toDateStr(new Date()))
    const today = new Date()
    const daysDiff = Math.floor((today - pauseStart) / 86400000)
    const newTotalPause = (s.totalPauseDays || 0) + daysDiff

    // Update last pause log with resume date
    const lastPause = await db.pauseLogs.orderBy('id').last()
    if (lastPause) {
      await db.pauseLogs.update(lastPause.id, {
        resumeDate: toDateStr(today),
        days: daysDiff,
      })
    }

    await saveSettings({
      isPaused: false,
      pausedOnActiveDay: null,
      _pauseStartDate: null,
      totalPauseDays: newTotalPause,
    })
    await load()
  }, [load])

  return { settings, planInfo, reload: load, pause, resume }
}

export function computePlan(s) {
  if (!s) return null
  const startDate = new Date(s.planStartDate || PLAN_START)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  startDate.setHours(0, 0, 0, 0)

  const calendarDays = Math.floor((today - startDate) / 86400000)
  const totalPauseDays = s.totalPauseDays || 0
  const isPaused = s.isPaused || false

  // Active day = calendar days elapsed minus pause days
  let activeDayNumber = Math.max(1, calendarDays - totalPauseDays + 1)
  if (isPaused && s.pausedOnActiveDay) {
    activeDayNumber = s.pausedOnActiveDay
  }

  const weekNumber = Math.min(Math.ceil(activeDayNumber / 7), 16)
  const dayOfPlan = ((activeDayNumber - 1) % 7) + 1 // 1–7 rotating

  // Project end date: startDate + 112 active days + pause days
  const projectedEndDate = new Date(startDate)
  projectedEndDate.setDate(projectedEndDate.getDate() + TOTAL_ACTIVE_DAYS + totalPauseDays - 1)

  // Progress
  const progressPct = Math.min((activeDayNumber / TOTAL_ACTIVE_DAYS) * 100, 100)

  // Target weight for this week (lose 10kg over 16 weeks = 0.625/week)
  const targetWeight = Math.max(82, 92 - weekNumber * 0.625)

  return {
    activeDayNumber,
    weekNumber,
    dayOfPlan,
    isPaused,
    totalPauseDays,
    projectedEndDate: toDateStr(projectedEndDate),
    progressPct,
    targetWeight: targetWeight.toFixed(1),
    calendarDays,
  }
}
