import { lazy } from 'react'

export const CustomerHomePage = lazy(() =>
  import('../pages/customer/CustomerHomePage').then((module) => ({ default: module.CustomerHomePage })),
)
export const CravePage = lazy(() =>
  import('../pages/customer/CravePage').then((module) => ({ default: module.CravePage })),
)
export const ReviewPage = lazy(() =>
  import('../pages/customer/ReviewPage').then((module) => ({ default: module.ReviewPage })),
)
export const CirclesPage = lazy(() =>
  import('../pages/customer/CirclesPage').then((module) => ({ default: module.CirclesPage })),
)
export const ChefsPage = lazy(() =>
  import('../pages/customer/ChefsPage').then((module) => ({ default: module.ChefsPage })),
)
export const CheckoutPage = lazy(() =>
  import('../pages/customer/CheckoutPage').then((module) => ({ default: module.CheckoutPage })),
)
export const OrdersPage = lazy(() =>
  import('../pages/customer/OrdersPage').then((module) => ({ default: module.OrdersPage })),
)
export const OrderDetailPage = lazy(() =>
  import('../pages/customer/OrderDetailPage').then((module) => ({ default: module.OrderDetailPage })),
)
export const ProfilePage = lazy(() =>
  import('../pages/customer/ProfilePage').then((module) => ({ default: module.ProfilePage })),
)
export const SellerDashboardPage = lazy(() =>
  import('../pages/seller/SellerDashboardPage').then((module) => ({ default: module.SellerDashboardPage })),
)
export const SellerCravingsPage = lazy(() =>
  import('../pages/seller/SellerCravingsPage').then((module) => ({ default: module.SellerCravingsPage })),
)
export const NewOfferPage = lazy(() =>
  import('../pages/seller/NewOfferPage').then((module) => ({ default: module.NewOfferPage })),
)
export const BatchesPage = lazy(() =>
  import('../pages/seller/BatchesPage').then((module) => ({ default: module.BatchesPage })),
)
export const SellerOrdersPage = lazy(() =>
  import('../pages/seller/SellerOrdersPage').then((module) => ({ default: module.SellerOrdersPage })),
)
export const FoodDropsPage = lazy(() =>
  import('../pages/seller/FoodDropsPage').then((module) => ({ default: module.FoodDropsPage })),
)
export const MenuPage = lazy(() =>
  import('../pages/seller/MenuPage').then((module) => ({ default: module.MenuPage })),
)
export const AnalyticsPage = lazy(() =>
  import('../pages/seller/AnalyticsPage').then((module) => ({ default: module.AnalyticsPage })),
)
export const PayoutsPage = lazy(() =>
  import('../pages/seller/PayoutsPage').then((module) => ({ default: module.PayoutsPage })),
)
export const SettingsPage = lazy(() =>
  import('../pages/seller/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)
