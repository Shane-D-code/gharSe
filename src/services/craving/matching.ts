import type { CustomerArea, DayLabel, DemandCircle, MealTime } from '../../types'
import { dishCatalog } from '../../data/dishes'
import { foodImages } from '../../data/images'
import { uid } from '../../utils/cn'

const nearbyNames = [
  ['Rohit K.', 'sage'],
  ['Ishita M.', 'berry'],
  ['Veer P.', 'mango'],
  ['Sneha R.', 'coral'],
  ['Aditya N.', 'peach'],
] as const

/**
 * Mock demand-cluster matching. Existing nearby circles are matched on dish +
 * area + day + meal time. If no circle exists, a new one is created with a
 * small simulated neighbourhood (clearly demo data). This is the seam where a
 * real geo-demand service would plug in.
 */
export function matchesExistingCircle(
  circles: DemandCircle[],
  dish: string,
  area: CustomerArea,
  day: DayLabel,
  time: MealTime,
) {
  return circles.find(
    (circle) =>
      circle.dish.toLowerCase() === dish.toLowerCase() &&
      circle.area === area &&
      circle.day === day &&
      circle.time === time &&
      circle.status !== 'closed',
  )
}

export function buildCircleFor(params: {
  dish: string
  cuisine: string
  area: CustomerArea
  day: DayLabel
  time: MealTime
  radiusKm?: number
}): DemandCircle {
  const dishMeta = dishCatalog.find(
    (item) => item.name.toLowerCase() === params.dish.toLowerCase(),
  )
  return {
    id: uid('circle'),
    dish: params.dish,
    cuisine: params.cuisine,
    day: params.day,
    time: params.time,
    area: params.area,
    radiusKm: params.radiusKm ?? 2.5,
    estimatedRequests: 3,
    targetPortions: 12,
    confirmedReservations: 0,
    members: nearbyNames.slice(0, 3).map(([name, tone]) => ({ name, tone })),
    joined: true,
    status: 'gathering',
    createdAt: 'Just now',
    image: dishMeta?.image ?? foodImages.dalBhat,
    note: `A new batch is forming near ${params.area}. Early requests help a home chef decide to cook.`,
  }
}
