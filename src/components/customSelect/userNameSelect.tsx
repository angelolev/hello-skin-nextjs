'use client'

import { useRef, useEffect } from 'react'
import { useDisclosure } from '@/hooks/useDisclosure'
import Button from '../button'
import { IoIosArrowDown } from 'react-icons/io'
import { ClientInfo } from '../../types/client'

interface CustomUserSelectProps {
  userData?: ClientInfo[]
  selectedValue: string
  onChange: (value: string) => void
}

const CustomUserSelect = ({ userData = [], selectedValue, onChange }: CustomUserSelectProps) => {
  const { isOpen, onToggle, onClose } = useDisclosure()
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Set the first user as the default selection
  useEffect(() => {
    if (userData?.length > 0 && !selectedValue) {
      onChange(userData[0]?.node.id)
    }
  }, [userData, selectedValue, onChange])

  const selectedUser = userData?.find((user) => user.node.id === selectedValue)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  return (
    <div ref={dropdownRef} className="relative w-full">
      <Button
        onClick={onToggle}
        width="100%"
        height={{ base: '44px', lg: '81px' }}
        fontSize={{ base: '11px', lg: '20px' }}
        border="1px solid"
        borderColor="text.cardBorder"
        borderRadius="4px"
        background="text.background"
        justifyContent="space-between"
        alignItems="center"
        color="text.input"
        noHoverEffect
      >
        <div className="text-left">
          {selectedUser ? (
            <span className="text-[#A4A4A4] font-normal">{selectedUser.node.name}</span>
          ) : (
            <span>Select a user</span>
          )}
        </div>
        <IoIosArrowDown />
      </Button>

      {isOpen && (
        <div className="absolute w-full bg-white border border-gray-300 rounded mt-1 shadow-md z-10 flex flex-col max-h-[200px] lg:max-h-[300px] overflow-y-auto">
          {userData?.map((user) => (
            <div
              key={user.node.id}
              className="p-2.5 cursor-pointer border-b border-gray-200 hover:bg-gray-100"
              onClick={() => {
                onChange(user.node.id)
                onClose()
              }}
            >
              <p className="font-bold">{user.node.name}</p>
              <p className="text-sm text-gray-500">{user.node.email}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CustomUserSelect
