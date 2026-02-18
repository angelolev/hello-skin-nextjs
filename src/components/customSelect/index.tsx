'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import { useOutsideClick } from '@/hooks/useOutsideClick'
import { CartAvailableBookableItemStaffVariant } from '../../types/staff'

interface CustomSelectProps {
  options: CartAvailableBookableItemStaffVariant[]
  value: string
  onChange: (value: string) => void
  setSelectedSpecialist?: any
}

const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  setSelectedSpecialist,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  const selectRef = useRef<HTMLDivElement>(null)
  // Memoize options list to prevent unnecessary re-renders
  const optionItems = useMemo(() => options || [], [options])

  // Handle outside click to close the dropdown
  useOutsideClick({
    ref: selectRef,
    handler: () => setIsOpen(false),
  })

  // Keyboard navigation for the dropdown
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return

      switch (event.key) {
        case 'ArrowDown':
          setFocusedIndex((prev) => Math.min(prev === null ? 0 : prev + 1, optionItems.length - 1))
          break
        case 'ArrowUp':
          setFocusedIndex((prev) => Math.max(prev === null ? optionItems.length - 1 : prev - 1, 0))
          break
        case 'Enter':
          if (focusedIndex !== null) {
            onChange(optionItems[focusedIndex]?.value)
            setIsOpen(false)
          }
          break
        default:
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, focusedIndex, optionItems, onChange])

  // Handle selection of an option
  const handleSelect = (optionValue: string) => {
    onChange(optionValue)
    setIsOpen(false)
  }

  return (
    <div ref={selectRef} className="relative w-full">
      {/* Selected Box */}
      <div
        className="p-3 border border-[#C1948F] w-full rounded-[10px] lg:rounded-[24px] text-[11px] lg:text-[20px] text-[#363434] h-[37px] lg:h-[60px] cursor-pointer hover:bg-gray-100 flex items-center justify-between"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <div className="flex items-center gap-2">
          <span>
            {value !== ''
              ? optionItems.find((opt) => opt.id === value)?.staff.displayName ||
                'Select a Specialist'
              : 'First Available'}
          </span>
        </div>
        <div className="text-[#C1948F] font-bold text-[16px] lg:text-[24px]">
          <FiChevronDown
            style={{
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease-in-out',
            }}
          />
        </div>
      </div>

      {/* Dropdown List */}
      {isOpen && (
        <div
          className="absolute w-full lg:w-[291px] mt-2 border bg-white z-10 flex flex-col gap-1 rounded-[11px] lg:rounded-[24px] overflow-hidden max-h-[300px] overflow-y-scroll no-scrollbar"
          role="listbox"
        >
          {/* "First Available" Option */}
          <div
            className={`cursor-pointer py-2 px-3 flex items-center gap-2 h-[37px] lg:h-[60px] hover:bg-[#c1948f] hover:text-white ${
              value === '' ? 'bg-[#c1948f] text-white' : 'bg-white text-[#C1948F]'
            }`}
            onClick={() => {
              handleSelect('')
              setSelectedSpecialist(null)
            }}
            role="option"
            aria-selected={value === ''}
          >
            <span className="text-[16px] md:text-[18px] font-semibold">First Available</span>
          </div>
          {optionItems.map((option, index) => (
            <div
              key={index}
              className={`cursor-pointer py-2 px-3 flex items-center gap-2 h-[37px] lg:h-[60px] hover:bg-[#c1948f] hover:text-white ${
                value === option.id ? 'bg-[#c1948f] text-white' : 'bg-white text-[#C1948F]'
              }`}
              role="option"
              aria-selected={value === option.id}
              onClick={() => {
                handleSelect(option.id)
                setSelectedSpecialist(option)
              }}
            >
              <span className="text-[16px] md:text-[18px] font-semibold">
                {option.staff.displayName}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CustomSelect
