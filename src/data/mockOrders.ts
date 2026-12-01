import type { Order, OrderStatus } from '../types'
import { foodImages } from './images'

export const ORDER_FLOW: OrderStatus[] = [
  'confirmed',
  'preparing',
  'ready',
  'out_for_delivery',
  'delivered',
]

export const orderStatusLabels: Record<OrderStatus, string> = {
  confirmed: 'Order confirmed',
  preparing: 'In the kitchen',
  ready: 'Almost ready',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const orderFlowFor = (order: Pick<Order, 'fulfilment'>): OrderStatus[] =>
  order.fulfilment === 'pickup'
    ? ['confirmed', 'preparing', 'ready', 'delivered']
    : ORDER_FLOW

export const orderStatusLabel = (
  status: OrderStatus,
  fulfilment: Order['fulfilment'] = 'delivery',
) => {
  if (status === 'ready' && fulfilment === 'pickup') return 'Ready for pickup'
  if (status === 'delivered' && fulfilment === 'pickup') return 'Collected'
  if (status === 'ready') return 'Almost ready'
  return orderStatusLabels[status]
}

export const nextOrderStatus = (order: Pick<Order, 'status' | 'fulfilment'>): OrderStatus | null => {
  switch (order.status) {
    case 'confirmed':
      return 'preparing'
    case 'preparing':
      return 'ready'
    case 'ready':
      return order.fulfilment === 'pickup' ? 'delivered' : 'out_for_delivery'
    case 'out_for_delivery':
      return 'delivered'
    default:
      return null
  }
}

export const sellerActionLabel = (order: Pick<Order, 'status' | 'fulfilment'>): string | null => {
  switch (order.status) {
    case 'confirmed':
      return 'Accept order'
    case 'preparing':
      return 'Mark ready'
    case 'ready':
      return order.fulfilment === 'pickup' ? 'Mark collected' : 'Send for delivery'
    case 'out_for_delivery':
      return 'Mark delivered'
    default:
      return null
  }
}

export const orderProgress = (order: Pick<Order, 'status' | 'fulfilment'>) => {
  const flow = orderFlowFor(order)
  const index = flow.indexOf(order.status)
  return Math.max(0, Math.round(((index + 1) / flow.length) * 100))
}

const statusTone: Record<OrderStatus, string> = {
  confirmed: 'coral',
  preparing: 'mango',
  ready: 'sage',
  out_for_delivery: 'sage',
  delivered: 'ink',
  cancelled: 'berry',
}

export const orderStatusTone = (status: OrderStatus) => statusTone[status]

const addMinutes = (createdAt: string, minutes: number) => {
  const match = createdAt.match(/(\d{1,2}):(\d{2})\s?(AM|PM)/i)
  if (!match) return createdAt
  const [, hoursRaw, minutesRaw, meridiem] = match
  let hours = Number(hoursRaw) % 12
  if (meridiem.toUpperCase() === 'PM') hours += 12
  const date = new Date()
  date.setHours(hours, Number(minutesRaw) + minutes, 0, 0)
  const time = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
  return createdAt.replace(match[0], time)
}

const buildHistory = (status: OrderStatus, createdAt: string) => {
  if (status === 'cancelled') {
    return [{ status, at: createdAt }]
  }
  const flow: OrderStatus[] = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered']
  const upTo = flow.indexOf(status)
  return flow.slice(0, upTo + 1).map((step, index) => ({
    status: step,
    at: index === 0 ? createdAt : addMinutes(createdAt, 12 + index * 14),
  }))
}

type SeedOrderInput = {
  code: string
  customerName: string
  customerId?: string
  dish: string
  image: string
  status: OrderStatus
  createdAt: string
  price: number
  day: Order['day']
  time: string
  fulfilment?: Order['fulfilment']
  address?: string
  notes?: string
}

const makeOrder = (input: SeedOrderInput, index: number): Order => {
  const fulfilment = input.fulfilment ?? 'delivery'
  const offerMap: Record<string, { offerId: string; chefId: string; chefName: string }> = {
    'Rajma Chawal': { offerId: 'offer_rajma_maa', chefId: 'maa', chefName: "Maa's Rasoi" },
    'Chole Bhature': { offerId: 'offer_chole_maa', chefId: 'maa', chefName: "Maa's Rasoi" },
    'Paneer Paratha': { offerId: 'offer_paneer_maa', chefId: 'maa', chefName: "Maa's Rasoi" },
    'Kadhi Chawal': { offerId: 'offer_kadhi_meera', chefId: 'meera', chefName: "Meera's Kitchen" },
    'Aloo Paratha': { offerId: 'offer_aloo_ritu', chefId: 'ritu', chefName: "Ritu's Tiffin" },
  }
  const meta = offerMap[input.dish] ?? {
    offerId: 'offer_rajma_maa',
    chefId: 'maa',
    chefName: "Maa's Rasoi",
  }
  return {
    id: `order_seed_${index + 1}`,
    code: input.code,
    offerId: meta.offerId,
    dish: input.dish,
    image: input.image,
    chefId: meta.chefId,
    chefName: meta.chefName,
    customerId: input.customerId ?? `customer_${index + 3}`,
    customerName: input.customerName,
    quantity: 1,
    unitPrice: input.price,
    total: input.price,
    status: input.status,
    fulfilment,
    address: input.address ?? '12, 4th Cross, Indiranagar, Bengaluru 560038',
    notes: input.notes ?? '',
    day: input.day,
    time: input.time,
    createdAt: input.createdAt,
    updatedAt: input.createdAt,
    statusHistory: buildHistory(input.status, input.createdAt),
    circleId: input.dish === 'Rajma Chawal' ? 'circle_rajma' : undefined,
    source: 'seed',
  }
}

const names = [
  'Ananya S.',
  'Rohit K.',
  'Ishita M.',
  'Veer P.',
  'Priya D.',
  'Kabir S.',
  'Sneha R.',
  'Aditya N.',
  'Meghna T.',
  'Aarav J.',
  'Diya P.',
  'Neha B.',
  'Rhea G.',
  'Karan V.',
  'Tanya M.',
  'Dev S.',
  'Simran K.',
  'Arjun R.',
  'Nisha V.',
  'Farah A.',
  'Rohan D.',
  'Kavya N.',
  'Ishaan G.',
  'Pooja L.',
]

const confirmedTimes = ['10:24 AM', '10:18 AM', '10:05 AM', '9:52 AM', '9:45 AM', '9:31 AM']
const preparingTimes = ['9:20 AM', '9:08 AM', '8:55 AM', '8:42 AM', '8:30 AM', '8:12 AM']
const readyTimes = ['8:02 AM', '7:48 AM', '7:35 AM', '7:20 AM']
const outTimes = ['7:05 AM', '6:50 AM']
const deliveredTimes = ['6:40 AM', '6:25 AM', '6:10 AM', '5:55 AM', '5:40 AM', '5:22 AM']

const rajmaOrder = (index: number, status: OrderStatus, time: string): SeedOrderInput => ({
  code: `GHS-${4826 - index}`,
  customerName: names[index],
  customerId: index === 0 ? 'ananya' : undefined,
  dish: 'Rajma Chawal',
  image: foodImages.rajmaChawal,
  status,
  createdAt: `Today, ${time}`,
  price: 110,
  day: 'Tomorrow',
  time: '12:00 – 2:00 PM',
  fulfilment: index % 4 === 0 ? 'delivery' : index % 4 === 1 ? 'pickup' : 'delivery',
  notes: index === 0 ? 'Less chilli, extra achar please.' : '',
})

const rawOrders: SeedOrderInput[] = [
  ...confirmedTimes.map((time, i) => rajmaOrder(i, 'confirmed', time)),
  ...preparingTimes.slice(0, 5).map((time, i) => rajmaOrder(6 + i, 'preparing', time)),
  ...readyTimes.slice(0, 3).map((time, i) => rajmaOrder(11 + i, 'ready', time)),
  ...outTimes.map((time, i) => rajmaOrder(14 + i, 'out_for_delivery', time)),
  ...deliveredTimes.slice(0, 3).map((time, i) => rajmaOrder(16 + i, 'delivered', time)),
  {
    code: 'GHS-4802',
    customerName: names[6],
    dish: 'Chole Bhature',
    image: foodImages.choleBhature,
    status: 'preparing',
    createdAt: `Today, ${preparingTimes[5]}`,
    price: 100,
    day: 'Tomorrow',
    time: '9:00 – 11:00 AM',
  },
  {
    code: 'GHS-4801',
    customerName: names[12],
    dish: 'Paneer Paratha',
    image: foodImages.paneerParatha,
    status: 'ready',
    createdAt: `Today, ${readyTimes[3]}`,
    price: 125,
    day: 'Tomorrow',
    time: '8:30 – 10:00 AM',
  },
  {
    code: 'GHS-4800',
    customerName: names[18],
    dish: 'Chole Bhature',
    image: foodImages.choleBhature,
    status: 'delivered',
    createdAt: `Today, ${deliveredTimes[3]}`,
    price: 100,
    day: 'Today',
    time: '9:00 – 11:00 AM',
  },
  {
    code: 'GHS-4799',
    customerName: names[19],
    dish: 'Chole Bhature',
    image: foodImages.choleBhature,
    status: 'delivered',
    createdAt: `Today, ${deliveredTimes[4]}`,
    price: 100,
    day: 'Today',
    time: '9:00 – 11:00 AM',
  },
  {
    code: 'GHS-4798',
    customerName: names[20],
    dish: 'Paneer Paratha',
    image: foodImages.paneerParatha,
    status: 'delivered',
    createdAt: `Today, ${deliveredTimes[5]}`,
    price: 125,
    day: 'Today',
    time: '8:30 – 10:00 AM',
  },
]

const pastCustomerOrders: SeedOrderInput[] = [
  {
    code: 'GHS-4791',
    customerName: 'Ananya S.',
    customerId: 'ananya',
    dish: 'Kadhi Chawal',
    image: foodImages.kadhiChawal,
    status: 'delivered',
    createdAt: 'Yesterday, 12:40 PM',
    price: 100,
    day: 'Today',
    time: '1:00 – 3:00 PM',
    fulfilment: 'delivery',
  },
  {
    code: 'GHS-4655',
    customerName: 'Ananya S.',
    customerId: 'ananya',
    dish: 'Aloo Paratha',
    image: foodImages.alooParatha,
    status: 'delivered',
    createdAt: 'Sat, 8:15 AM',
    price: 80,
    day: 'Today',
    time: '8:00 – 10:00 AM',
    fulfilment: 'pickup',
  },
]

export const seedOrders: Order[] = [
  ...rawOrders.map((order, index) => makeOrder(order, index)),
  ...pastCustomerOrders.map((order, index) => makeOrder(order, rawOrders.length + index)),
]
