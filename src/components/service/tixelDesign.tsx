'use client'

import React from 'react'
import Button from '../button'
import { useDispatch } from 'react-redux'
import { setCartId } from '../../redux/reducers/cartReducer'
import { CartAvailableBookableItem, CartBookableItem, CartType } from '../../types/payment'
interface tixelDataItem {
  id: string
  name: string
}
interface TixelAddonSelectorProps {
  serviceAddons: CartBookableItem
  tixelData: tixelDataItem[]
  filteredItems: CartAvailableBookableItem[]
  selectedAddons: CartAvailableBookableItem[]
  cartSelectedAddons: CartBookableItem[]
  addonPrice: number
  loadingAddons: boolean
  tixelName?: string
  tixelNameId: string
  toggleAddon: (item: any) => void
  handleRemoveItem: (id: string) => void
  allCartInfo: CartType
  ourCartData: any
}

const TixelAddonSelector: React.FC<TixelAddonSelectorProps> = ({
  serviceAddons,
  tixelData,
  filteredItems,
  selectedAddons,
  cartSelectedAddons,
  addonPrice,
  loadingAddons,
  tixelName,
  tixelNameId,
  toggleAddon,
  handleRemoveItem,
  allCartInfo,
  ourCartData,
}) => {
  const dispatch = useDispatch()
  const isTixel = serviceAddons?.item?.name.includes('Tixel')
  if (!isTixel) return null
  const standardFullFace = serviceAddons?.addons?.find(
    (list: CartAvailableBookableItem) => list.name === 'Full Face - Standard',
  )
  const enhanceFullFace = serviceAddons?.addons?.find(
    (list: CartAvailableBookableItem) => list.name === 'Full Face - Enhanced',
  )

  const handleClick = (item: tixelDataItem): void => {
    if (item.name === 'Standard') {
      toggleAddon(standardFullFace)
      // toogleFunction(standardFullFace);
    }
    if (item.name === 'Enhanced') {
      toggleAddon(enhanceFullFace)
      // toogleFunction(enhanceFullFace);
    }
    if (tixelName === item.id) {
      // dispatch(setCartId({ tixelName: "" }));
      // handleRemoveItem(tixelNameId);
    } else {
      dispatch(setCartId({ tixelName: item.id }))
    }
  }
  return (
    <div>
      {/* Prejuvination or Rejuvination */}
      <div className="mb-4">
        <p className="pt-2 text-brand-primary-400 text-xs lg:text-xl font-semibold leading-[15px] lg:leading-6">
          Would you like to do Standard or Enhanced?
        </p>
        <div className="grid grid-cols-2 gap-2 lg:gap-4 mt-2">
          {tixelData?.map((item, index) => (
            <Button
              key={index}
              border="1px solid"
              height={{ base: '23px', lg: '45px' }}
              justifyContent="center"
              alignItems="center"
              borderRadius="20px"
              padding="0px 16px"
              minWidth={{ base: '71px', lg: '131.75px' }}
              background={
                loadingAddons
                  ? 'text.green100'
                  : tixelName === item.id
                    ? 'text.green'
                    : 'text.green100'
              }
              borderColor="text.green"
              cursor="pointer"
              fontSize={{ base: '14px', lg: '20px' }}
              onClick={() => {
                handleClick(item)
              }}
              isDisabled={loadingAddons}
              noHoverEffect
              _hover={{ borderColor: 'text.green' }}
            >
              {item.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Full Face or Specific Areas */}
      <div>
        <p className="pt-2 text-brand-primary-400 text-xs lg:text-xl font-semibold leading-[15px] lg:leading-6">
          Would you like to do Full Face or Specific Areas?
        </p>
      </div>

      {/* Routine Addons Buttons */}
      {filteredItems?.length > 0 && (
        <div className="grid grid-cols-2 gap-2 lg:gap-4 mt-2">
          {filteredItems.map((item, index) => {
            const active = selectedAddons.some((addon) => addon.name === item.name)

            return (
              <Button
                key={index}
                border="1px solid"
                height={{ base: '23px', lg: '45px' }}
                justifyContent="center"
                alignItems="center"
                borderRadius="20px"
                padding="0px 16px"
                minWidth={{ base: '71px', lg: '131.75px' }}
                background={
                  loadingAddons ? 'text.green100' : active ? 'text.green' : 'text.green100'
                }
                borderColor="text.green"
                cursor="pointer"
                fontSize={{ base: '14px', lg: '20px' }}
                onClick={() => {
                  if (!loadingAddons) {
                    toggleAddon(item)
                  }
                  const selectedItems = Array.isArray(allCartInfo?.selectedItems)
                    ? allCartInfo?.selectedItems
                    : Array.isArray(ourCartData?.cart)
                      ? ourCartData?.cart
                      : []
                  const found = selectedItems.find(
                    (list: { item: { name: string } }) => list.item.name === item.name,
                  )
                  if (found) {
                    dispatch(setCartId({ tixelNameId: found.item.id }))
                  }
                }}
                isDisabled={tixelName === '' ? true : loadingAddons}
                noHoverEffect
                _hover={{ borderColor: 'text.green' }}
              >
                {item.name.split(' -')[0]}
              </Button>
            )
          })}
        </div>
      )}

      {/* Description Box */}
      {cartSelectedAddons.some(
        (selectedItem) => selectedItem.item.name === selectedAddons[0]?.name,
      ) && (
        <div className="bg-peach-light text-white text-base lg:text-lg font-normal leading-5 lg:leading-7 rounded-[5px] p-2 text-center mt-4">
          {selectedAddons[0]?.description || 'No description available'}
        </div>
      )}
    </div>
  )
}

export default TixelAddonSelector
