import { Spinner } from '@/components/ui'

const LoadingScreen = () => {
  return (
    <div className="absolute h-inherit w-full flex justify-center items-center bg-white">
      <Spinner />
    </div>
  )
}

export default LoadingScreen
