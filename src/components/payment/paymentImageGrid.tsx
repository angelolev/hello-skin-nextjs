import clsx from 'clsx'

import { PaymentImageGridTypes } from '../../types'

const PaymentImageGrid = (props: PaymentImageGridTypes) => {
  const { firstOrder, secondOrder, children, image } = props

  return (
    <div
      className={clsx(
        'grid h-[calc(100dvh-117px)] overflow-hidden pt-4',
        'grid-cols-1 gap-4',
        'lg:grid-cols-2 lg:gap-16',
      )}
    >
      <div
        className={clsx(
          'hidden lg:flex h-[232px] lg:h-full',
          firstOrder === 0 ? 'justify-start' : 'justify-end',
        )}
        style={{ order: firstOrder }}
      >
        <img
          src={image}
          alt="img"
          className={clsx(
            'h-[calc(100dvh-117px)] w-full lg:w-auto object-cover',
            'rounded-tr-[110px] rounded-bl-[110px]',
            'lg:rounded-tr-[245px] lg:rounded-bl-[245px]',
          )}
        />
      </div>
      <div className="w-full" style={{ order: secondOrder }}>
        {children}
      </div>
    </div>
  )
}

export default PaymentImageGrid
