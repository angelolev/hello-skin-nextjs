'use client'

// components/PaymentInputComponent.tsx
import React, { useState } from 'react'
import clsx from 'clsx'
import Button from '../button'
import DeleteIcon from '../shared/DeleteIcon'

interface PaymentInputComponentProps {
  id: string
  defaultValue?: string
  type?: string
  title?: string
  placeholder?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  value?: string
  showButton?: boolean
  buttonClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
  btnDisable?: boolean
  isNewDesign?: boolean
  isApplied?: boolean
  appliedCode?: string
  onRemove?: () => void
  error?: string
  hasError?: boolean
}

const PaymentInputComponent: React.FC<PaymentInputComponentProps> = ({
  id,
  defaultValue,
  type,
  title,
  placeholder,
  onChange,
  value,
  showButton = false,
  buttonClick,
  btnDisable = false,
  isNewDesign = false,
  isApplied = false,
  appliedCode,
  onRemove,
  error,
  hasError,
}) => {
  const [isFocused, setIsFocused] = useState(false)

  const handleFocus = () => setIsFocused(true)
  const handleBlur = () => setIsFocused(false)

  return (
    <div
      className={clsx(
        'relative',
        isNewDesign ? 'border-b border-[#5d5959]' : 'border border-[#5d5959]',
        (hasError || error) && 'border-red-500',
      )}
    >
      <label htmlFor={id} className="mb-4 block text-base font-light">
        {title}
      </label>
      {isApplied && appliedCode ? (
        <div className="flex items-center justify-between py-2 text-sm lg:text-base">
          <span className="font-normal text-[#5D5959]">{appliedCode}</span>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[#A8BAB2]">Applied</span>
            <DeleteIcon onClick={onRemove || (() => {})} />
          </div>
        </div>
      ) : (
        <>
          <input
            id={id}
            type={type}
            placeholder={isFocused ? '' : placeholder}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={onChange}
            value={value}
            className={clsx(
              'w-full border-none bg-transparent pb-2 px-0 text-sm font-normal leading-normal outline-none',
              'lg:text-base',
              'placeholder:text-sm placeholder:lg:text-base placeholder:text-[#707070]',
              'focus:border-none focus:outline-none focus:ring-0',
            )}
          />
          <div className="absolute bottom-0 right-0">
            {showButton && (
              <Button
                e2eTitle="apply"
                onClick={buttonClick}
                isDisable={btnDisable}
                noHoverEffect={isNewDesign}
                className={clsx(
                  'h-auto py-2 px-0',
                  isNewDesign && [
                    'bg-transparent',
                    '!text-[#5D5959]',
                    'border-none',
                    'underline',
                    'capitalize',
                    'font-light',
                    'mt-5',
                    'disabled:bg-transparent disabled:opacity-40 disabled:!text-[#5D5959]',
                    'hover:!text-[#966A66] hover:bg-transparent hover:underline hover:shadow-none hover:border-transparent',
                    'active:!text-[#966A66] active:bg-transparent active:underline active:shadow-none active:border-transparent',
                  ],
                )}
              >
                Apply
              </Button>
            )}
          </div>
        </>
      )}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

export default PaymentInputComponent
