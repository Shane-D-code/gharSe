import type { BatchPlan } from '../../types'

export interface IngredientEstimate {
  name: string
  quantity: string
  note: string
}

export interface BatchRecommendation {
  confirmedPortions: number
  suggestedQty: number
  suggestedMin: number
  suggestedMax: number
  buffer: number
  fillRate: number
  ingredients: IngredientEstimate[]
  prepChecklist: { id: string; label: string; done: boolean }[]
  packagingChecklist: { id: string; label: string; done: boolean }[]
  schedule: { time: string; label: string }[]
  riskLabel: string
  explanation: string
}

type IngredientRule = { name: string; gramsPerPortion: number; note: string }

const ingredientRules: Record<string, IngredientRule[]> = {
  'Rajma Chawal': [
    { name: 'Kidney beans (rajma)', gramsPerPortion: 85, note: 'Soak 8 hours' },
    { name: 'Basmati rice', gramsPerPortion: 110, note: 'Rinse twice' },
    { name: 'Onion', gramsPerPortion: 45, note: 'Chop fresh' },
    { name: 'Tomato', gramsPerPortion: 55, note: 'Purée' },
    { name: 'Ghee', gramsPerPortion: 8, note: 'Finish + rice' },
    { name: 'Whole spices', gramsPerPortion: 6, note: 'Jeera, tej patta' },
    { name: 'Achar', gramsPerPortion: 15, note: 'Chilli + mango, 2 kinds' },
  ],
  'Aloo Paratha': [
    { name: 'Whole wheat flour', gramsPerPortion: 120, note: 'Knead 30 min ahead' },
    { name: 'Potato', gramsPerPortion: 150, note: 'Boil, mash coarse' },
    { name: 'Curd', gramsPerPortion: 80, note: 'Set curd, 1 cup' },
    { name: 'White butter', gramsPerPortion: 10, note: 'One cube per box' },
    { name: 'Coriander & ajwain', gramsPerPortion: 6, note: 'Fold into filling' },
  ],
  'Paneer Paratha': [
    { name: 'Whole wheat flour', gramsPerPortion: 120, note: 'Rest dough 30 min' },
    { name: 'Paneer', gramsPerPortion: 100, note: 'Fresh, crumbled' },
    { name: 'Curd', gramsPerPortion: 80, note: 'Set curd, 1 cup' },
    { name: 'White butter', gramsPerPortion: 10, note: 'One cube per box' },
    { name: 'Green chilli & coriander', gramsPerPortion: 5, note: 'Mild by default' },
  ],
  'Chole Bhature': [
    { name: 'Chickpeas', gramsPerPortion: 90, note: 'Soak overnight' },
    { name: 'Refined flour', gramsPerPortion: 100, note: 'Rest dough 2 hours' },
    { name: 'Curd', gramsPerPortion: 40, note: 'Into dough + side' },
    { name: 'Tomato & onion', gramsPerPortion: 70, note: 'Fresh masala' },
    { name: 'Mango achar', gramsPerPortion: 20, note: 'One piece per box' },
  ],
  'Kadhi Chawal': [
    { name: 'Curd', gramsPerPortion: 150, note: 'Whisk smooth' },
    { name: 'Besan', gramsPerPortion: 35, note: 'No lumps' },
    { name: 'Rice', gramsPerPortion: 110, note: 'Jeera rice' },
    { name: 'Jeera & curry leaves', gramsPerPortion: 4, note: 'Tadka at dispatch' },
    { name: 'Papad', gramsPerPortion: 10, note: 'One per portion' },
  ],
}

const fallbackRules: IngredientRule[] = [
  { name: 'Rice', gramsPerPortion: 110, note: 'Basmati' },
  { name: 'Seasonal vegetables', gramsPerPortion: 180, note: 'Fresh, local' },
  { name: 'Ghee & spices', gramsPerPortion: 14, note: 'House masala' },
  { name: 'Cooking oil', gramsPerPortion: 8, note: 'Sunflower' },
]

const formatGrams = (grams: number) =>
  grams >= 1000 ? `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 1)} kg` : `${Math.round(grams)} g`

