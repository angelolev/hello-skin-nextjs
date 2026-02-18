import { ReactNode } from 'react'

interface ContentWrapperProps {
  children: ReactNode
  maxWidth?: 'standard' | 'full'
  className?: string
}

/**
 * ContentWrapper provides consistent spacing and max-width for page content.
 *
 * @param maxWidth - 'standard' (992px) for main booking flow, 'full' for client flow
 * @param className - Additional Tailwind classes for customization
 *
 * Applies 24px padding (pt-6 pb-6) to create consistent spacing from navbar and bottom.
 */
const ContentWrapper = ({
  children,
  maxWidth = 'standard',
  className = '',
}: ContentWrapperProps) => {
  const maxWidthClass = maxWidth === 'standard' ? 'lg:max-w-[992px]' : 'w-full'

  return <div className={`${maxWidthClass} pt-6 pb-6 mx-auto ${className}`}>{children}</div>
}

export default ContentWrapper
