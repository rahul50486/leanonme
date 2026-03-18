export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function scheduleNotifications(settings) {
  if (!('serviceWorker' in navigator)) return
  if (Notification.permission !== 'granted') return
  // Notifications are fired by the service worker
  // Here we just store the times in settings for the SW to read
  navigator.serviceWorker.ready.then(reg => {
    if (reg.active) {
      reg.active.postMessage({
        type: 'SCHEDULE_NOTIFICATIONS',
        notifMorning: settings.notifMorning || '07:00',
        notifLunch:   settings.notifLunch   || '13:00',
        notifEvening: settings.notifEvening || '18:00',
        notifDinner:  settings.notifDinner  || '20:00',
      })
    }
  })
}

export function showNotification(title, body) {
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png' })
  }
}
