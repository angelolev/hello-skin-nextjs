'use client'

import { useEffect, useRef, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { IoClose } from 'react-icons/io5'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '6xl' | '8xl' | 'full'
  closeOnOverlayClick?: boolean
  isCentered?: boolean
  onOverlayClick?: () => void
}

const sizeClasses: Record<string, string> = {
  xs: 'max-w-xs',
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '6xl': 'max-w-6xl',
  '8xl': 'max-w-[90rem]',
  full: 'max-w-full',
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  size = 'md',
  closeOnOverlayClick = true,
  isCentered = true,
  onOverlayClick,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === overlayRef.current) {
      onOverlayClick?.()
      if (closeOnOverlayClick) {
        onClose()
      }
    }
  }

  if (!isOpen) return null

  return createPortal(
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className={clsx(
        'fixed inset-0 z-50 overflow-y-auto',
        'bg-[rgb(242_237_235_/_50%)] backdrop-blur-[10px]',
        isCentered && 'flex items-center justify-center',
      )}
      role="dialog"
      aria-modal="true"
    >
      <div className={clsx('relative w-full p-4', sizeClasses[size])}>{children}</div>
    </div>,
    document.body,
  )
}

interface ModalContentProps {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
  'data-e2e'?: string
}

export const ModalContent: React.FC<ModalContentProps> = ({
  children,
  className,
  style,
  'data-e2e': dataE2e,
}) => {
  return (
    <div
      data-e2e={dataE2e}
      style={style}
      className={clsx(
        'relative bg-white w-full my-9',
        'rounded-tr-[110px] rounded-bl-[110px] lg:rounded-tr-[245px] lg:rounded-bl-[245px]',
        'shadow-[0px_4px_16px_rgba(110,110,110,0.25)]',
        'overflow-hidden',
        className,
      )}
    >
      {children}
    </div>
  )
}

interface ModalHeaderProps {
  children: ReactNode
  className?: string
  borderBottom?: boolean
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({
  children,
  className,
  borderBottom = false,
}) => {
  return (
    <div
      className={clsx(
        'flex items-center justify-between',
        'text-base font-semibold text-brand-primary',
        'p-5 h-[60px]',
        borderBottom && 'border-b border-gray-200',
        className,
      )}
    >
      {children}
    </div>
  )
}

interface ModalBodyProps {
  children: ReactNode
  className?: string
}

export const ModalBody: React.FC<ModalBodyProps> = ({ children, className }) => {
  return (
    <div className={clsx('p-4 lg:p-8 w-full no-scrollbar', className)}>
      <div className="mt-[22px] mb-10">{children}</div>
    </div>
  )
}

interface ModalCloseButtonProps {
  onClose: () => void
  className?: string
}

export const ModalCloseButton: React.FC<ModalCloseButtonProps> = ({ onClose, className }) => {
  return (
    <button
      type="button"
      onClick={onClose}
      className={clsx(
        'text-peach',
        'h-6 w-6 z-10',
        'flex items-center justify-center',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-green',
        'hover:opacity-70 transition-opacity',
        className,
      )}
      aria-label="Close modal"
    >
      <IoClose className="w-5 h-5" />
    </button>
  )
}

interface ModalOverlayProps {
  className?: string
}

export const ModalOverlay: React.FC<ModalOverlayProps> = () => {
  return null
}

export default Modal
