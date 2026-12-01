import rajmaChawal from '../assets/food/rajma-chawal.webp'
import rajmaBowl from '../assets/food/rajma-bowl.webp'
import paneerParatha from '../assets/food/paneer-paratha.webp'
import alooParatha from '../assets/food/aloo-paratha.webp'
import fishCurry from '../assets/food/fish-curry.webp'
import eggBiryani from '../assets/food/egg-biryani.webp'
import kadhiChawal from '../assets/food/kadhi-chawal.webp'
import andhraMeal from '../assets/food/andhra-meal.webp'
import dalBhat from '../assets/food/dal-bhat.webp'
import paneerMasala from '../assets/food/paneer-masala.webp'
import choleBhature from '../assets/food/chole-bhature.webp'

/**
 * Local, optimised food photography. Sources: Wikimedia Commons
 * (CC BY / CC BY-SA). See CREDITS.md for the per-image attribution.
 */
export const foodImages = {
  rajmaChawal,
  rajmaBowl,
  paneerParatha,
  alooParatha,
  fishCurry,
  eggBiryani,
  kadhiChawal,
  andhraMeal,
  dalBhat,
  paneerMasala,
  choleBhature,
} as const

export type FoodImageKey = keyof typeof foodImages
