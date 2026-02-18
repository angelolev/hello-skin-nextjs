'use client'

import React from 'react'
import clsx from 'clsx'

interface CreditCard {
  id: string
  last4: string
}

interface CardDetailsListProps {
  card: CreditCard
  onSelectCard: (card: CreditCard) => void
  onRemoveCard: (cardId: string) => void
}

const CardDetailsList: React.FC<CardDetailsListProps> = ({ card, onSelectCard, onRemoveCard }) => {
  const handleSelectCard = () => {
    onSelectCard(card)
  }

  const handleRemoveCard = (event: React.MouseEvent, cardId: string) => {
    event.stopPropagation()
    onRemoveCard(cardId)
  }

  return (
    <div
      onClick={handleSelectCard}
      className={clsx(
        'min-h-[40px] min-w-[97%] cursor-pointer px-4 py-2',
        'focus:border-none focus:bg-transparent focus:outline-none',
        'active:border-none active:bg-transparent active:outline-none',
        'hover:bg-gray-50',
      )}
    >
      <div className="flex min-w-full items-center justify-between pl-2">
        <span className="flex-1">{card.last4 ? `**** **** **** ${card.last4}` : ''}</span>
        {/* <button
          aria-label="Remove card"
          onClick={(e) => handleRemoveCard(e, card.id)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <MdClose />
        </button> */}
      </div>
    </div>
  )
}

export default CardDetailsList
