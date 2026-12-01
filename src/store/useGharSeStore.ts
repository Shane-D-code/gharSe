import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AppNotification,
  BatchPlan,
  Craving,
  CustomerArea,
  CustomerProfile,
  DemandCircle,
  ExtractedCraving,
  FoodDrop,
  Fulfilment,
  MenuItem,
  Offer,
  Order,
  OrderStatus,
  SellerProfile,
  TasteMemory,
} from '../types'
import { seedCircles } from '../data/mockCravings'
import { seedOffers } from '../data/mockOffers'
import { seedOrders } from '../data/mockOrders'
import { seedBatches, seedTasteMemory } from '../data/mockBatches'
import {
  seedFoodDrops,
  seedMenu,
  seedNotifications,
  seedSeller,
} from '../data/mockSeller'
import { buildCircleFor, matchesExistingCircle } from '../services/craving/matching'
import { getBatchRecommendation } from '../services/forecast/batchPlanner'
import { nowLabel, uid } from '../utils/cn'

export interface ActiveExtraction {
  input: string
  extracted: ExtractedCraving
}

interface PlaceOrderInput {
  offerId: string
  quantity: number
  fulfilment: Fulfilment
  address: string
  notes: string
}

interface NewOfferInput {
  dish: string
  description: string
  cuisine: string
  price: number
  portions: number
  day: Offer['day']
  time: string
  fulfilment: Fulfilment[]
  ingredients: string[]
  allergens: string[]
  circleId?: string
  image: string
  kind?: Offer['kind']
}

interface NewFoodDropInput {
  dish: string
  description: string
  cuisine: string
  price: number
  totalPortions: number
  preorderBy: string
  prepWindow: string
  fulfilment: Fulfilment[]
  image: string
}

interface NewMenuItemInput {
  dish: string
  description: string
  cuisine: string
  price: number
  totalPortions: number
  recurring: string
  ingredients: string[]
  allergens: string[]
  image: string
}

export interface GharSeState {
  customer: CustomerProfile
  tasteMemory: TasteMemory
  seller: SellerProfile
  cravingDraft: string
  activeExtraction: ActiveExtraction | null
  activeCravingId: string | null
  activeCircleId: string | null
  lastOrderId: string | null
  cravings: Craving[]
  circles: DemandCircle[]
  offers: Offer[]
  orders: Order[]
  favourites: string[]
  chefFavourites: string[]
  menu: MenuItem[]
  foodDrops: FoodDrop[]
  batches: BatchPlan[]
  notifications: AppNotification[]

  setArea: (area: CustomerArea) => void
  setCravingDraft: (draft: string) => void
  setActiveExtraction: (value: ActiveExtraction | null) => void
  commitCraving: (extracted: ExtractedCraving) => { craving: Craving; circle: DemandCircle }
  joinCircle: (circleId: string) => void
  toggleFavourite: (offerId: string) => void
  toggleChefFavourite: (chefId: string) => void
  addOffer: (input: NewOfferInput) => Offer
  placeOrder: (input: PlaceOrderInput) => Order
  updateOrderStatus: (orderId: string, status: OrderStatus) => void
  cancelOrder: (orderId: string, reason?: string) => void
  addAddress: (address: { label: string; line: string; area: CustomerArea }) => void
  updateCustomer: (patch: Partial<CustomerProfile>) => void
  setDefaultAddress: (addressId: string) => void
  removeAddress: (addressId: string) => void
  updateTasteMemory: (patch: Partial<TasteMemory>) => void
  createFoodDrop: (input: NewFoodDropInput) => FoodDrop
  toggleFoodDrop: (dropId: string) => void
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void
  addMenuItem: (input: NewMenuItemInput) => MenuItem
  confirmBatch: (batchId: string, quantity: number) => void
  updateSeller: (patch: Partial<SellerProfile>) => void
  markNotificationsRead: () => void
  resetDemo: () => void
}

