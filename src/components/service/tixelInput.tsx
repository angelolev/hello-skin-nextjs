'use client'

// components/PaymentInputComponent.tsx
import React, { useState } from 'react'

interface TixelInputProps {
  id: string
  defaultValue?: string
  type?: string
  title?: string
  placeholder?: string
  onChange?: any
  value?: string
}

const TixelInput: React.FC<TixelInputProps> = ({
  id,
  defaultValue,
  type,
  title,
  placeholder,
  onChange,
  value,
}) => {
  const [isFocused, setIsFocused] = useState(false)

  const handleFocus = () => setIsFocused(true)
  const handleBlur = () => setIsFocused(false)

  return (
    <div className="relative my-5 p-3 border border-[#A4A4A4] h-[81px]">
      <label htmlFor={id} className="block m-0">
        {title}
      </label>
      <input
        id={id}
        type={type}
        placeholder={isFocused ? '' : placeholder}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={onChange}
        value={value}
        className="w-full border-none rounded-none p-0 m-0 focus:outline-none focus:ring-0 focus:border-none"
      />
    </div>
  )
}

export default TixelInput
