'use client'

import React, { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react'
import clsx from 'clsx'
import CardDetailsList from './cardDetailsList'
import { IoIosArrowDown } from 'react-icons/io'
import { masterCard } from '../../utils/images.tsx'

interface PaymentInputComponentProps {
  id: string
  title: string
  placeholder: string
  cardDetails?: CreditCardEdge[]
  paymentInfo?: {
    cardNumber: string
    expDate: string
    cvv: string
    zipCode: string
  }
  setPaymentInfo: React.Dispatch<React.SetStateAction<any>>
}

export interface CreditCardEdge {
  node: CreditCard
}

export interface CreditCardInputRef {
  addNewCard: () => void
}

interface CreditCard {
  brand: string
  expMonth: number
  expYear: number
  id: string
  isExpired: boolean
  last4: string
}

const CreditCardInput = forwardRef<CreditCardInputRef, PaymentInputComponentProps>(
  ({ title = 'Select Card', cardDetails = [], setPaymentInfo }, ref) => {
    const [selectedCard, setSelectedCard] = useState<CreditCard | null>(null)
    const [cards, setCards] = useState<CreditCard[]>([])
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    const addNewCardClicked = () => {
      setSelectedCard(null)
      setPaymentInfo({
        cardNumber: '',
        expDate: '',
        cvv: '',
        zipCode: '',
        id: '',
      })
      setIsMenuOpen(false)
    }

    useImperativeHandle(ref, () => ({
      addNewCard: () => {
        addNewCardClicked()
      },
    }))

    useEffect(() => {
      if (cardDetails.length > 0) {
        setCards(cardDetails.map((edge) => edge.node))
      }
    }, [cardDetails])

    useEffect(() => {
      if (cardDetails.length > 0) {
        handleSelectCard(cardDetails[0].node)
      }
    }, [])

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          setIsMenuOpen(false)
        }
      }

      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }, [])

    const handleRemoveCard = (event: React.MouseEvent, cardId: string) => {
      event.stopPropagation()
      setCards((prevCards) => prevCards.filter((card) => card.id !== cardId))
    }

    const handleSelectCard = (card: CreditCard) => {
      setPaymentInfo({
        cardNumber: `**** **** **** ${card.last4}`,
        expDate: `${card.expMonth}-${card.expYear}`,
        cvv: '',
        zipCode: '',
        id: card.id,
      })
      setSelectedCard(card)
      setIsMenuOpen(false)
    }

    return (
      <div
        ref={menuRef}
        className="relative my-2.5 h-[81px] rounded-[0.9rem] border border-[#D9D9D9] p-3"
      >
        <label className="m-0 block text-sm font-medium">{title}</label>
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={clsx(
              'w-full bg-transparent text-left p-0 outline-0',
              'focus:border-0 focus:bg-transparent focus:outline-0',
              'active:border-0 active:bg-transparent active:outline-0',
              'hover:border-0',
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <img src={masterCard} alt="card" className="block h-5 pr-4 lg:hidden" />
                {selectedCard ? `**** **** **** ${selectedCard.last4}` : 'Select Card'}
              </div>
              <div className="absolute right-4 top-0 -translate-y-[40%] text-2xl font-bold text-light-brown">
                <IoIosArrowDown className="text-[#5D5959]" />
              </div>
            </div>
          </button>

          {isMenuOpen && (
            <div className="absolute left-0 top-full z-50 mt-1 w-[97%] min-w-[97%] rounded-md border border-gray-200 bg-white shadow-lg">
              {cards.map((card) => (
                <CardDetailsList
                  key={card.id}
                  card={card}
                  onSelectCard={() => handleSelectCard(card)}
                  onRemoveCard={(e) => handleRemoveCard(e, card.id)}
                />
              ))}
              <div
                onClick={addNewCardClicked}
                className={clsx(
                  'min-h-[40px] min-w-[97%] cursor-pointer px-4 py-2',
                  'focus:border-none focus:bg-transparent focus:outline-none',
                  'active:border-none active:bg-transparent active:outline-none',
                  'hover:bg-gray-50',
                )}
              >
                <span className="pl-2 text-light-gray">+ Add New Card</span>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  },
)

export default CreditCardInput
