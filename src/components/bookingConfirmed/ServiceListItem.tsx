interface ServiceListItemProps {
  name: string
  image: string | null
  duration?: number | null
}

const ServiceListItem = ({ name, image, duration }: ServiceListItemProps) => {
  const formatDuration = (mins: number) => {
    // Format as range (e.g., "20 - 30 mins")
    const lowerBound = Math.floor(mins / 10) * 10
    const upperBound = lowerBound + 10
    return `${lowerBound} - ${upperBound} mins`
  }

  return (
    <div className="flex items-center gap-3 mb-3">
      {image ? (
        <img
          src={image}
          className="w-16 h-16 aspect-square object-cover rounded-[10px] flex-shrink-0"
          alt={name}
        />
      ) : (
        <div className="w-16 h-16 aspect-square bg-gray-100 rounded-[10px] flex-shrink-0" />
      )}
      <div className="flex-1">
        <p className="text-sm lg:text-base font-medium">{name}</p>
        {duration && (
          <p className="text-xs lg:text-sm font-light text-gray-600">{formatDuration(duration)}</p>
        )}
      </div>
    </div>
  )
}

export default ServiceListItem
