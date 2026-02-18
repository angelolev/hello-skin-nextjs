// TixelFaceGrid.tsx
import React from 'react'
import Button from '../button'

interface TixelFaceItem {
  name: string
}

interface TixelFaceGridProps {
  tixelFaceData: TixelFaceItem[]
}

const TixelFaceGrid: React.FC<TixelFaceGridProps> = ({ tixelFaceData }) => {
  return (
    <div className="grid grid-cols-2 gap-2 lg:gap-4 mt-2">
      {tixelFaceData?.map((item, index) => (
        <Button
          key={index}
          border="1px solid"
          height={{ base: '23px', lg: '45px' }}
          justifyContent="center"
          alignItems="center"
          borderRadius="20px"
          padding="0px 16px"
          minWidth={{ base: '71px', lg: '131.75px' }}
          borderColor="text.green"
          cursor="pointer"
          fontSize={{ base: '14px', lg: '20px' }}
          isDisabled={true}
          noHoverEffect
          _hover={{ borderColor: 'text.green' }}
        >
          {item.name}
        </Button>
      ))}
    </div>
  )
}

export default TixelFaceGrid
