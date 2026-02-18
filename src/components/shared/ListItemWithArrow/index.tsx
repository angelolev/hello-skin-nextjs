'use client'

import { IoArrowForward } from 'react-icons/io5'

type PriceFormat =
  | string
  | {
      label?: string
      amount?: string
      new_client?: string | number
      existing?: string | number
    }

interface ListItemWithArrowProps {
  title: string
  description?: string
  image?: string
  price?: PriceFormat
  onClick?: () => void
  borderBottom?: boolean | string
  opacity?: string | number
  userSelect?: 'auto' | 'none'
  isNewToApp?: boolean
}

const ListItemWithArrow = ({
  title,
  description,
  image,
  price,
  isNewToApp,
  onClick,
  borderBottom = true,
  opacity,
  userSelect,
}: ListItemWithArrowProps) => {
  const renderPrice = () => {
    if (!price) return null

    if (typeof price === 'string') {
      return (
        <div className="text-right">
          <p className="text-[15px] font-semibold">{price}</p>
        </div>
      )
    }

    const priceKey = isNewToApp ? 'new_client' : 'existing'
    const priceValue = price[priceKey]

    if (priceValue === undefined) {
      return null
    }

    return (
      <div className="text-right">
        <p className="text-[#5D5959] text-[8px] font-light whitespace-nowrap">starting at</p>
        <p className="text-[#5D5959] text-[20px] font-medium">${priceValue}</p>
      </div>
    )
  }

  const borderBottomClass =
    borderBottom === false
      ? ''
      : typeof borderBottom === 'string'
        ? borderBottom
        : 'border-b border-[#D8D8D8]'

  return (
    <div
      className={`flex justify-between items-center ${borderBottomClass} py-4 cursor-pointer w-full transition-all duration-200 ease-in-out hover:bg-black/[0.02] hover:translate-x-1 group ${
        image ? 'min-h-[110px]' : 'min-h-0'
      }`}
      onClick={onClick}
      style={{ opacity, userSelect }}
    >
      <div className="flex w-full items-center flex-1 min-w-0">
        {image && (
          <div className="flex-shrink-0">
            <img
              src={image}
              className="w-16 h-16 aspect-square object-cover rounded-[10px] block"
              alt={title}
            />
          </div>
        )}

        <div
          className={`flex-1 min-w-0 break-words ${
            image ? 'mx-2 mt-[5px] lg:mx-3 lg:mt-[5px]' : 'm-0'
          }`}
        >
          <p
            className={`font-semibold text-left leading-normal ${
              image ? 'text-lg lg:text-xl' : 'text-[18px]'
            }`}
          >
            {title}
          </p>
          {description && (
            <p
              className={`font-normal text-left whitespace-normal overflow-hidden text-ellipsis line-clamp-2 ${
                image
                  ? 'text-xs lg:text-xs text-[#707070] font-["Bricolage_Grotesque"] mt-1'
                  : 'text-sm lg:text-base text-[#5D5959]'
              } ${price ? 'max-w-[200px]' : 'max-w-full'}`}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      <div
        className={`flex items-center min-w-[40px] flex-shrink-0 gap-2 ${price ? 'mr-3' : 'mr-0'}`}
      >
        {renderPrice()}
        <div className="transition-transform duration-200 ease-in-out group-hover:translate-x-1">
          <IoArrowForward className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

export default ListItemWithArrow
