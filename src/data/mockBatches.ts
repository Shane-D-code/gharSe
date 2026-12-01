import type { BatchPlan } from '../types'
import { foodImages } from './images'

export const seedBatches: BatchPlan[] = [
  {
    id: 'batch_rajma',
    dish: 'Rajma Chawal',
    image: foodImages.rajmaChawal,
    day: 'Tomorrow',
    time: 'Lunch',
    confirmedPortions: 12,
    suggestedQty: 13,
    status: 'suggested',
    ingredients: ['Kidney beans', 'Basmati rice', 'Onion', 'Tomato', 'Ghee', 'Achar'],
    createdAt: 'Today, 8:00 AM',
  },
  {
    id: 'batch_aloo',
    dish: 'Aloo Paratha',
    image: foodImages.alooParatha,
    day: 'Tomorrow',
    time: 'Breakfast',
    confirmedPortions: 8,
    suggestedQty: 9,
    status: 'confirmed',
    finalQty: 9,
    ingredients: ['Whole wheat flour', 'Potato', 'Curd', 'White butter'],
    createdAt: 'Today, 7:20 AM',
  },
  {
    id: 'batch_kadhi',
    dish: 'Kadhi Chawal',
    image: foodImages.kadhiChawal,
    day: 'Tomorrow',
    time: 'Lunch',
    confirmedPortions: 6,
    suggestedQty: 7,
    status: 'suggested',
    ingredients: ['Curd', 'Besan', 'Rice', 'Jeera', 'Papad'],
    createdAt: 'Today, 8:10 AM',
  },
]

export const seedTasteMemory = {
  favouriteDishes: ['Rajma Chawal', 'Paneer Paratha', 'Bengali Fish Curry'],
  spiceLevel: 'Medium' as const,
  cuisines: ['North Indian', 'Bengali', 'Punjabi'],
  restrictions: ['Low oil on weekdays', 'No beef'],
  allergies: ['Peanuts'],
  notes: 'Extra achar, always. Love a slow-cooked rajma on a rainy day.',
}
