export const MONTHLY_GROCERY = [
  {
    section: 'Morning Soaked Dry Fruits',
    color: 'amber',
    items: [
      { name: 'Almonds (raw)', qty: '200 g', note: '5 almonds/day × 30 days — airtight jar' },
      { name: 'Walnuts (raw halves)', qty: '120–150 g', note: '2 halves/day × 30 days — refrigerate in Goa heat' },
      { name: 'Dried Figs (Anjeer)', qty: '60–80 g', note: '1 fig/day × 30 days — soft, unsweetened variety' },
    ],
  },
  {
    section: 'Protein Sources',
    color: 'blue',
    items: [
      { name: 'Eggs', qty: '4 trays (~120 eggs)', note: 'Breakfast daily + bhurji/omelette 3–4x/week' },
      { name: 'Dry Soya Chunks', qty: '800g – 1 kg (dry)', note: 'Fully shelf-stable. Used 2–3x/week at dinner' },
      { name: 'Whey Protein Powder', qty: '1 large tub (~2.5 kg)', note: '1 scoop/day × 30 days' },
      { name: 'Low-fat Paneer', qty: 'Buy with veg trips', note: 'Perishable — 4–5 day shelf life. Do NOT stock monthly' },
      { name: 'Tofu (firm)', qty: 'Buy with veg trips', note: 'Perishable — 4–5 day shelf life. Do NOT stock monthly' },
    ],
  },
  {
    section: 'Lentils & Legumes (Dry)',
    color: 'green',
    items: [
      { name: 'Moong Dal', qty: '800g – 1 kg', note: '~200g/week — Day 1 lunch' },
      { name: 'Chole / Kabuli Chana', qty: '800g – 1 kg', note: '~250g/week — Day 2 lunch, soak overnight' },
      { name: 'Rajma / Red Kidney Beans', qty: '800g – 1 kg', note: '~250g/week — Day 3 + Day 7 lunch' },
      { name: 'Kala Chana', qty: '800 g', note: '~200g/week — Day 5 lunch' },
      { name: 'Mixed Dal (toor/masoor)', qty: '800g – 1 kg', note: '~200g/week — Day 6 lunch' },
      { name: 'Toor / Masoor Dal', qty: '800 g', note: '~200g/week — Day 4 lunch, backup stock' },
    ],
  },
  {
    section: 'Grains & Carbs',
    color: 'green',
    items: [
      { name: 'Whole Wheat Flour (Atta)', qty: '4–5 kg', note: '1–2 phulkas/day × 30 days — airtight container' },
      { name: 'Brown / White Rice', qty: '2 kg', note: 'Half cup cooked on gym days — lasts full month' },
    ],
  },
  {
    section: 'Dairy (Replenish with Veg Trips)',
    color: 'blue',
    items: [
      { name: 'Low-fat Curd / Dahi', qty: 'Buy every veg trip — 700g–1 kg', note: 'Fresh dairy — cannot stock monthly' },
      { name: 'Buttermilk (Chaas)', qty: 'Buy as needed', note: 'Hydration on hot Goa days' },
    ],
  },
  {
    section: 'Cooking Essentials & Spices',
    color: 'gray',
    items: [
      { name: 'Cooking Oil (Olive/Mustard/Coconut)', qty: '700–800 ml (2 small bottles)', note: 'Max 3 tsp/day — ≤1 tsp when making egg meals' },
      { name: 'Salt', qty: '1 kg pack', note: '' },
      { name: 'Turmeric Powder', qty: '100 g pack', note: '' },
      { name: 'Cumin Seeds (Jeera)', qty: '100 g pack', note: '' },
      { name: 'Mustard Seeds', qty: '100 g pack', note: '' },
      { name: 'Coriander Powder', qty: '100 g pack', note: '' },
      { name: 'Chilli Powder', qty: '100 g pack', note: '' },
      { name: 'Garam Masala', qty: '100 g pack', note: '' },
      { name: 'Dried Kasuri Methi', qty: '50 g pack', note: 'For paneer/tofu/egg bhurji dishes' },
      { name: 'Ginger-Garlic Paste', qty: '2 jars (200g each)', note: 'Refrigerate after opening' },
      { name: 'Black Coffee (instant)', qty: '1 large pack', note: 'Optional pre-workout' },
      { name: 'Electrolyte Sachets / Pink Salt', qty: '1 box / 1 kg', note: 'Add to water on sweaty Goa days' },
      { name: 'Black Pepper (ground)', qty: '50 g pack', note: 'For egg bhurji / omelette seasoning' },
      { name: 'Chaat Masala (optional)', qty: '50 g pack', note: 'Light sprinkle on egg whites for flavour' },
    ],
  },
]

