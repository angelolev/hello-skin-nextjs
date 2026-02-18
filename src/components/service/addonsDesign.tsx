'use client'

import React, { useEffect, useRef } from 'react'
import clsx from 'clsx'
import Button from '../button'
import { CartAvailableBookableItem, CartBookableItem, CartType } from '../../types/payment'

interface ServiceAddonsSectionProps {
  serviceAddons: CartBookableItem
  toggleAddon: (item: any) => void
  notSureRemoveAddons: () => void
  loadingAddons: boolean
  addonPrice: number
  selectedAddons: CartAvailableBookableItem[]
  cartSelectedAddons: CartBookableItem[]
  allCartInfo: CartType
  ourCartData: any
  dispatch: (value: any) => void
  setCartId: (payload: { tixelName?: string; tixelNameId?: string }) => any
  isRemoveAddons: boolean
}
const ServiceAddonsSection: React.FC<ServiceAddonsSectionProps> = ({
  serviceAddons,
  toggleAddon,
  notSureRemoveAddons,
  loadingAddons,
  addonPrice,
  selectedAddons,
  cartSelectedAddons,
  allCartInfo,
  ourCartData,
  dispatch,
  setCartId,
  isRemoveAddons,
}) => {
  const hasRun = useRef(false)

  useEffect(() => {
    if (hasRun.current) return

    if (serviceAddons?.item?.name?.includes('Wrinkle Relaxer') && serviceAddons?.addons) {
      const findXeomin = serviceAddons.addons.find((item) => item.name === 'Xeomin')
      if (findXeomin) {
        toggleAddon(findXeomin)
      }
    }

    hasRun.current = true
  }, [serviceAddons])

  return (
    <>
      {serviceAddons?.item?.description ? (
        <div className="font-normal text-base lg:text-lg leading-[22px] lg:leading-7 text-brand-primary-200">
          {serviceAddons?.item?.description.split('\n').map((line, index) => (
            <p
              key={index}
              className={clsx('pb-2', line.trim().startsWith('•') ? 'pl-4 lg:pl-8' : 'pl-0')}
            >
              {line}
            </p>
          ))}
        </div>
      ) : (
        ''
      )}

      {!serviceAddons?.item?.name.includes('Wrinkle Relaxer') &&
        !serviceAddons?.item?.name.includes('Tixel') &&
        serviceAddons?.addons?.length > 0 && (
          <p className="pt-2 lg:pt-4 text-brand-primary-400 text-xs lg:text-xl font-semibold leading-[15px] lg:leading-6">
            {`Choose your ${serviceAddons?.item?.name}`}
          </p>
        )}

      {!serviceAddons?.item?.name.includes('Wrinkle Relaxer') &&
        !serviceAddons?.item?.name.includes('Tixel') &&
        serviceAddons?.addons?.length > 0 && (
          <div className="flex mt-4 flex-wrap gap-2 lg:gap-4">
            {serviceAddons?.addons?.map((item, index) => {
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
                  fontSize={{ base: '16px', lg: '20px' }}
                  onClick={() => {
                    if (!loadingAddons) toggleAddon(item)

                    if (serviceAddons?.item?.name.includes('Tixel')) {
                      const listSelectedItems = allCartInfo?.selectedItems || ourCartData.cart
                      const findRemoveItem = Array.isArray(listSelectedItems)
                        ? listSelectedItems.find((list) => list.item.name === item?.name)
                        : undefined
                      if (findRemoveItem) {
                        dispatch(setCartId({ tixelNameId: findRemoveItem.item.id }))
                      }
                    }
                  }}
                  isDisabled={loadingAddons}
                  noHoverEffect
                  _hover={{ borderColor: 'text.green' }}
                >
                  {item.name}
                </Button>
              )
            })}
          </div>
        )}

      {!serviceAddons?.item?.name.includes('Wrinkle Relaxer') &&
        !serviceAddons?.item?.name.includes('Tixel') &&
        serviceAddons?.addons?.length > 0 && (
          <Button
            border="1px solid"
            height={{ base: '23px', lg: '45px' }}
            justifyContent={{ base: 'start', lg: 'center' }}
            alignItems="center"
            borderRadius="20px"
            padding="0px 16px"
            minWidth={{ base: '71px', lg: '131.75px' }}
            background={isRemoveAddons ? 'text.green' : 'text.green100'}
            borderColor="text.green"
            cursor="pointer"
            fontSize={{ base: '12px', sm: '16px', lg: '16px' }}
            onClick={() => notSureRemoveAddons()}
            w="100%"
            isDisabled={loadingAddons}
            noHoverEffect
            _hover={{ borderColor: 'text.green' }}
            sx={{
              marginTop: { base: '12px', lg: '16px' },
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Not sure? Consult with a nurse during your appointment
          </Button>
        )}

      {!serviceAddons?.item?.name.includes('Wrinkle Relaxer') &&
        !serviceAddons?.item?.name.includes('Tixel') &&
        cartSelectedAddons.some(
          (selectedItem: CartBookableItem) => selectedItem.item.name === selectedAddons[0]?.name,
        ) && (
          <div className="bg-peach-light text-white text-base lg:text-lg font-normal leading-5 lg:leading-7 rounded-[5px] p-2 text-center mt-4">
            {selectedAddons[0].description || 'No description available'}
          </div>
        )}
    </>
  )
}

export default ServiceAddonsSection
