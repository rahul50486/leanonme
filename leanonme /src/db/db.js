import Dexie from 'dexie'

export const db = new Dexie('LeanOnMe')

db.version(1).stores({
  // Daily checklist logs — one per date
  dailyLogs: '&date, weekNumber, dayOfPlan',
  // { date(YYYY-MM-DD), weekNumber, dayOfPlan(1-7), dayType(GYM/REST),
  //   tasks:{dryFruits,breakfast,lunch,whey,dinner,gym,sleep,water},
  //   weight, notes }

  // AI meal photo analysis results (text only — no photo stored)
  mealLogs: '++id, date, meal',
  // { date, meal(breakfast/lunch/dinner), aiResult, matchStatus, time, identified }

  // Weekly summary — filled each Sunday or on demand
  weeklyLogs: '&weekNumber',
  // { weekNumber, startWeight, endWeight, waist, compliancePct,
  //   gymSessions, proteinDays, notes, status(active/paused) }

  // Pause/resume travel log
  pauseLogs: '++id, pauseDate',
  // { pauseDate, resumeDate, days, reason }

  // App-wide settings — single row id=1
  settings: '&id',
  // { id:1, planStartDate, openAIKey, notifMorning, notifLunch, notifDinner,
  //   notifEvening, totalPauseDays, isPaused, pausedOnActiveDay, vegTripRotation }
})

// ── Helpers ──────────────────────────────────────────────────────────────────

export async function getSettings() {
  let s = await db.settings.get(1)
  if (!s) {
    s = {
      id: 1,
      planStartDate: '2026-03-19',
      openAIKey: '',
      notifMorning: '07:00',
      notifLunch: '13:00',
      notifDinner: '20:00',
      notifEvening: '18:00',
      totalPauseDays: 0,
      isPaused: false,
      pausedOnActiveDay: null,
      vegTripRotation: 'A',
    }
    await db.settings.put(s)
  }
  return s
}

export async function saveSettings(partial) {
  const current = await getSettings()
  await db.settings.put({ ...current, ...partial })
}

export async function getTodayLog() {
  const today = toDateStr(new Date())
  return db.dailyLogs.get(today)
}

export async function saveTodayLog(data) {
  const today = toDateStr(new Date())
  const existing = await db.dailyLogs.get(today) || {}
  await db.dailyLogs.put({ ...existing, ...data, date: today })
}

export function toDateStr(d) {
  return d.toISOString().slice(0, 10)
}

export async function getLogForDate(dateStr) {
  return db.dailyLogs.get(dateStr)
}

export async function getAllLogs() {
  return db.dailyLogs.orderBy('date').toArray()
}

export async function getWeeklyLog(weekNum) {
  return db.weeklyLogs.get(weekNum)
}

export async function saveWeeklyLog(weekNum, data) {
  const existing = await db.weeklyLogs.get(weekNum) || {}
  await db.weeklyLogs.put({ ...existing, ...data, weekNumber: weekNum })
}

export async function getAllWeeklyLogs() {
  return db.weeklyLogs.orderBy('weekNumber').toArray()
}

export async function saveMealLog(entry) {
  await db.mealLogs.add({ ...entry, time: new Date().toISOString() })
}

export async function getMealLogsForDate(dateStr) {
  return db.mealLogs.where('date').equals(dateStr).toArray()
}

export async function addPauseLog(pauseDate, reason) {
  await db.pauseLogs.add({ pauseDate, resumeDate: null, days: 0, reason })
}

export async function getAllPauseLogs() {
  return db.pauseLogs.orderBy('pauseDate').toArray()
}
