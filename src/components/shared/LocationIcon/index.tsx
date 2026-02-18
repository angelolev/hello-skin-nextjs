interface LocationIconProps {
  className?: string
}

function LocationIcon({ className = 'w-3 h-3' }: LocationIconProps) {
  return (
    <svg className={className} viewBox="0 0 11 13" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M0.5 5.11523C0.5 8.34978 3.32965 11.0246 4.58213 12.0501C4.76138 12.1969 4.85207 12.2712 4.9858 12.3088C5.08994 12.3381 5.2432 12.3381 5.34733 12.3088C5.48131 12.2711 5.57138 12.1976 5.7513 12.0502C7.00378 11.0247 9.83328 8.35008 9.83328 5.11553C9.83328 3.89145 9.34164 2.71737 8.46647 1.85181C7.5913 0.986262 6.4044 0.5 5.16672 0.5C3.92904 0.5 2.742 0.986335 1.86683 1.85189C0.991665 2.71744 0.5 3.89116 0.5 5.11523Z"
        stroke="#5D5959"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.83333 4.5C3.83333 5.23638 4.43029 5.83333 5.16667 5.83333C5.90305 5.83333 6.5 5.23638 6.5 4.5C6.5 3.76362 5.90305 3.16667 5.16667 3.16667C4.43029 3.16667 3.83333 3.76362 3.83333 4.5Z"
        stroke="#5D5959"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default LocationIcon
