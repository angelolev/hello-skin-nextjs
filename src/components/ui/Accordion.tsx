'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import clsx from 'clsx'
import { IoChevronDown } from 'react-icons/io5'

interface AccordionContextType {
  openItems: number[]
  toggleItem: (index: number) => void
  allowMultiple: boolean
}

const AccordionContext = createContext<AccordionContextType | null>(null)

interface AccordionItemContextType {
  isOpen: boolean
  index: number
}

const AccordionItemContext = createContext<AccordionItemContextType | null>(null)

interface AccordionProps {
  children: ReactNode
  defaultIndex?: number[]
  allowMultiple?: boolean
  className?: string
}

export const Accordion: React.FC<AccordionProps> = ({
  children,
  defaultIndex = [],
  allowMultiple = false,
  className,
}) => {
  const [openItems, setOpenItems] = useState<number[]>(defaultIndex)

  const toggleItem = (index: number) => {
    setOpenItems((prev) => {
      if (prev.includes(index)) {
        return prev.filter((i) => i !== index)
      }
      if (allowMultiple) {
        return [...prev, index]
      }
      return [index]
    })
  }

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem, allowMultiple }}>
      <div className={clsx('divide-y divide-gray-200', className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

interface AccordionItemProps {
  children: ReactNode
  index?: number
  className?: string
}

let itemCounter = 0

export const AccordionItem: React.FC<AccordionItemProps> = ({ children, className }) => {
  const context = useContext(AccordionContext)
  const [index] = useState(() => itemCounter++)

  if (!context) {
    throw new Error('AccordionItem must be used within an Accordion')
  }

  const isOpen = context.openItems.includes(index)

  return (
    <AccordionItemContext.Provider value={{ isOpen, index }}>
      <div className={clsx('border-0', className)}>{children}</div>
    </AccordionItemContext.Provider>
  )
}

interface AccordionButtonProps {
  children: ReactNode
  className?: string
}

export const AccordionButton: React.FC<AccordionButtonProps> = ({ children, className }) => {
  const accordionContext = useContext(AccordionContext)
  const itemContext = useContext(AccordionItemContext)

  if (!accordionContext || !itemContext) {
    throw new Error('AccordionButton must be used within an AccordionItem')
  }

  return (
    <button
      type="button"
      onClick={() => accordionContext.toggleItem(itemContext.index)}
      className={clsx(
        'flex w-full items-center justify-between py-2 text-left',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-text-sageGreen',
        className,
      )}
      aria-expanded={itemContext.isOpen}
    >
      {children}
    </button>
  )
}

interface AccordionPanelProps {
  children: ReactNode
  className?: string
  pb?: number
}

export const AccordionPanel: React.FC<AccordionPanelProps> = ({ children, className, pb = 4 }) => {
  const itemContext = useContext(AccordionItemContext)

  if (!itemContext) {
    throw new Error('AccordionPanel must be used within an AccordionItem')
  }

  if (!itemContext.isOpen) {
    return null
  }

  return (
    <div
      className={clsx('overflow-hidden', className)}
      style={{ paddingBottom: pb ? `${pb * 4}px` : undefined }}
    >
      {children}
    </div>
  )
}

interface AccordionIconProps {
  className?: string
}

export const AccordionIcon: React.FC<AccordionIconProps> = ({ className }) => {
  const itemContext = useContext(AccordionItemContext)

  if (!itemContext) {
    throw new Error('AccordionIcon must be used within an AccordionItem')
  }

  return (
    <IoChevronDown
      className={clsx(
        'w-5 h-5 transition-transform duration-200',
        itemContext.isOpen && 'rotate-180',
        className,
      )}
    />
  )
}

export default Accordion
