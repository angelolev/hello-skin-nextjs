interface SmallImageProps {
  image: string
  alt?: string
}

const SmallImageComponent = ({ image, alt = 'Decorative image' }: SmallImageProps) => {
  return (
    <img
      className="flex lg:hidden rounded-tr-[110px] lg:rounded-tr-[245px] rounded-bl-[110px] lg:rounded-bl-[245px] h-[232px] lg:h-[calc(100dvh-89px)] w-full lg:w-max object-cover"
      src={image}
      alt={alt}
    />
  )
}

export default SmallImageComponent
