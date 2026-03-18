import { Routes, Route } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './screens/Home'
import Checklist from './screens/Checklist'
import MealPlan from './screens/MealPlan'
import Progress from './screens/Progress'
import Compliance from './screens/Compliance'
import ShoppingList from './screens/ShoppingList'
import GymTracker from './screens/GymTracker'
import Settings from './screens/Settings'

export default function App() {
  return (
    <div className="relative">
      <Routes>
        <Route path="/"           element={<Home />} />
        <Route path="/checklist"  element={<Checklist />} />
        <Route path="/mealplan"   element={<MealPlan />} />
        <Route path="/progress"   element={<Progress />} />
        <Route path="/compliance" element={<Compliance />} />
        <Route path="/shopping"   element={<ShoppingList />} />
        <Route path="/gym"        element={<GymTracker />} />
        <Route path="/settings"   element={<Settings />} />
      </Routes>
      <BottomNav />
    </div>
  )
}
