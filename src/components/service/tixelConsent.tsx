'use client'

import clsx from 'clsx'
import styles from '../modal/modal.module.scss'

interface ModalComponentProps {
  isOpen: boolean
  onOpen?: () => void
  onClose: () => void
  isDark?: boolean
  sizes?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full' | '2xl' | '3xl' | '4xl' | '6xl' | '8xl'
  closeOnOverlayClick?: boolean
  isFullHeight?: boolean
  children?: React.ReactNode
  headingText?: string
  isShowClose?: boolean
  isCentered?: boolean
  stylesProps?: React.CSSProperties
  e2eTitle: string
  onOverlayClick?: () => void
  headerBorder?: boolean
  width?: string
  closeSx?: React.CSSProperties
}

const TixelConsent: React.FC<ModalComponentProps> = ({
  isOpen,
  onClose,
  closeOnOverlayClick = true,
  sizes = 'sm',
  children,
  headingText,
  isShowClose = true,
  isCentered = true,
  stylesProps,
  e2eTitle,
  headerBorder = false,
  onOverlayClick,
  width,
  closeSx,
}) => {
  if (!isOpen) return null

  const handleOverlayClick = () => {
    if (closeOnOverlayClick) {
      onClose()
    }
    onOverlayClick?.()
  }

  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  return (
    <div
      className={clsx(
        'fixed inset-0 z-50 flex items-center justify-center',
        isCentered ? 'items-center' : 'items-start',
      )}
      onClick={handleOverlayClick}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-[rgb(242,237,235)]/50 backdrop-blur-[10px]" />

      {/* Modal Content */}
      <div
        className={clsx(
          'relative my-[37px] w-full lg:w-[672px] max-w-full lg:max-w-[672px]',
          'h-[50vh] lg:h-[80vh] rounded-none',
          'shadow-[0px_4px_16px_rgba(110,110,110,0.25)]',
          'overflow-hidden overflow-y-scroll no-scrollbar bg-white',
        )}
        style={stylesProps}
        data-e2e={e2eTitle}
        onClick={handleContentClick}
      >
        {/* Header */}
        {headingText && (
          <div
            className={clsx(
              'text-base text-start font-semibold text-brand-primary p-5 h-[60px]',
              'flex justify-between items-center',
              headerBorder ? 'border-b border-border-secondary' : '',
            )}
          >
            <span>{headingText}</span>
          </div>
        )}

        {/* Body */}
        <div className="border-border-secondary p-4 lg:p-8 overflow-hidden w-full">
          {/* Close Button */}
          {isShowClose && (
            <button
              onClick={onClose}
              className="text-peach hover:border-none border-none h-6 w-6 z-10 focus:outline-none focus:ring-0 flex items-center justify-start"
              style={closeSx}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
          <div className={clsx('border-border-secondary', styles['modalBody'])}>{children}</div>
        </div>
      </div>
    </div>
  )
}

export default TixelConsent
