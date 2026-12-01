import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RootShell } from './RootShell'
import { CustomerLayout } from '../layouts/CustomerLayout'
import { SellerLayout } from '../layouts/SellerLayout'
import { LandingPage } from '../pages/LandingPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import {
  AnalyticsPage,
  BatchesPage,
  CheckoutPage,
  ChefsPage,
  CirclesPage,
  CravePage,
  CustomerHomePage,
  FoodDropsPage,
  MenuPage,
  NewOfferPage,
  OrderDetailPage,
  OrdersPage,
  PayoutsPage,
  ProfilePage,
  ReviewPage,
  SellerCravingsPage,
  SellerDashboardPage,
  SellerOrdersPage,
  SettingsPage,
} from './lazyPages'

export const router = createBrowserRouter([
  {
    element: <RootShell />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        path: '/customer',
        element: <CustomerLayout />,
        children: [
          { index: true, element: <CustomerHomePage /> },
          { path: 'crave', element: <CravePage /> },
          { path: 'crave/review', element: <ReviewPage /> },
          { path: 'circles', element: <CirclesPage /> },
          { path: 'chefs', element: <ChefsPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'orders/:id', element: <OrderDetailPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
      {
        path: '/seller',
        element: <SellerLayout />,
        children: [
          { index: true, element: <SellerDashboardPage /> },
          { path: 'cravings', element: <SellerCravingsPage /> },
          { path: 'offers/new', element: <NewOfferPage /> },
          { path: 'batches', element: <BatchesPage /> },
          { path: 'orders', element: <SellerOrdersPage /> },
          { path: 'food-drops', element: <FoodDropsPage /> },
          { path: 'menu', element: <MenuPage /> },
          { path: 'analytics', element: <AnalyticsPage /> },
          { path: 'payouts', element: <PayoutsPage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
      {
        path: '/order/:orderId',
        element: <Navigate to="/customer/orders" replace />,
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
