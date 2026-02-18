'use client'

import toast, { ToastOptions } from 'react-hot-toast'

type ToastStatus = 'success' | 'error' | 'warning' | 'info'

interface ToastParams {
  title: string
  description?: string
  status?: ToastStatus
  duration?: number
  isClosable?: boolean
  position?: ToastOptions['position']
}

export function useToast() {
  return (params: ToastParams) => {
    const { title, description, status = 'info', duration = 3000 } = params

    const message = description ? `${title}\n${description}` : title

    const options: ToastOptions = {
      duration,
    }

    switch (status) {
      case 'success':
        toast.success(message, options)
        break
      case 'error':
        toast.error(message, options)
        break
      case 'warning':
        toast(message, {
          ...options,
          icon: '!',
          style: {
            background: '#FEF3C7',
            color: '#92400E',
          },
        })
        break
      case 'info':
      default:
        toast(message, options)
        break
    }
  }
}
