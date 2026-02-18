'use client'

import React from 'react'
import { MdArrowOutward } from 'react-icons/md'

interface StudioLocationProps {
  onClick: any
  name?: string
  address?: string
}

const StudioLocation: React.FC<StudioLocationProps> = ({ onClick, name, address }) => {
  return (
    <div
      className="flex gap-2 my-2 px-5 py-5 border-t-0 lg:border-t border-b border-[rgba(217,217,217,1)] max-w-[623px] justify-between transition-transform duration-200 hover:shadow-[0px_10px_26px_0px_rgba(0,0,0,0.16)] hover:rounded-[10px] hover:scale-[1.01] hover:z-[1000] last:border-none cursor-pointer"
      onClick={onClick}
    >
      <div>
        <h2 className="text-[16px] md:text-[30px] font-semibold">{name}</h2>
        <p className="text-[10px] md:text-[18px]">{address}</p>
      </div>
      <div className="m-2">
        <div className="rounded-full h-7 w-7 md:h-[53px] md:w-[53px] bg-[#C8918C] flex justify-center items-center text-[16px] md:text-[24px] text-white cursor-pointer">
          <MdArrowOutward />
        </div>
      </div>
    </div>
  )
}

export default StudioLocation
