type logoLoadingType = {
  isFullHeight?: boolean
}

const LogoLoading = (props: logoLoadingType) => {
  const { isFullHeight } = props

  return (
    <div className="container mx-auto">
      <div
        className={`welcome-container flex items-center justify-center relative ${
          isFullHeight ? 'h-[100dvh]' : 'h-auto'
        }`}
      >
        <div className="w-12 h-12 border-4 border-[#C8918C] border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  )
}

export default LogoLoading
