'use client'

import { useAppSelector } from '../../../hooks/useAppSelector'

export const REFERRAL_BANNER_HEIGHT = '48px'

const ReferralBanner = () => {
  const promoCode = useAppSelector((state) => state.promoCode.promo_code)

  if (!promoCode) return null

  return (
    <div className="bg-black p-4" style={{ minHeight: REFERRAL_BANNER_HEIGHT }}>
      <p className="text-white text-center font-semibold">
        Referral code {promoCode} pending... Proceed to payment page to apply it.
      </p>
    </div>
  )
}

export default ReferralBanner
