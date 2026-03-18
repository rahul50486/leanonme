import { useState } from 'react'
import { usePlan } from '../hooks/usePlan'
import { MEAL_PLAN } from '../data/mealPlan'
import { useNavigate } from 'react-router-dom'

export default function MealPlan() {
  const { planInfo } = usePlan()
  const [selected, setSelected] = useState(planInfo?.dayOfPlan ? planInfo.dayOfPlan - 1 : 0)
  const nav = useNavigate()
  const plan = MEAL_PLAN[selected]

  return (
    <div className="page-scroll screen-enter">
      <div className="px-4 pt-4 pb-2 safe-top flex items-center gap-3">
        <button onClick={() => nav(-1)} className="text-slate-400 hover:text-white">
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <h1 className="text-white font-bold text-xl">7-Day Meal Plan</h1>
      </div>

      {/* Day tabs */}
      <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
        {MEAL_PLAN.map((p, i) => (
          <button
            key={p.day}
            onClick={() => setSelected(i)}
            className={`shrink-0 flex flex-col items-center px-3 py-2 rounded-xl border text-xs font-bold transition-all
              ${selected === i
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'}`}
          >
            <span>Day {p.day}</span>
            <span className={`text-[9px] mt-0.5 ${selected === i ? 'text-blue-200' : p.type === 'GYM' ? 'text-green-400' : 'text-orange-400'}`}>{p.type}</span>
          </button>
        ))}
      </div>

      <div className="px-4 space-y-3">
        {/* Header */}
        <div className="card bg-gradient-to-r from-blue-900/40 to-slate-800">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${plan.type === 'GYM' ? 'bg-green-900/50 text-green-400' : 'bg-orange-900/50 text-orange-400'}`}>
              {plan.type} DAY
            </span>
            {planInfo?.dayOfPlan === plan.day && (
              <span className="text-xs bg-blue-900/50 text-blue-300 px-2 py-0.5 rounded-full">Today</span>
            )}
          </div>
          <h2 className="text-white font-bold text-lg">{plan.gymRoutine}</h2>
          <p className="text-slate-400 text-sm">{plan.cardio}</p>
          <div className="flex gap-3 mt-3">
            <div className="bg-slate-700/50 rounded-lg px-3 py-1.5 text-center">
              <p className="text-slate-400 text-xs">Calories</p>
              <p className="text-white font-bold text-sm">{plan.calories}</p>
            </div>
            <div className="bg-slate-700/50 rounded-lg px-3 py-1.5 text-center">
              <p className="text-slate-400 text-xs">Protein</p>
              <p className="text-white font-bold text-sm">{plan.protein}</p>
            </div>
          </div>
        </div>

        {/* Dry Fruits */}
        <MealCard icon="🥜" title="Morning Dry Fruits" detail={plan.dryFruits} macros="~130 kcal | 3g P | 10g F" color="amber" />

        {/* Meals */}
        <MealCard icon="🥚" title={plan.breakfast.label} detail={plan.breakfast.detail} macros={plan.breakfast.macros} color="blue" />
        <MealCard icon="🍛" title={plan.lunch.label} detail={plan.lunch.detail} macros={plan.lunch.macros} color="green" />
        <MealCard icon="🥤" title={plan.evening.label} detail={plan.evening.detail} macros={plan.evening.macros} color="blue" />
        <MealCard icon="🍽️" title={plan.dinner.label} detail={plan.dinner.detail} macros={plan.dinner.macros} color="green" />

        {/* Notes */}
        {plan.notes && (
          <div className="card bg-yellow-900/20 border border-yellow-800/30">
            <p className="text-yellow-300 text-xs leading-relaxed">💡 {plan.notes}</p>
          </div>
        )}

        {/* Rules reminder */}
        <div className="card bg-slate-700/30 border border-slate-600/30">
          <h3 className="text-slate-300 font-semibold text-xs mb-2">Daily Rules</h3>
          <div className="space-y-1 text-slate-400 text-xs">
            <p>• Oil: max 3 tsp/day (≤1 tsp for egg meals)</p>
            <p>• Water: 3.5–4.5L (more in Goa heat)</p>
            <p>• Sleep: 7.5–8.5 hours</p>
            <p>• Weigh in the morning, empty stomach</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function MealCard({ icon, title, detail, macros, color }) {
  const borderColors = { amber: 'border-amber-800/30', blue: 'border-blue-800/30', green: 'border-green-800/30' }
  const macroBg = { amber: 'text-amber-400/80', blue: 'text-blue-400/80', green: 'text-green-400/80' }
  return (
    <div className={`card border ${borderColors[color] || 'border-slate-700'}`}>
      <div className="flex items-start gap-3">
        <span className="text-2xl">{icon}</span>
        <div className="flex-1">
          <p className="text-white font-semibold text-sm">{title}</p>
          <p className="text-slate-300 text-xs mt-1 leading-relaxed">{detail}</p>
          {macros && <p className={`text-xs mt-1.5 font-medium ${macroBg[color]}`}>{macros}</p>}
        </div>
      </div>
    </div>
  )
}
