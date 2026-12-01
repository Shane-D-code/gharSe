import { RouterProvider } from 'react-router-dom'
import { Toaster } from '../components/shared/Toaster'
import { router } from './router'

export function App() {
  return (
    <>
      <Toaster />
      <RouterProvider router={router} />
    </>
  )
}