const buildCustomer = (): CustomerProfile => ({
  id: 'ananya',
  name: 'Ananya Sharma',
  phone: '+91 98450 12345',
  email: 'ananya@example.com',
  area: 'Indiranagar',
  avatarTone: 'coral',
  addresses: [
    {
      id: 'addr_home',
      label: 'Home',
      line: '12, 4th Cross, Indiranagar, Bengaluru 560038',
      area: 'Indiranagar',
      isDefault: true,
    },
    {
      id: 'addr_work',
      label: 'Work',
      line: 'WeWork, 12th Main, Indiranagar, Bengaluru 560008',
      area: 'Indiranagar',
      isDefault: false,
    },
  ],
  joinedOn: 'March 2025',
})

const buildInitialData = () => ({
  customer: buildCustomer(),
  tasteMemory: { ...seedTasteMemory },
  seller: { ...seedSeller, notifications: { ...seedSeller.notifications } },
  cravingDraft: '',
  activeExtraction: null,
  activeCravingId: null,
  activeCircleId: null,
  lastOrderId: null,
  cravings: [] as Craving[],
  circles: seedCircles.map((circle) => ({ ...circle, members: [...circle.members] })),
  offers: seedOffers.map((offer) => ({ ...offer })),
  orders: seedOrders.map((order) => ({ ...order, statusHistory: [...order.statusHistory] })),
  favourites: ['offer_rajma_maa'],
  chefFavourites: ['maa', 'bengola'],
  menu: seedMenu.map((item) => ({ ...item })),
  foodDrops: seedFoodDrops.map((drop) => ({ ...drop })),
  batches: seedBatches.map((batch) => ({ ...batch })),
  notifications: seedNotifications.map((notification) => ({ ...notification })),
})

const liveSellerOrders = (orders: Order[]) =>
  orders.filter((order) => order.chefId === 'maa' && order.source === 'live' && order.status !== 'cancelled')

