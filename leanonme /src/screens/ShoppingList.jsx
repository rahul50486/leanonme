import { useState, useEffect } from 'react'
import { MONTHLY_GROCERY, VEG_TRIP_ALWAYS, VEG_TRIP_SALAD, VEG_TRIP_EGG, VEG_ROTATION_A, VEG_ROTATION_B, VEG_TRIP_FRUITS } from '../data/shoppingList'
import { getSettings, saveSettings } from '../db/db'

const STORAGE_KEY_GROCERY = 'lom_grocery_checks'
const STORAGE_KEY_VEG = 'lom_veg_checks'

export default function ShoppingList() {
  const [tab, setTab] = useState('grocery')
  const [groceryChecks, setGroceryChecks] = useState({})
  const [vegChecks, setVegChecks] = useState({})
  const [rotation, setRotation] = useState('A')

  useEffect(() => {
    const gc = JSON.parse(localStorage.getItem(STORAGE_KEY_GROCERY) || '{}')
    const vc = JSON.parse(localStorage.getItem(STORAGE_KEY_VEG) || '{}')
    setGroceryChecks(gc)
    setVegChecks(vc)
    getSettings().then(s => setRotation(s.vegTripRotation || 'A'))
  }, [])

  function toggleGrocery(key) {
    const updated = { ...groceryChecks, [key]: !groceryChecks[key] }
    setGroceryChecks(updated)
    localStorage.setItem(STORAGE_KEY_GROCERY, JSON.stringify(updated))
  }

  function toggleVeg(key) {
    const updated = { ...vegChecks, [key]: !vegChecks[key] }
    setVegChecks(updated)
    localStorage.setItem(STORAGE_KEY_VEG, JSON.stringify(updated))
  }

  function resetGrocery() {
    setGroceryChecks({})
    localStorage.removeItem(STORAGE_KEY_GROCERY)
  }

  async function resetVeg() {
    setVegChecks({})
    localStorage.removeItem(STORAGE_KEY_VEG)
    const newRot = rotation === 'A' ? 'B' : 'A'
    setRotation(newRot)
    await saveSettings({ vegTripRotation: newRot })
  }

  const vegRotationItems = rotation === 'A' ? VEG_ROTATION_A : VEG_ROTATION_B
  const groceryDone = Object.values(groceryChecks).filter(Boolean).length
  const groceryTotal = MONTHLY_GROCERY.reduce((s, sec) => s + sec.items.length, 0)
  const vegDone = Object.values(vegChecks).filter(Boolean).length
  const vegTotal = VEG_TRIP_ALWAYS.length + VEG_TRIP_SALAD.length + VEG_TRIP_EGG.length + vegRotationItems.length + VEG_TRIP_FRUITS.length

  const colorMap = { amber: 'text-amber-400', blue: 'text-blue-400', green: 'text-green-400', gray: 'text-slate-400' }
  const bgMap = { amber: 'bg-amber-900/20 border-amber-800/30', blue: 'bg-blue-900/20 border-blue-800/30', green: 'bg-green-900/20 border-green-800/30', gray: 'bg-slate-700/20 border-slate-600/30' }

  return (
    <div className="page-scroll screen-enter">
      <div className="px-4 pt-4 pb-2 safe-top">
        <h1 className="text-white font-bold text-xl">Shopping List</h1>
        <p className="text-slate-400 text-sm">Grocery: monthly · Vegetables: every 3–4 days</p>
      </div>

      {/* Tabs */}
      <div className="flex px-4 gap-2 mb-4">
        {[
          { key: 'grocery', label: `Grocery (${groceryDone}/${groceryTotal})` },
          { key: 'veg', label: `Vegetables (${vegDone}/${vegTotal})` },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all
              ${tab === t.key ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-3">
        {tab === 'grocery' && (
          <>
            <div className="flex items-center justify-between mb-1">
              <p className="text-slate-400 text-xs">Buy once a month — tick off as you buy</p>
              <button onClick={resetGrocery} className="text-xs text-red-400 hover:text-red-300">Reset All</button>
            </div>
            {MONTHLY_GROCERY.map(sec => (
              <div key={sec.section} className={`card border ${bgMap[sec.color] || 'bg-slate-700/20 border-slate-600/30'}`}>
                <h3 className={`font-bold text-sm mb-3 ${colorMap[sec.color] || 'text-white'}`}>{sec.section}</h3>
                <div className="space-y-2">
                  {sec.items.map(item => {
                    const key = `${sec.section}-${item.name}`
                    const done = !!groceryChecks[key]
                    return (
                      <button key={key} onClick={() => toggleGrocery(key)} className="w-full flex items-start gap-3 text-left">
                        <div className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center mt-0.5 transition-all
                          ${done ? 'bg-green-500 border-green-500' : 'border-slate-500'}`}>
                          {done && <svg width={10} height={10} viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth={2}><path d="M2 5l2 2 4-4"/></svg>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className={`text-sm font-medium ${done ? 'text-slate-500 line-through' : 'text-white'}`}>{item.name}</span>
                            <span className={`text-xs shrink-0 ${done ? 'text-slate-600' : 'text-blue-400'}`}>{item.qty}</span>
                          </div>
                          {item.note && <p className={`text-xs mt-0.5 ${done ? 'text-slate-600' : 'text-slate-400'}`}>{item.note}</p>}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'veg' && (
          <>
            <div className="flex items-center justify-between mb-1">
              <div>
                <p className="text-slate-400 text-xs">Every 3–4 days — Rotation <span className="text-orange-400 font-bold">{rotation}</span></p>
              </div>
              <button onClick={resetVeg} className="text-xs text-blue-400 hover:text-blue-300">
                New Trip (→ {rotation === 'A' ? 'B' : 'A'})
              </button>
            </div>

            <VegSection title="Always Pick Up (Every Trip)" items={VEG_TRIP_ALWAYS} checks={vegChecks} toggle={toggleVeg} color="blue" />
            <VegSection title="Salad Vegetables" items={VEG_TRIP_SALAD} checks={vegChecks} toggle={toggleVeg} color="green" />
            <VegSection title="Omelette & Bhurji Fillings (NEW)" items={VEG_TRIP_EGG} checks={vegChecks} toggle={toggleVeg} color="amber" />
            <VegSection title={`Cooked Veg — Rotation ${rotation}`} items={vegRotationItems} checks={vegChecks} toggle={toggleVeg} color="green" />
            <VegSection title="Fruits (limited)" items={VEG_TRIP_FRUITS} checks={vegChecks} toggle={toggleVeg} color="amber" />

            <div className="card bg-yellow-900/20 border border-yellow-800/30">
              <p className="text-yellow-300 text-xs">
                💡 In Goa humidity: coriander wilts in 1–2 days — use first. Capsicum/onion last 4–5 days.
                When you start a new trip, tap "New Trip" to flip rotation A↔B and reset checklist.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function VegSection({ title, items, checks, toggle, color }) {
  const colorMap = { amber: 'text-amber-400 bg-amber-900/20 border-amber-800/30', blue: 'text-blue-400 bg-blue-900/20 border-blue-800/30', green: 'text-green-400 bg-green-900/20 border-green-800/30' }
  const cls = colorMap[color] || 'text-white bg-slate-700/20 border-slate-600/30'
  return (
    <div className={`card border ${cls.split(' ').slice(1).join(' ')}`}>
      <h3 className={`font-bold text-sm mb-3 ${cls.split(' ')[0]}`}>{title}</h3>
      <div className="space-y-2">
        {items.map(item => {
          const key = `veg-${title}-${item.name}`
          const done = !!checks[key]
          return (
            <button key={key} onClick={() => toggle(key)} className="w-full flex items-start gap-3 text-left">
              <div className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center mt-0.5 transition-all
                ${done ? 'bg-green-500 border-green-500' : 'border-slate-500'}`}>
                {done && <svg width={10} height={10} viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth={2}><path d="M2 5l2 2 4-4"/></svg>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className={`text-sm font-medium ${done ? 'text-slate-500 line-through' : 'text-white'}`}>{item.name}</span>
                  <span className={`text-xs shrink-0 ${done ? 'text-slate-600' : 'text-blue-400'}`}>{item.qty}</span>
                </div>
                {item.note && <p className={`text-xs mt-0.5 ${done ? 'text-slate-600' : 'text-slate-400'}`}>{item.note}</p>}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
