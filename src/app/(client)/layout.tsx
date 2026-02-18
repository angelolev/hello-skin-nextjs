'use client'

import { usePathname } from 'next/navigation'
import ClientNavbarComponent from '@/components/clients/navbar'
import { AnimatePresence } from 'framer-motion'
import AnimatedRoute from '@/components/shared/AnimatedRoute'
import ReferralBanner, { REFERRAL_BANNER_HEIGHT } from '@/components/shared/ReferralBanner'
import { useAppSelector } from '@/hooks/useAppSelector'
import ContentWrapper from '@/components/shared/ContentWrapper'

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const promoCode = useAppSelector((state) => state.promoCode.promo_code)

  return (
    <>
      <ReferralBanner />
      <div className="max-w-[1440px] w-full relative px-5 mx-auto">
        <div
          className="overflow-hidden overflow-y-scroll no-scrollbar scrollIphone px-0"
          style={{ height: promoCode ? `calc(100dvh - ${REFERRAL_BANNER_HEIGHT})` : '100dvh' }}
        >
          <ClientNavbarComponent />
          <AnimatePresence mode="wait">
            <AnimatedRoute key={pathname}>
              <ContentWrapper maxWidth="standard">{children}</ContentWrapper>
            </AnimatedRoute>
          </AnimatePresence>
        </div>
      </div>
    </>
  )
}
