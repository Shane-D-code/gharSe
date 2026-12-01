export type AnalyticsRange = 7 | 30 | 90

const shortDate = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date)

const buildDailySeries = (days: number) => {
  const today = new Date()
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (days - 1 - index))
    const wave = Math.sin(index / 2.4) * 7 + Math.cos(index / 5.1) * 4
    const weekend = date.getDay() === 0 || date.getDay() === 6 ? 7 : 0
    const orders = Math.max(6, Math.round(17 + wave + weekend + (index % 6 === 0 ? 4 : 0)))
    return {
      label: shortDate(date),
      orders,
      revenue: orders * 112,
      repeat: Math.max(3, Math.round(orders * 0.38)),
      fillRate: Math.min(99, Math.round(78 + Math.sin(index / 3) * 9)),
    }
  })
}

export const analyticsSeries = {
  7: buildDailySeries(7),
  30: buildDailySeries(30),
  90: buildDailySeries(90),
} satisfies Record<AnalyticsRange, ReturnType<typeof buildDailySeries>>

export const analyticsSummary = (range: AnalyticsRange) => {
  const series = analyticsSeries[range]
  const orders = series.reduce((total, day) => total + day.orders, 0)
  const revenue = series.reduce((total, day) => total + day.revenue, 0)
  const repeat = series.reduce((total, day) => total + day.repeat, 0)
  const fillRate = Math.round(
    series.reduce((total, day) => total + day.fillRate, 0) / series.length,
  )
  return {
    orders,
    revenue,
    repeatRate: Math.round((repeat / orders) * 100),
    fillRate,
    conversion: range === 7 ? 34 : range === 30 ? 31 : 28,
    avgBatch: range === 7 ? 12.4 : range === 30 ? 13.1 : 12.8,
    satisfaction: 4.8,
  }
}

export const demandToday = [
  { slot: '6a', cravings: 4, reserved: 2 },
  { slot: '8a', cravings: 9, reserved: 5 },
  { slot: '10a', cravings: 14, reserved: 8 },
  { slot: '12p', cravings: 21, reserved: 12 },
  { slot: '2p', cravings: 16, reserved: 9 },
  { slot: '4p', cravings: 8, reserved: 4 },
  { slot: '6p', cravings: 13, reserved: 7 },
  { slot: '8p', cravings: 18, reserved: 10 },
]

export const demandWeek = [
  { slot: 'Mon', cravings: 24, reserved: 14 },
  { slot: 'Tue', cravings: 31, reserved: 19 },
  { slot: 'Wed', cravings: 27, reserved: 16 },
  { slot: 'Thu', cravings: 38, reserved: 23 },
  { slot: 'Fri', cravings: 42, reserved: 27 },
  { slot: 'Sat', cravings: 51, reserved: 34 },
  { slot: 'Sun', cravings: 47, reserved: 31 },
]

export const popularDishes = [
  { dish: 'Rajma Chawal', orders: 128, revenue: 14080 },
  { dish: 'Chole Bhature', orders: 84, revenue: 8400 },
  { dish: 'Paneer Paratha', orders: 62, revenue: 7750 },
  { dish: 'Kadhi Chawal', orders: 41, revenue: 4100 },
  { dish: 'Dal Chawal', orders: 33, revenue: 3135 },
]

export const cravingFunnel = [
  { stage: 'Cravings posted', value: 214 },
  { stage: 'Matched to a circle', value: 168 },
  { stage: 'Offers submitted', value: 104 },
  { stage: 'Portions reserved', value: 89 },
]

export const complaintTopics = [
  { topic: 'Delivery timing', count: 6 },
  { topic: 'Portion size', count: 3 },
  { topic: 'Spice level', count: 2 },
  { topic: 'Packaging', count: 1 },
]
