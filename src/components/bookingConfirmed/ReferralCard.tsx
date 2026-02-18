'use client'

import React, { useState } from 'react'
import { IoShareSocialOutline } from 'react-icons/io5'
import _referralCardImage from '../../assets/images/referral-card-image.png'
const referralCardImage = typeof _referralCardImage === 'string' ? _referralCardImage : (_referralCardImage as any)?.src ?? _referralCardImage

interface ReferralCardProps {
  referralCode: string
  hasCO2Service?: boolean
}

const ReferralCard: React.FC<ReferralCardProps> = ({ referralCode, hasCO2Service }) => {
  const [copied, setCopied] = useState(false)
  const referralUrl = hasCO2Service
    ? `https://helloskinmd.com/pages/fractional-co2-laser?referral_code=${referralCode}`
    : `https://helloskinmd.com/pages/ads?referral_code=${referralCode}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleShare = async () => {
    const shareData = {
      title: 'HelloSkin Referral',
      text: `Give a Friend Unlimited Tox All Areas for just $195! Use my referral code: ${referralCode}`,
      url: referralUrl,
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        // User cancelled or error occurred, fallback to copy
        handleCopy()
      }
    } else {
      // Fallback to copy if Web Share API not available
      handleCopy()
    }
  }

  return (
    <div className="bg-[#FFF5F3] rounded-[10px] mt-6 mb-8">
      <div className="grid grid-cols-[112px_1fr] gap-2 items-stretch md:gap-0">
        {/* Woman image */}
        <div className="rounded-[10px] overflow-hidden h-full">
          <img
            src={referralCardImage}
            alt="Referral"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="flex flex-col justify-center py-3 overflow-hidden min-w-0">
          <h3 className="text-[14px] md:text-[20px] font-semibold mb-1 text-[#5D5959] text-center mx-auto leading-normal">
            Refer a friend. Get $50.
          </h3>
          <p className="text-[12px] font-normal text-[#5D5959] text-center mb-2">
            {hasCO2Service
              ? 'Fractional CO2 for smoother, firmer skin only $600'
              : 'Your friend unlocks Unlimited Tox for $195'}
          </p>
          <div className="px-2 max-[430px]:hidden">
            <div className="bg-white rounded-full pl-3 pr-1 py-1 flex items-center gap-3 border border-[#E4BFB8] overflow-hidden">
              <p className="text-[8px] font-light text-[#5D5959] flex-1 min-w-0 truncate">
                {referralUrl}
              </p>

              <button
                onClick={handleShare}
                className="text-gray-600 hover:text-gray-800 transition-colors flex-shrink-0"
                aria-label="Share"
              >
                <IoShareSocialOutline className="w-5 h-5" />
              </button>

              <button
                onClick={handleCopy}
                className="px-3 py-[6px] rounded-full bg-[#BB8985] text-white text-[10px] font-medium hover:bg-[#a67975] transition-colors flex-shrink-0"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 min-[430px]:hidden">
        <div className="px-2 py-4">
          <div className="bg-white rounded-full px-4 py-2 flex items-center gap-3 overflow-hidden">
            <p className="text-[8px] font-light text-[#5D5959] flex-1 min-w-0 truncate">
              {referralUrl}
            </p>

            <button
              onClick={handleShare}
              className=" text-gray-600 hover:text-gray-800 transition-colors flex-shrink-0"
              aria-label="Share"
            >
              <IoShareSocialOutline className="w-5 h-5" />
            </button>

            <button
              onClick={handleCopy}
              className="px-5 py-2 rounded-full bg-[#BB8985] text-white text-[10px] font-medium hover:bg-[#a67975] transition-colors flex-shrink-0"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReferralCard
