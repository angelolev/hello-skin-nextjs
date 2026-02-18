'use client'

import Button from '../button'
interface MarkerPopupLocationProps {
  location: any
  navigate: NavigateFunction
}

const MarkerPopupLocation: React.FC<MarkerPopupLocationProps> = ({ location, navigate }) => {
  return (
    <div className="h-auto rounded-[18px] p-4 bg-white shadow-md">
      <div className="flex flex-col w-[194px] md:w-[185px] h-[130px] flex-1 overflow-y-auto gap-4">
        <h2 className="text-[12px] md:text-[20px] text-[#696463] font-bold truncate">
          {location?.state || 'Unknown Location'}
        </h2>
        <p className="text-[16px] text-[#696463]">
          {location?.locations?.length} Location
          {location?.locations?.length === 1 ? '' : 's'}
        </p>

        <Button
          w="100%"
          h={{ md: '29px', sm: '15px' }}
          borderRadius="24px"
          border="1px solid #C8918C"
          background="#C8918C"
          color="white"
          onClick={() =>
            navigate('/choose-studio', {
              state: { selectLocation: location?.state },
            })
          }
          isDisable={!location?.state}
        >
          Select
        </Button>
      </div>
    </div>
  )
}

export default MarkerPopupLocation
