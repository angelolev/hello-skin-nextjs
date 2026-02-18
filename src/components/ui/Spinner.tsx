import clsx from 'clsx'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  color?: string
  className?: string
}

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-3',
  xl: 'w-12 h-12 border-4',
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', color, className }) => {
  return (
    <div
      className={clsx(
        'animate-spin rounded-full border-solid border-current border-t-transparent',
        sizeClasses[size],
        className,
      )}
      style={{ borderTopColor: 'transparent', color: color || '#A8BAB2' }}
      role="status"
      aria-label="Loading"
    />
  )
}

export default Spinner
