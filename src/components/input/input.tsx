'use client'

import { useState, ReactElement, CSSProperties } from 'react'
import { FaRegEye, FaEyeSlash } from 'react-icons/fa'
import clsx from 'clsx'

interface InputProps {
  autoFocus?: boolean
  label?: string
  type?: string
  name?: string
  error?: string | null
  placeholder?: string
  rightIcon?: string | ReactElement
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void
  value?: string
  e2eTitle: string
  style?: CSSProperties
  defaultValue?: string
  required?: boolean
  spellCheck?: boolean
  className?: string
}

const InputField = (props: InputProps) => {
  const {
    autoFocus = false,
    value,
    label,
    type = 'text',
    name,
    error,
    placeholder,
    rightIcon,
    onChange,
    onBlur,
    e2eTitle,
    style,
    defaultValue,
    required,
    spellCheck = false,
    className,
  } = props

  const [showPassword, setShowPassword] = useState(false)

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev)
  }

  return (
    <div className="relative">
      {label && (
        <label
          htmlFor={name}
          className="block text-brand-primary font-semibold text-sm lg:text-[30px] mb-1"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          style={style}
          name={name}
          onBlur={onBlur}
          className={clsx(
            'w-full bg-transparent border-b border-[#5D5959]',
            'py-2',
            'text-brand-primary font-light text-base',
            'placeholder:text-[#707070]',
            'focus:outline-none focus:ring-0 focus:border-card-border',
            className,
          )}
          type={type !== 'password' ? type : showPassword ? 'text' : 'password'}
          onChange={onChange}
          value={value}
          placeholder={placeholder}
          data-e2e={e2eTitle}
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          required={required}
          spellCheck={spellCheck}
        />
        {type === 'password' && (
          <span
            className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
            onClick={togglePasswordVisibility}
          >
            {showPassword ? <FaEyeSlash /> : <FaRegEye />}
          </span>
        )}
        {rightIcon && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2">{rightIcon}</span>
        )}
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  )
}

export default InputField
