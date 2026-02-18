'use client'

import { forwardRef, InputHTMLAttributes } from 'react'
import clsx from 'clsx'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  isChecked?: boolean
  size?: 'sm' | 'md' | 'lg'
  children?: React.ReactNode
  className?: string
}

const sizeClasses = {
  sm: {
    box: 'w-4 h-4',
    label: 'text-sm',
  },
  md: {
    box: 'w-5 h-5',
    label: 'text-base',
  },
  lg: {
    box: 'w-5 h-5 lg:w-6 lg:h-6',
    label: 'text-xs lg:text-lg',
  },
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ isChecked, checked, size = 'md', children, className, onChange, ...props }, ref) => {
    const isControlled = isChecked !== undefined ? isChecked : checked

    return (
      <label className={clsx('flex items-start gap-3 cursor-pointer', className)}>
        <div className="relative flex-shrink-0 mt-0.5">
          <input
            ref={ref}
            type="checkbox"
            checked={isControlled}
            onChange={onChange}
            className="sr-only peer"
            {...props}
          />
          <div
            className={clsx(
              'rounded border border-[#696463] transition-colors',
              'peer-checked:bg-sage-green peer-checked:border-sage-green',
              'peer-focus-visible:ring-2 peer-focus-visible:ring-sage-green peer-focus-visible:ring-offset-2',
              sizeClasses[size].box,
            )}
          />
          <svg
            className={clsx(
              'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
              'w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity',
              size === 'lg' && 'lg:w-4 lg:h-4',
            )}
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 6l3 3 5-5" />
          </svg>
        </div>
        {children && (
          <span className={clsx('text-brand-primary', sizeClasses[size].label)}>{children}</span>
        )}
      </label>
    )
  },
)

Checkbox.displayName = 'Checkbox'

export default Checkbox
