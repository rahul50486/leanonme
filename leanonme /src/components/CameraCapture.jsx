import { useRef, useState } from 'react'
import { getSettings, saveMealLog, toDateStr } from '../db/db'

export default function CameraCapture({ meal, dayPlan, onDone, onClose }) {
  const inputRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | analysing | done | error
  const [result, setResult] = useState(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setStatus('analysing')

    try {
      // Read file into base64 — held in memory only, never saved
      const base64 = await fileToBase64(file)

      // Get API key from settings
      const settings = await getSettings()
      const apiKey = settings.openAIKey
      if (!apiKey) {
        setStatus('error')
        setResult({ error: 'No OpenAI API key found. Please add it in Settings.' })
        return
      }

      // Build prompt context
      const mealLabel = meal?.label || 'meal'
      const expectedDetail = meal?.detail || 'a healthy Indian vegetarian meal'
      const dayType = dayPlan?.type || 'GYM'
      const now = new Date()
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

      const prompt = `This photo was taken at ${timeStr} on a ${dayType} day as part of a vegetarian Indian diet plan.
The expected meal for this slot (${mealLabel}) is: "${expectedDetail}".
Please identify what food is visible in the image, estimate if it matches the plan, and respond ONLY with valid JSON in this exact format:
{"identified": "brief food description", "matchesPlan": true or false, "confidence": "high/medium/low", "notes": "one sentence observation"}`

      // Call OpenAI GPT-4o Vision
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          max_tokens: 200,
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}`, detail: 'low' } }
            ]
          }]
        })
      })

      // ── Immediately release image from memory ──────────────────────────────
      // base64 goes out of scope after this — JS GC will reclaim it.
      // The file input is reset so the blob is released.
      if (inputRef.current) inputRef.current.value = ''

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error?.message || 'OpenAI API error')
      }

      const data = await response.json()
      const content = data.choices?.[0]?.message?.content || ''

      // Parse JSON from response
      let parsed
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/)
        parsed = JSON.parse(jsonMatch?.[0] || '{}')
      } catch {
        parsed = { identified: content, matchesPlan: null, notes: '' }
      }

      // Store text result only — NO photo stored anywhere
      await saveMealLog({
        date: toDateStr(new Date()),
        meal: mealLabel,
        identified: parsed.identified || 'Unknown',
        matchesPlan: parsed.matchesPlan,
        confidence: parsed.confidence,
        notes: parsed.notes || '',
        matchStatus: parsed.matchesPlan ? 'on-plan' : 'off-plan',
      })

      setResult(parsed)
      setStatus('done')
    } catch (err) {
      if (inputRef.current) inputRef.current.value = ''
      setStatus('error')
      setResult({ error: err.message })
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-end" onClick={onClose}>
      <div className="bg-slate-800 w-full max-w-[430px] mx-auto rounded-t-2xl p-6" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 bg-slate-600 rounded mx-auto mb-5" />

        {status === 'idle' && (
          <>
            <h2 className="text-white font-bold text-lg mb-1">Log Meal Photo</h2>
            <p className="text-slate-400 text-sm mb-2">
              <span className="font-medium text-blue-300">{meal?.label}</span> — {meal?.detail}
            </p>
            <p className="text-xs text-slate-500 mb-5">
              Photo is analysed by AI and immediately deleted. Nothing is saved to your camera roll or device storage.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFile}
              className="hidden"
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <CameraIcon /> Take Photo
            </button>
            <button
              onClick={() => { if (inputRef.current) { inputRef.current.removeAttribute('capture'); inputRef.current.click() }}}
              className="w-full mt-3 bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-xl transition-colors text-sm"
            >
              Choose from Library
            </button>
            <button onClick={onClose} className="w-full mt-3 text-slate-400 py-2 text-sm">Cancel</button>
          </>
        )}

        {status === 'analysing' && (
          <div className="text-center py-8">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white font-medium">Analysing with AI…</p>
            <p className="text-slate-400 text-sm mt-1">Photo will be deleted immediately after</p>
          </div>
        )}

        {status === 'done' && result && (
          <>
            <div className={`rounded-xl p-4 mb-4 ${result.matchesPlan ? 'bg-green-900/40 border border-green-700/40' : 'bg-orange-900/40 border border-orange-700/40'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{result.matchesPlan ? '✅' : '⚠️'}</span>
                <span className={`font-bold ${result.matchesPlan ? 'text-green-400' : 'text-orange-400'}`}>
                  {result.matchesPlan ? 'On Plan' : 'Off Plan'}
                </span>
                {result.confidence && <span className="text-xs text-slate-400 ml-auto">Confidence: {result.confidence}</span>}
              </div>
              <p className="text-white font-medium">{result.identified}</p>
              {result.notes && <p className="text-slate-300 text-sm mt-1">{result.notes}</p>}
            </div>
            <p className="text-xs text-slate-500 mb-4 text-center">Photo deleted ✓ — only this text result was saved</p>
            <button onClick={() => { onDone?.(); onClose() }} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl">Done</button>
          </>
        )}

        {status === 'error' && result && (
          <>
            <div className="bg-red-900/40 border border-red-700/40 rounded-xl p-4 mb-4">
              <p className="text-red-400 font-bold mb-1">Analysis failed</p>
              <p className="text-slate-300 text-sm">{result.error}</p>
            </div>
            <button onClick={() => setStatus('idle')} className="w-full bg-slate-700 text-white py-3 rounded-xl mb-2">Try Again</button>
            <button onClick={onClose} className="w-full text-slate-400 py-2 text-sm">Close</button>
          </>
        )}
      </div>
    </div>
  )
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function CameraIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  )
}
