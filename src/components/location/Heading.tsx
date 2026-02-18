import React from 'react'
import styles from './location.module.scss'

interface SectionHeaderProps {
  title: string // Main title with potential HTML tags (like `<br />`)
  highlightedText?: string // Text to be highlighted
  description?: string // Optional description
  headingFontSize?: { base: string; md: string; xl?: string } // Font sizes for heading
  headingMarginBottom?: { base: string; md: string } // Margin for heading
  descriptionMarginBottom?: string // Margin for description
  lineHeight?: { base: string; md: string; xl?: string }
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  highlightedText,
  description,
  headingFontSize = { base: '36px', md: '45px', xl: '65px' },
  headingMarginBottom = { base: '11px', md: '0px' },
  descriptionMarginBottom = { base: '8px', md: '0px' },
  lineHeight = { base: '35.54px', md: '45px', xl: '65px' },
}) => {
  return (
    <>
      <h1 className="font-['Bricolage_Grotesque'] text-[36px] md:text-[45px] xl:text-[65px] mb-[11px] md:mb-0 leading-[35.54px] md:leading-[45px] xl:leading-[65px]">
        {title} <span className="desktop-break"></span>
        <span className={styles.headingHighlight} style={{ color: '#A8BAB2' }}>
          {highlightedText}
        </span>
      </h1>
      {description && <p className="text-sm lg:text-[25px] mb-2 md:mb-0">{description}</p>}
    </>
  )
}

export default SectionHeader
