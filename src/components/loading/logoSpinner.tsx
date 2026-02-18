import clsx from 'clsx'
import { Spinner } from '@/components/ui'

type LogoSpinnerType = {
  isFullHeight?: boolean
}

const LogoSpinner = (props: LogoSpinnerType) => {
  const { isFullHeight } = props

  return (
    <div
      className={clsx(
        'welcome-container w-full flex items-center justify-center relative',
        isFullHeight ? 'h-dvh' : 'h-full',
      )}
    >
      <Spinner size="xl" color="#A8BAB2" />
    </div>
  )
}

export default LogoSpinner
