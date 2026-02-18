// ServicePrice.tsx
import { GroupedProducts, GroupedService } from '../../types/product'

/** --- Data Types ------------------------------------------------ */

export type Product = {
  defaultPrice?: number // cents
  unitPrice?: number // cents
}

export type Props = {
  selectedService: {
    name: string
    listPrice: number // cents
  }
  groupedService?: GroupedService
  groupedProducts?: GroupedProducts
}

/** --- Component ------------------------------------------------- */

export function ServicePrice({
  selectedService,
  groupedService = {},
  groupedProducts = {},
}: Props) {
  const nameKey = selectedService.name
  const isTixel =
    nameKey.toLowerCase().includes('tixel') && (groupedService[nameKey]?.length ?? 0) > 0

  const hasProducts = !isTixel && (groupedProducts[nameKey]?.length ?? 0) > 0

  const getMinPrice = (arr: Product[], key: 'defaultPrice' | 'unitPrice') =>
    arr
      .map((p) => p[key] ?? 0)
      .filter((c) => c > 0)
      .reduce((min, c) => (c < min ? c : min), arr[0]?.[key] ?? 0) / 100

  /* --- Render paths --------------------------------------------- */

  if (isTixel) {
    const minPrice = getMinPrice(groupedService[nameKey]!, 'defaultPrice')
    return minPrice ? (
      <p className="pt-1 lg:pt-2 text-brand-primary-200 text-[13px] lg:text-base font-normal">
        {`starting at $${minPrice}`}
      </p>
    ) : null
  }

  if (hasProducts) {
    const minPrice = getMinPrice(groupedProducts[nameKey]!, 'unitPrice')
    const unitLabel = nameKey.includes('Wrinkle Relaxer') ? 'unit' : 'syringe'

    return (
      <p className="pt-1 lg:pt-2 text-brand-primary-200 text-[13px] lg:text-base font-normal">
        {nameKey.includes('Wrinkle Relaxer')
          ? `starting at $145`
          : `starting at $${minPrice}/${unitLabel}`}
      </p>
    )
  }

  // default fallback
  return (
    <p className="pt-1 lg:pt-2 text-brand-primary-200 text-[13px] lg:text-base font-normal">
      {`starting at $${selectedService.listPrice / 100}`}
    </p>
  )
}
