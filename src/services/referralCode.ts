/**
 * Service for fetching referral codes via REST API
 */

/**
 * Formats a phone number to E.164 format (e.g., +17193981666)
 */
function formatPhoneToE164(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('1') ? `${digits}` : `${digits}`
}

/**
 * Fetches a client's referral code by phone number from the REST API
 * @param phoneNumber - The client's phone number (any format)
 * @returns The referral code string or null if not found/error
 */
export async function fetchReferralCodeByPhone(phoneNumber: string): Promise<string | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL
    const formattedPhone = formatPhoneToE164(phoneNumber)

    const response = await fetch(
      `https://stage.helloskinmed.com/api/v1/boulevard/referral-code?phone=${encodeURIComponent(formattedPhone)}`,
    )

    if (!response.ok) {
      return null
    }

    const data = await response.json()
    return data.referral_code || null
  } catch (error) {
    console.error('Failed to fetch referral code:', error)
    return null
  }
}
