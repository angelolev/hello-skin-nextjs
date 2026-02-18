'use client'

import React, { forwardRef, CSSProperties } from 'react'
import clsx from 'clsx'

type ButtonProps = {
  onClick?: () => void
  e2eTitle?: string
  children?: React.ReactNode
  style?: CSSProperties
  type?: 'button' | 'reset' | 'submit'
  isDisabled?: boolean
  isDisable?: boolean // backward compatibility alias
  colorScheme?: 'primary' | 'secondary'
  variant?: 'solid' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  leftIcon?: React.ReactElement
  className?: string
  noHoverEffect?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  const {
    onClick,
    children,
    e2eTitle,
    style,
    type = 'button',
    isDisabled: isDisabledProp,
    isDisable,
    colorScheme = 'primary',
    variant = 'solid',
    size = 'md',
    leftIcon,
    className,
    noHoverEffect = false,
  } = props

  const isDisabled = isDisabledProp ?? isDisable ?? false
  const isSolid = variant === 'solid'
  const isGhost = variant === 'ghost'

  // Size classes
  const sizeClasses = {
    sm: 'text-[14px] lg:text-xs rounded-[25px]',
    md: 'text-sm rounded-[50px]',
    lg: 'text-[10px] md:text-[19px] rounded-[50px]',
  }

  // Color scheme classes for background, border, and text
  const colorClasses = {
    primary: {
      solid: 'bg-peach border-peach text-white font-semibold',
      outline: 'bg-transparent border-peach text-peach',
      ghost: 'bg-transparent border-peach text-inherit',
    },
    secondary: {
      solid: 'bg-sage-green border-sage-green text-white',
      outline: 'bg-transparent border-sage-green text-sage-green',
      ghost: 'bg-transparent border-sage-green text-inherit',
    },
  }

  // Hover classes
  const hoverClasses = noHoverEffect
    ? ''
    : 'hover:bg-[#696964] hover:border-[#696964] hover:text-white hover:shadow-[0_6px_20px_#00000040]'

  // Active classes
  const activeClasses = noHoverEffect
    ? ''
    : 'active:bg-[#5a5a55] active:border-[#5a5a55] active:text-white active:shadow-[0_4px_15px_#00000040]'

  // Disabled classes
  const disabledClasses = isDisabled
    ? clsx(
        'opacity-50 cursor-not-allowed',
        isSolid
          ? colorScheme === 'primary'
            ? 'bg-peach text-[#666666]'
            : 'bg-disabled'
          : 'bg-transparent',
        colorScheme === 'primary' ? 'border-peach' : 'border-disabled',
        'hover:shadow-none',
      )
    : ''

  return (
    <button
      ref={ref}
      data-e2e={e2eTitle}
      disabled={isDisabled}
      className={clsx(
        'inline-flex items-center justify-center border w-fit transition-all duration-300 ease-in-out focus:outline-none px-12 py-3',
        sizeClasses[size],
        !isDisabled && colorClasses[colorScheme][variant],
        !isDisabled && hoverClasses,
        !isDisabled && activeClasses,
        disabledClasses,
        className,
      )}
      style={style}
      onClick={onClick}
      type={type}
    >
      {leftIcon && <span className="mr-2">{leftIcon}</span>}
      {children}
    </button>
  )
})

Button.displayName = 'Button'

export default Button
