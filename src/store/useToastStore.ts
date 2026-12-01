import { create } from 'zustand'
import { uid } from '../utils/cn'

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

interface ToastState {
  toasts: ToastItem[]
  push: (toast: Omit<ToastItem, 'id'>) => string
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) => {
    const id = uid('toast')
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }))
    return id
  },
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

type ToastOptions = { description?: string; duration?: number }

const notify = (title: string, variant: ToastVariant, options?: ToastOptions) => {
  const id = useToastStore.getState().push({
    title,
    description: options?.description,
    variant,
  })
  window.setTimeout(() => {
    useToastStore.getState().dismiss(id)
  }, options?.duration ?? 3800)
}

export const toast = {
  success: (title: string, options?: ToastOptions) => notify(title, 'success', options),
  error: (title: string, options?: ToastOptions) => notify(title, 'error', options),
  info: (title: string, options?: ToastOptions) => notify(title, 'info', options),
}