export const VEG_TRIP_ALWAYS = [
  { name: 'Low-fat Paneer', qty: '600–700 g', note: 'Use within 4–5 days once opened' },
  { name: 'Tofu (firm)', qty: '700–800 g', note: 'Use within 4–5 days' },
  { name: 'Low-fat Curd / Dahi', qty: '700g – 1 kg', note: 'Fresh dairy — use within 3–4 days' },
  { name: 'Lemon / Lime', qty: '4–5 pieces', note: 'Daily salad dressing + lemon water' },
  { name: 'Green Chillies', qty: '8–10 pieces', note: 'Cooking + egg bhurji/omelette seasoning' },
]

export const VEG_TRIP_SALAD = [
  { name: 'Cucumber', qty: '3–4 pieces', note: 'Daily salad — core item' },
  { name: 'Tomato', qty: '5–6 pieces', note: 'Daily salad + cooking + bhurji filling' },
  { name: 'Onion', qty: '4–5 medium', note: 'Salad + cooking + bhurji/omelette filling' },
  { name: 'Carrot', qty: '3–4 medium', note: 'Salad' },
  { name: 'Fresh Coriander (Dhania)', qty: '1–2 bunches', note: 'Garnish — use within 1–2 days' },
]

export const VEG_TRIP_EGG = [
  { name: 'Capsicum / Bell Pepper', qty: '3–4 pieces', note: 'Key filling for omelette and bhurji' },
  { name: 'Spinach / Palak', qty: '200–250 g', note: 'Add to omelette or bhurji — iron + volume' },
  { name: 'Mushrooms (optional)', qty: '150–200 g', note: 'Excellent omelette filling — very low calorie' },
  { name: 'Spring Onion / Leek', qty: '1 bunch', note: 'Mild flavour for omelette filling' },
]

export const VEG_ROTATION_A = [
  { name: 'French Beans', qty: '300–400 g', note: 'Stir-fry side' },
  { name: 'Lauki (Bottle Gourd)', qty: '1 medium', note: 'Light dinner sabzi — very low calorie' },
  { name: 'Bhindi (Okra)', qty: '200–300 g', note: 'Sabzi for rest day dinners' },
  { name: 'Tori / Ridge Gourd', qty: '2 medium', note: 'Alternate to lauki' },
]

export const VEG_ROTATION_B = [
  { name: 'Cauliflower', qty: '1 small head', note: 'Sabzi — Day 6 style dinners' },
  { name: 'Green Peas (fresh/frozen)', qty: '200 g', note: 'Mix with cauliflower or tofu' },
  { name: 'Cabbage', qty: '1 small', note: 'Stir-fry filler — very low calorie and filling' },
  { name: 'Broccoli (optional)', qty: '1 small head', note: 'If available at Goa supermarket' },
]

export const VEG_TRIP_FRUITS = [
  { name: 'Guava', qty: '3–4 pieces', note: 'Best choice — low sugar, high fibre' },
  { name: 'Papaya', qty: '1 small / half large', note: 'Digestive aid, light calories' },
  { name: 'Apple', qty: '2–3 pieces', note: 'Alternate option' },
]
