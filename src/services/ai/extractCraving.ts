import type {
  CustomerArea,
  DayLabel,
  ExtractedCraving,
  MealTime,
} from '../../types'
import { findDish } from '../../data/dishes'

/**
 * MOCK AI EXTRACTION LAYER
 * -----------------------
 * This prototype parses natural-language cravings with a deterministic,
 * rule-based extractor so the whole journey works with zero backend.
 *
 * To connect a real model later, replace only `extractCraving` with a fetch to
 * something like POST /api/ai/extract-craving { text, area } that returns the
 * same `ExtractedCraving` shape. No UI code needs to change. The result is
 * always editable by the customer, even after a real model is connected.
 */

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const detectDay = (text: string): DayLabel => {
  if (/\b(today|tonight|now)\b/.test(text)) return 'Today'
  if (/\b(tomorrow|kal)\b/.test(text)) return 'Tomorrow'
  if (/\b(weekend|saturday|sunday|sat|sun)\b/.test(text)) return 'This weekend'
  return 'Tomorrow'
}

const detectTime = (text: string): MealTime => {
  if (/\b(breakfast|morning|nashta|subah)\b/.test(text)) return 'Breakfast'
  if (/\b(dinner|tonight|night|raat)\b/.test(text)) return 'Dinner'
  if (/\b(lunch|afternoon|dopahar)\b/.test(text)) return 'Lunch'
  return 'Lunch'
}

const detectBudget = (text: string): number | undefined => {
  const match = text.match(/(?:₹|rs\.?|rupees?|inr|under|within|budget of)\s*([\d,]+)/i)
  if (!match) return undefined
  const value = Number(match[1].replace(/,/g, ''))
  return Number.isFinite(value) && value > 0 ? value : undefined
}

const detectQuantity = (text: string): number => {
  const match = text.match(/(\d+)\s*(?:portion|portion[s]?|plate|meal|tiffin|box|people|pax)/i)
  const parsed = match ? Number(match[1]) : 1
  return Math.min(12, Math.max(1, parsed))
}

const detectDishFallback = (text: string) => {
  const cleaned = text
    .replace(/i (want|would like|am craving|crave|need)/i, '')
    .replace(/\b(homemade|home made|home-style|ghar ka|ghar jaisa|fresh)\b/gi, '')
    .replace(/\b(today|tomorrow|weekend|lunch|dinner|breakfast|under|₹|rs\.?)\b/gi, '')
    .replace(/[\d,.]/g, '')
    .trim()
  const words = cleaned.split(/\s+/).filter(Boolean).slice(0, 3).join(' ')
  return words ? words.replace(/\b\w/g, (character) => character.toUpperCase()) : 'Ghar ka Khana'
}

export function extractCravingLocal(input: string, area: CustomerArea): ExtractedCraving {
  const text = input.toLowerCase()
  const dish = findDish(text)
  const day = detectDay(text)
  const time = detectTime(text)
  const budgetValue = detectBudget(text)
  const homemade = /\b(homemade|home made|home-style|ghar ka|ghar jaisa|homestyle|home chef)\b/.test(text)
  const confidenceSignals = [dish, budgetValue, /\b(today|tomorrow|weekend)\b/.test(text), time].filter(Boolean).length

  return {
    dish: dish?.name ?? detectDishFallback(input),
    cuisine: dish?.cuisine ?? 'Home-style',
    style: homemade ? 'Homemade' : 'Home chef',
    day,
    time,
    budget: budgetValue ?? dish?.defaultBudget ?? 150,
    quantity: detectQuantity(text),
    area,
    confidence: Math.min(0.98, 0.72 + confidenceSignals * 0.06),
  }
}

export async function extractCraving(input: string, area: CustomerArea): Promise<ExtractedCraving> {
  await wait(1100)
  return extractCravingLocal(input, area)
}

export const cravingSuggestions = [
  'Homemade paneer paratha for breakfast under ₹120',
  'Bengali fish curry this weekend',
  'Andhra meals for lunch tomorrow',
  'Homemade biryani for two, under ₹300',
  'Simple ghar ka khana, light on oil',
]
