export type DayLabel = 'Today' | 'Tomorrow' | 'This weekend'
export type MealTime = 'Breakfast' | 'Lunch' | 'Dinner'
export type Fulfilment = 'delivery' | 'pickup'
export type AvatarTone = 'coral' | 'mango' | 'sage' | 'berry' | 'peach'

export type CustomerArea =
  | 'Indiranagar'
  | 'Koramangala'
  | 'HSR Layout'
  | 'Jayanagar'

export interface SavedAddress {
  id: string
  label: string
  line: string
  area: CustomerArea
  isDefault: boolean
}

export interface CustomerProfile {
  id: string
  name: string
  phone: string
  email: string
  area: CustomerArea
  avatarTone: AvatarTone
  addresses: SavedAddress[]
  joinedOn: string
}

export interface TasteMemory {
  favouriteDishes: string[]
  spiceLevel: 'Mild' | 'Medium' | 'Spicy'
  cuisines: string[]
  restrictions: string[]
  allergies: string[]
  notes: string
}

export interface ChefProfile {
  id: string
  name: string
  kitchen: string
  tagline: string
  bio: string
  cuisines: string[]
  area: string
  distanceKm: number
  rating: number
  reviewCount: number
  verified: boolean
  since: string
  avatarTone: AvatarTone
  avatarVariant: number
  credentials: string[]
  signatureDish: string
}

export type CravingStatus = 'open' | 'matched' | 'closed'

export interface Craving {
  id: string
  customerId: string
  customerName: string
  rawInput: string
  dish: string
  cuisine: string
  style: string
  day: DayLabel
  time: MealTime
  budget: number
  quantity: number
  area: CustomerArea
  radiusKm: number
  createdAt: string
  status: CravingStatus
  circleId?: string
}

export interface ExtractedCraving {
  dish: string
  cuisine: string
  style: string
  day: DayLabel
  time: MealTime
  budget: number
  quantity: number
  area: CustomerArea
  confidence: number
}

export interface CircleMember {
  name: string
  tone: AvatarTone
}

export interface DemandCircle {
  id: string
  dish: string
  cuisine: string
  day: DayLabel
  time: MealTime
  area: CustomerArea
  radiusKm: number
  estimatedRequests: number
  targetPortions: number
  confirmedReservations: number
  members: CircleMember[]
  joined: boolean
  status: 'gathering' | 'ready' | 'closed'
  createdAt: string
  image: string
  note: string
}

export interface Offer {
  id: string
  chefId: string
  chefName: string
  dish: string
  cuisine: string
  description: string
  price: number
  portions: number
  day: DayLabel
  time: string
  fulfilment: Fulfilment[]
  image: string
  ingredients: string[]
  allergens: string[]
  rating: number
  reviewCount: number
  verified: boolean
  distanceKm: number
  tags: string[]
  kind: 'daily' | 'drop'
  circleId?: string
  dropId?: string
  createdAt: string
}

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'

export interface OrderStatusEvent {
  status: OrderStatus
  at: string
}

export interface Order {
  id: string
  code: string
  offerId: string
  dish: string
  image: string
  chefId: string
  chefName: string
  customerId: string
  customerName: string
  quantity: number
  unitPrice: number
  total: number
  status: OrderStatus
  fulfilment: Fulfilment
  address: string
  notes: string
  day: DayLabel
  time: string
  createdAt: string
  updatedAt: string
  statusHistory: OrderStatusEvent[]
  circleId?: string
  source: 'seed' | 'live'
  partner?: string
}

export interface BatchPlan {
  id: string
  dish: string
  image: string
  day: DayLabel
  time: MealTime
  confirmedPortions: number
  suggestedQty: number
  finalQty?: number
  status: 'suggested' | 'confirmed'
  ingredients: string[]
  createdAt: string
}

export interface FoodDrop {
  id: string
  dish: string
  image: string
  price: number
  totalPortions: number
  claimed: number
  preorderBy: string
  prepWindow: string
  fulfilment: Fulfilment[]
  chefId: string
  active: boolean
  description: string
  cuisine: string
  createdAt: string
}

export interface MenuItem {
  id: string
  dish: string
  image: string
  price: number
  totalPortions: number
  available: boolean
  recurring: string
  cuisine: string
  description: string
  ingredients: string[]
  allergens: string[]
}

export interface SellerProfile {
  id: string
  name: string
  owner: string
  bio: string
  area: string
  verified: boolean
  verificationStatus: 'approved' | 'pending'
  rating: number
  reviewCount: number
  cuisines: string[]
  leadTime: string
  capacity: number
  deliveryRadiusKm: number
  acceptingOrders: boolean
  bankMasked: string
  notifications: {
    orders: boolean
    cravings: boolean
    payouts: boolean
  }
}

export interface AppNotification {
  id: string
  title: string
  body: string
  time: string
  read: boolean
  kind: 'order' | 'craving' | 'payout' | 'system'
}

export interface IntegrationAdapter {
  id: string
  label: string
  description: string
  status: 'simulated' | 'not_connected'
  capabilities: string[]
  note: string
}
