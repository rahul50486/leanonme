import { useState } from 'react'

export default function TravelModal({ onPause, onResume, onClose, isPaused, totalPauseDays, projectedEndDate }) {
  const [reason, setReason] = useState('Travel')

  if (isPaused) {
    return (
      <div className="fixed inset-0 bg-black/70 z-50 flex items-end" onClick={onClose}>
        <div className="bg-slate-800 w-full max-w-[430px] mx-auto rounded-t-2xl p-6" onClick={e => e.stopPropagation()}>
          <div className="w-10 h-1 bg-slate-600 rounded mx-auto mb-5" />
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">✈️</span>
            <div>
              <h2 className="text-white font-bold text-lg">Plan is Paused</h2>
              <p className="text-slate-400 text-sm">Total pause days so far: {totalPauseDays}</p>
            </div>
          </div>
          <div className="bg-blue-900/30 border border-blue-700/40 rounded-xl p-4 mb-5">
            <p className="text-blue-200 text-sm">Projected plan end date (updated):</p>
            <p className="text-white font-bold text-base mt-1">{projectedEndDate}</p>
          </div>
          <p className="text-slate-400 text-sm mb-5">
            Your plan clock is stopped. No compliance tracking or reminders during pause.
            Tap Resume when you're back.
          </p>
          <button
            onClick={onResume}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl transition-colors"
          >
            ▶ Resume Plan
          </button>
          <button onClick={onClose} className="w-full mt-3 text-slate-400 py-2 text-sm">Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-end" onClick={onClose}>
      <div className="bg-slate-800 w-full max-w-[430px] mx-auto rounded-t-2xl p-6" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 bg-slate-600 rounded mx-auto mb-5" />
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">✈️</span>
          <div>
            <h2 className="text-white font-bold text-lg">Pause Plan for Travel</h2>
            <p className="text-slate-400 text-sm">Plan clock pauses until you resume</p>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-slate-300 text-sm font-medium block mb-2">Reason (optional)</label>
          <input
            type="text"
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Travel, vacation, work trip…"
            className="w-full"
          />
        </div>

        <div className="bg-slate-700/50 rounded-xl p-4 mb-5 text-sm text-slate-300 space-y-1">
          <p>• Plan clock stops immediately</p>
          <p>• Compliance tracking paused</p>
          <p>• Reminders turned off</p>
          <p>• End date auto-extends when you resume</p>
          <p>• You can still log weight if you want</p>
        </div>

        <button
          onClick={() => onPause(reason)}
          className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-xl transition-colors"
        >
          ⏸ Pause Plan
        </button>
        <button onClick={onClose} className="w-full mt-3 text-slate-400 py-2 text-sm">Cancel</button>
      </div>
    </div>
  )
}
