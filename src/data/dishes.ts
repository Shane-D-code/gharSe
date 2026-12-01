import { foodImages } from './images'

export interface DishProfile {
  name: string
  cuisine: string
  aliases: string[]
  image: string
  defaultBudget: number
  type: 'veg' | 'non-veg'
}

export const dishCatalog: DishProfile[] = [
  {
    name: 'Rajma Chawal',
    cuisine: 'North Indian',
    aliases: ['rajma', 'rajma chawal', 'rajma rice', 'kidney bean'],
    image: foodImages.rajmaChawal,
    defaultBudget: 110,
    type: 'veg',
  },
  {
    name: 'Paneer Paratha',
    cuisine: 'Punjabi',
    aliases: ['paneer paratha', 'panner paratha', 'paneer paranthas'],
    image: foodImages.paneerParatha,
    defaultBudget: 125,
    type: 'veg',
  },
  {
    name: 'Aloo Paratha',
    cuisine: 'Punjabi',
    aliases: ['aloo paratha', 'alu paratha', 'potato paratha', 'paratha'],
    image: foodImages.alooParatha,
    defaultBudget: 90,
    type: 'veg',
  },
  {
    name: 'Bengali Fish Curry',
    cuisine: 'Bengali',
    aliases: ['bengali fish curry', 'fish curry', 'machher jhol', 'macher jhol', 'rohu'],
    image: foodImages.fishCurry,
    defaultBudget: 180,
    type: 'non-veg',
  },
  {
    name: 'Hyderabadi Biryani',
    cuisine: 'Hyderabadi',
    aliases: ['biryani', 'biriyani', 'hyderabadi biryani', 'egg biryani'],
    image: foodImages.eggBiryani,
    defaultBudget: 160,
    type: 'non-veg',
  },
  {
    name: 'Kadhi Chawal',
    cuisine: 'Gujarati',
    aliases: ['kadhi', 'kadhi chawal', 'kadhi rice'],
    image: foodImages.kadhiChawal,
    defaultBudget: 100,
    type: 'veg',
  },
  {
    name: 'Andhra Veg Meal',
    cuisine: 'Andhra',
    aliases: ['andhra', 'andhra meals', 'andhra meal', 'south indian meal', 'south indian'],
    image: foodImages.andhraMeal,
    defaultBudget: 150,
    type: 'veg',
  },
  {
    name: 'Dal Chawal',
    cuisine: 'Home-style',
    aliases: ['dal', 'dal chawal', 'dal rice', 'dal bhat', 'ghar ka khana', 'ghar ka khaana'],
    image: foodImages.dalBhat,
    defaultBudget: 95,
    type: 'veg',
  },
  {
    name: 'Chole Bhature',
    cuisine: 'Punjabi',
    aliases: ['chole', 'chole bhature', 'chana', 'bhature'],
    image: foodImages.choleBhature,
    defaultBudget: 100,
    type: 'veg',
  },
  {
    name: 'Paneer Butter Masala',
    cuisine: 'Punjabi',
    aliases: ['paneer butter masala', 'paneer masala', 'paneer'],
    image: foodImages.paneerMasala,
    defaultBudget: 140,
    type: 'veg',
  },
]

export const findDish = (text: string): DishProfile | undefined => {
  const normalized = text.toLowerCase()
  return dishCatalog.find((dish) =>
    dish.aliases.some((alias) => normalized.includes(alias)),
  )
}