const scheduleFor = (batch: BatchPlan) => {
  switch (batch.time) {
    case 'Breakfast':
      return [
        { time: '5:30 AM', label: 'Knead dough & set curd' },
        { time: '6:30 AM', label: 'Roll and stuff parathas' },
        { time: '7:15 AM', label: 'First tawa round' },
        { time: '8:00 AM', label: 'Pack curd, butter & achar' },
        { time: '8:00 – 10:00 AM', label: 'Dispatch / pickup window' },
      ]
    case 'Dinner':
      return [
        { time: '1:00 PM', label: 'Marinate / prep base gravy' },
        { time: '5:00 PM', label: 'Start dum or final simmer' },
        { time: '6:45 PM', label: 'Finish, rest for 10 min' },
        { time: '7:15 PM', label: 'Pack and label portions' },
        { time: '7:30 – 9:00 PM', label: 'Dispatch / pickup window' },
      ]
    default:
      return [
        { time: 'Last night, 9:00 PM', label: 'Soak rajma / beans' },
        { time: '7:00 AM', label: 'Pressure cook base' },
        { time: '9:30 AM', label: 'Slow simmer the handi' },
        { time: '11:00 AM', label: 'Steam rice & prep salad' },
        { time: '11:45 AM', label: 'Pack, label & keep hot' },
        { time: '12:00 – 2:00 PM', label: 'Dispatch / pickup window' },
      ]
  }
}

/**
 * RULE-BASED BATCH FORECAST (mock)
 * ---------------------------------
 * Quantity = confirmed reservations + a small freshness buffer. Nothing here is
 * a confirmed order beyond `confirmedPortions`; the suggestion is a
 * recommendation the chef can edit or reject. Replace this service with a real
 * demand-forecast model later.
 */
export function getBatchRecommendation(batch: BatchPlan): BatchRecommendation {
  const confirmed = Math.max(0, batch.confirmedPortions)
  const buffer = confirmed === 0 ? 0 : Math.max(1, Math.ceil(confirmed * 0.07))
  const suggestedQty = confirmed + buffer
  const rules = ingredientRules[batch.dish] ?? fallbackRules
  const ingredients = rules.map((rule) => ({
    name: rule.name,
    quantity: formatGrams(rule.gramsPerPortion * suggestedQty),
    note: rule.note,
  }))
  ingredients.push({
    name: 'Meal boxes & labels',
    quantity: `${suggestedQty} boxes`,
    note: 'Bagasse box + compostable cutlery',
  })
  const fillRate =
    confirmed === 0 ? 0 : Math.min(98, Math.round((confirmed / (confirmed + 0.6)) * 100))

  return {
    confirmedPortions: confirmed,
    suggestedQty,
    suggestedMin: suggestedQty,
    suggestedMax: suggestedQty + (confirmed > 0 ? 1 : 0),
    buffer,
    fillRate,
    ingredients,
    prepChecklist: [
      { id: 'prep_1', label: 'Check ingredients & allergen labels', done: false },
      { id: 'prep_2', label: 'Wash, soak and prep the base', done: false },
      { id: 'prep_3', label: 'Cook the main batch', done: false },
      { id: 'prep_4', label: 'Taste & adjust spice level', done: false },
      { id: 'prep_5', label: 'Portion into boxes while hot', done: false },
    ],
    packagingChecklist: [
      { id: 'pack_1', label: 'Seal each box and label the customer name', done: false },
      { id: 'pack_2', label: 'Add achar / salad / cutlery as needed', done: false },
      { id: 'pack_3', label: 'Keep hot bags ready for dispatch', done: false },
      { id: 'pack_4', label: 'Mark batch ready in Seller Studio', done: false },
    ],
    schedule: scheduleFor(batch),
    riskLabel: fillRate >= 94 ? 'Well matched' : fillRate >= 86 ? 'Healthy margin' : 'Cook to demand',
    explanation:
      'Suggested quantity is a recommendation based on current confirmed reservations, historical batch fill and typical cancellation patterns. It is not a confirmed order.',
  }
}