export const useGharSeStore = create<GharSeState>()(
  persist(
    (set, get) => ({
      ...buildInitialData(),

      setArea: (area) =>
        set((state) => ({
          customer: { ...state.customer, area },
        })),

      setCravingDraft: (cravingDraft) => set({ cravingDraft }),

      setActiveExtraction: (activeExtraction) => set({ activeExtraction }),

      commitCraving: (extracted) => {
        const state = get()
        const input = state.activeExtraction?.input ?? state.cravingDraft ?? ''
        const existing = matchesExistingCircle(
          state.circles,
          extracted.dish,
          extracted.area,
          extracted.day,
          extracted.time,
        )
        const circle =
          existing ??
          buildCircleFor({
            dish: extracted.dish,
            cuisine: extracted.cuisine,
            area: extracted.area,
            day: extracted.day,
            time: extracted.time,
          })

        const craving: Craving = {
          id: uid('craving'),
          customerId: state.customer.id,
          customerName: state.customer.name,
          rawInput: input,
          dish: extracted.dish,
          cuisine: extracted.cuisine,
          style: extracted.style,
          day: extracted.day,
          time: extracted.time,
          budget: extracted.budget,
          quantity: extracted.quantity,
          area: extracted.area,
          radiusKm: circle.radiusKm,
          createdAt: 'Just now',
          status: 'open',
          circleId: circle.id,
        }

        set({
          cravings: [craving, ...state.cravings],
          circles: existing
            ? state.circles.map((item) =>
                item.id === existing.id
                  ? {
                      ...item,
                      members: item.members.some((member) =>
                        member.name.startsWith('Ananya'),
                      )
                        ? item.members
                        : [...item.members, { name: 'Ananya S.', tone: 'coral' }],
                    }
                  : item,
              )
            : [circle, ...state.circles],
          activeCravingId: craving.id,
          activeCircleId: circle.id,
          cravingDraft: '',
          notifications: [
            {
              id: uid('notif'),
              title: 'Demand circle updated',
              body: `${circle.estimatedRequests} people nearby are now craving ${extracted.dish}.`,
              time: 'Just now',
              read: false,
              kind: 'craving',
            },
            ...state.notifications,
          ],
        })

        return { craving, circle }
      },

      joinCircle: (circleId) => {
        const state = get()
        set({
          circles: state.circles.map((circle) =>
            circle.id === circleId
              ? {
                  ...circle,
                  joined: true,
                  members: circle.members.some((member) => member.name.startsWith('Ananya'))
                    ? circle.members
                    : [{ name: 'Ananya S.', tone: 'coral' }, ...circle.members],
                }
              : circle,
          ),
          notifications: [
            {
              id: uid('notif'),
              title: "You're in this craving",
              body: 'We’ll nudge nearby home chefs and show their offers here.',
              time: 'Just now',
              read: false,
              kind: 'craving',
            },
            ...state.notifications,
          ],
        })
      },

      toggleFavourite: (offerId) =>
        set((state) => ({
          favourites: state.favourites.includes(offerId)
            ? state.favourites.filter((id) => id !== offerId)
            : [...state.favourites, offerId],
        })),

      toggleChefFavourite: (chefId) =>
        set((state) => ({
          chefFavourites: state.chefFavourites.includes(chefId)
            ? state.chefFavourites.filter((id) => id !== chefId)
            : [...state.chefFavourites, chefId],
        })),

      addOffer: (input) => {
        const state = get()
        const offer: Offer = {
          id: uid('offer'),
          chefId: 'maa',
          chefName: state.seller.name,
          dish: input.dish,
          cuisine: input.cuisine,
          description: input.description,
          price: input.price,
          portions: input.portions,
          day: input.day,
          time: input.time,
          fulfilment: input.fulfilment,
          image: input.image,
          ingredients: input.ingredients,
          allergens: input.allergens,
          rating: state.seller.rating,
          reviewCount: state.seller.reviewCount,
          verified: state.seller.verified,
          distanceKm: 0.8,
          tags: ['New offer', 'Home chef'],
          kind: input.kind ?? 'daily',
          circleId: input.circleId,
          createdAt: 'Just now',
        }
        set({
          offers: [offer, ...state.offers],
          notifications: [
            {
              id: uid('notif'),
              title: `Offer sent · ${input.dish}`,
              body: `₹${input.price} per portion is now live for nearby customers.`,
              time: 'Just now',
              read: false,
              kind: 'craving',
            },
            ...state.notifications,
          ],
        })
        return offer
      },

      placeOrder: (input) => {
        const state = get()
        const offer = state.offers.find((item) => item.id === input.offerId)
        if (!offer) throw new Error('Offer not found')
        const quantity = Math.max(1, Math.min(input.quantity, offer.portions))
        const code = `GHS-${4827 + liveSellerOrders(state.orders).length}`
        const time = `${nowLabel()}`
        const order: Order = {
          id: uid('order'),
          code,
          offerId: offer.id,
          dish: offer.dish,
          image: offer.image,
          chefId: offer.chefId,
          chefName: offer.chefName,
          customerId: state.customer.id,
          customerName: state.customer.name,
          quantity,
          unitPrice: offer.price,
          total: offer.price * quantity,
          status: 'confirmed',
          fulfilment: input.fulfilment,
          address: input.address,
          notes: input.notes,
          day: offer.day,
          time: offer.time,
          createdAt: `Today, ${time}`,
          updatedAt: `Today, ${time}`,
          statusHistory: [{ status: 'confirmed', at: `Today, ${time}` }],
          circleId: offer.circleId,
          source: 'live',
          partner: input.fulfilment === 'delivery' ? 'GharSe rider (simulated)' : undefined,
        }

        set({
          orders: [order, ...state.orders],
          lastOrderId: order.id,
          offers: state.offers.map((item) =>
            item.id === offer.id ? { ...item, portions: Math.max(0, item.portions - quantity) } : item,
          ),
          circles: state.circles.map((circle) =>
            circle.id === offer.circleId
              ? { ...circle, confirmedReservations: circle.confirmedReservations + quantity }
              : circle,
          ),
          batches: state.batches.map((batch) => {
            if (batch.dish !== offer.dish) return batch
            const confirmedPortions = batch.confirmedPortions + quantity
            return {
              ...batch,
              confirmedPortions,
              suggestedQty: getBatchRecommendation({ ...batch, confirmedPortions }).suggestedQty,
            }
          }),
          notifications: [
            {
              id: uid('notif'),
              title: `New reservation · ${offer.dish}`,
              body: `${state.customer.name} reserved ${quantity} portion${quantity > 1 ? 's' : ''} for ${offer.day.toLowerCase()} ${offer.time}.`,
              time: 'Just now',
              read: false,
              kind: 'order',
            },
            ...state.notifications,
          ],
        })
        return order
      },

      updateOrderStatus: (orderId, status) => {
        const state = get()
        const order = state.orders.find((item) => item.id === orderId)
        if (!order || order.status === status) return
        const at = `Today, ${nowLabel()}`
        set({
          orders: state.orders.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  status,
                  updatedAt: at,
                  statusHistory: [
                    ...item.statusHistory.filter((event) => event.status !== status),
                    { status, at },
                  ],
                }
              : item,
          ),
          notifications:
            order.source === 'live'
              ? [
                  {
                    id: uid('notif'),
                    title: `${order.code} · ${status === 'preparing' ? 'in the kitchen' : status.replaceAll('_', ' ')}`,
                    body: `${order.customerName}’s ${order.dish} has been updated.`,
                    time: 'Just now',
                    read: false,
                    kind: 'order',
                  },
                  ...state.notifications,
                ]
              : state.notifications,
        })
      },

      cancelOrder: (orderId, reason) => {
        const state = get()
        const order = state.orders.find((item) => item.id === orderId)
        if (!order) return
        const at = `Today, ${nowLabel()}`
        set({
          orders: state.orders.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  status: 'cancelled',
                  updatedAt: at,
                  statusHistory: [...item.statusHistory, { status: 'cancelled', at }],
                }
              : item,
          ),
          offers:
            order.source === 'live'
              ? state.offers.map((offer) =>
                  offer.id === order.offerId
                    ? { ...offer, portions: offer.portions + order.quantity }
                    : offer,
                )
              : state.offers,
          circles:
            order.source === 'live' && order.circleId
              ? state.circles.map((circle) =>
                  circle.id === order.circleId
                    ? {
                        ...circle,
                        confirmedReservations: Math.max(
                          0,
                          circle.confirmedReservations - order.quantity,
                        ),
                      }
                    : circle,
                )
              : state.circles,
          batches:
            order.source === 'live'
              ? state.batches.map((batch) => {
                  if (batch.dish !== order.dish) return batch
                  const confirmedPortions = Math.max(0, batch.confirmedPortions - order.quantity)
                  return {
                    ...batch,
                    confirmedPortions,
                    suggestedQty: getBatchRecommendation({
                      ...batch,
                      confirmedPortions,
                    }).suggestedQty,
                  }
                })
              : state.batches,
          notifications: [
            {
              id: uid('notif'),
              title: `Reservation cancelled · ${order.code}`,
              body: reason || 'Cancelled by the customer in this demo.',
              time: 'Just now',
              read: false,
              kind: 'order',
            },
            ...state.notifications,
          ],
        })
      },

      addAddress: (address) =>
        set((state) => ({
          customer: {
            ...state.customer,
            addresses: [
              ...state.customer.addresses,
              {
                id: uid('addr'),
                label: address.label,
                line: address.line,
                area: address.area,
                isDefault: state.customer.addresses.length === 0,
              },
            ],
          },
        })),

      updateCustomer: (patch) =>
        set((state) => ({ customer: { ...state.customer, ...patch } })),

      setDefaultAddress: (addressId) =>
        set((state) => {
          const nextDefault = state.customer.addresses.find(
            (address) => address.id === addressId,
          )
          return {
            customer: {
              ...state.customer,
              area: nextDefault?.area ?? state.customer.area,
              addresses: state.customer.addresses.map((address) => ({
                ...address,
                isDefault: address.id === addressId,
              })),
            },
          }
        }),

      removeAddress: (addressId) =>
        set((state) => {
          const removed = state.customer.addresses.find(
            (address) => address.id === addressId,
          )
          const remaining = state.customer.addresses.filter(
            (address) => address.id !== addressId,
          )
          const addresses =
            removed?.isDefault && remaining.length > 0
              ? remaining.map((address, index) => ({
                  ...address,
                  isDefault: index === 0,
                }))
              : remaining
          return { customer: { ...state.customer, addresses } }
        }),

      updateTasteMemory: (patch) =>
        set((state) => ({ tasteMemory: { ...state.tasteMemory, ...patch } })),

      createFoodDrop: (input) => {
        const state = get()
        const drop: FoodDrop = {
          id: uid('drop'),
          dish: input.dish,
          image: input.image,
          price: input.price,
          totalPortions: input.totalPortions,
          claimed: 0,
          preorderBy: input.preorderBy,
          prepWindow: input.prepWindow,
          fulfilment: input.fulfilment,
          chefId: 'maa',
          active: true,
          description: input.description,
          cuisine: input.cuisine,
          createdAt: 'Just now',
        }
        set({ foodDrops: [drop, ...state.foodDrops] })
        return drop
      },

      toggleFoodDrop: (dropId) =>
        set((state) => ({
          foodDrops: state.foodDrops.map((drop) =>
            drop.id === dropId ? { ...drop, active: !drop.active } : drop,
          ),
        })),

      updateMenuItem: (id, patch) =>
        set((state) => ({
          menu: state.menu.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),

      addMenuItem: (input) => {
        const state = get()
        const item: MenuItem = {
          id: uid('menu'),
          dish: input.dish,
          image: input.image,
          price: input.price,
          totalPortions: input.totalPortions,
          available: true,
          recurring: input.recurring,
          cuisine: input.cuisine,
          description: input.description,
          ingredients: input.ingredients,
          allergens: input.allergens,
        }
        set({ menu: [item, ...state.menu] })
        return item
      },

      confirmBatch: (batchId, quantity) =>
        set((state) => ({
          batches: state.batches.map((batch) =>
            batch.id === batchId
              ? {
                  ...batch,
                  finalQty: quantity,
                  suggestedQty: quantity,
                  status: 'confirmed',
                }
              : batch,
          ),
          notifications: [
            {
              id: uid('notif'),
              title: 'Batch confirmed',
              body: `${quantity} portions planned. Prep checklist is ready in Batch Planner.`,
              time: 'Just now',
              read: false,
              kind: 'system',
            },
            ...state.notifications,
          ],
        })),

      updateSeller: (patch) => set((state) => ({ seller: { ...state.seller, ...patch } })),

      markNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((notification) => ({
            ...notification,
            read: true,
          })),
        })),

      resetDemo: () => set({ ...buildInitialData() }),
    }),
    {
      name: 'gharse-demo-v1',
      version: 1,
      partialize: (state) => ({
        customer: state.customer,
        tasteMemory: state.tasteMemory,
        seller: state.seller,
        cravingDraft: state.cravingDraft,
        activeExtraction: state.activeExtraction,
        activeCravingId: state.activeCravingId,
        activeCircleId: state.activeCircleId,
        lastOrderId: state.lastOrderId,
        cravings: state.cravings,
        circles: state.circles,
        offers: state.offers,
        orders: state.orders,
        favourites: state.favourites,
        chefFavourites: state.chefFavourites,
        menu: state.menu,
        foodDrops: state.foodDrops,
        batches: state.batches,
        notifications: state.notifications,
      }),
    },
  ),
)

export const selectLiveSellerMetrics = (state: GharSeState) => {
  const maaOrders = state.orders.filter(
    (order) => order.chefId === 'maa' && order.status !== 'cancelled',
  )
  const liveOrders = state.orders.filter(
    (order) => order.chefId === 'maa' && order.source === 'live' && order.status !== 'cancelled',
  )
  const liveRevenue = liveOrders.reduce((sum, order) => sum + order.total, 0)
  return {
    confirmedOrders: 24 + liveOrders.length,
    earnings: 2640 + liveRevenue,
    activeBatches: state.batches.length,
    rating: state.seller.rating,
    totalMaaOrders: maaOrders.length,
    liveOrders: liveOrders.length,
    liveRevenue,
  }
}

export const selectCustomerOrders = (state: GharSeState) =>
  state.orders.filter((order) => order.customerId === state.customer.id)
