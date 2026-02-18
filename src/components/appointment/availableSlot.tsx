'use client'

import clsx from 'clsx'
import { RootState } from '../../redux/store/store'
import { useSelector } from 'react-redux'

interface ListItemRoutine {
  id: string
  name: string
}

interface AvailableSlotProps {
  icon?: string
  title: string
  mapData: ListItemRoutine[]
  toggleHandler: (id: { startTime: string }) => void
  selectedRoutine: Set<string>
}

export const AvailableSlotComponent: React.FC<AvailableSlotProps> = ({
  icon,
  title,
  mapData,
  toggleHandler,
  selectedRoutine,
}) => {
  const cartState = useSelector((state: RootState) => state.cart)
  return (
    <div>
      <div className="flex items-center gap-2">
        <img src={icon} alt="slot icon" />
        <p className="text-sm lg:text-xl leading-4 lg:leading-6 font-medium">{title}</p>
      </div>
      <hr className="border-[#f5f5f5] border-t my-2.5" />
      <div className="flex mt-4 flex-wrap gap-2 lg:gap-4">
        {mapData.length > 0 ? (
          mapData.map((item: any, index: number) => (
            <div
              key={index}
              className={clsx(
                'border border-solid h-[35px] lg:h-[45px] flex justify-center items-center rounded-[20px] px-4 min-w-[90px] lg:min-w-[140px] cursor-pointer text-sm lg:text-xl',
                item.startTime === cartState.bookedTime
                  ? 'text-white bg-peach'
                  : selectedRoutine.has(item.id)
                    ? 'text-white bg-green'
                    : 'text-brand-primary bg-white',
              )}
              onClick={() => toggleHandler(item)}
            >
              {item.formattedTime}
            </div>
          ))
        ) : (
          <p>No {title} appointments are available on this date </p>
        )}
      </div>
    </div>
  )
}
