'use client'

import { TitleLabel } from '../../components/shared'
import ListItemWithArrow from '../../components/shared/ListItemWithArrow'
import { motion } from 'framer-motion'

const HelpPage = ({
  options,
  scheduleServiceClicked,
}: {
  options: {
    id: number
    title: string
    description: string
    isNew?: boolean
  }[]
  scheduleServiceClicked: (pageType: string, isNew?: boolean) => void
}) => {
  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <TitleLabel title="How can we help?" />
      {options.map((option) => (
        <ListItemWithArrow
          key={option.id}
          title={option.title}
          description={option.description}
          onClick={() => scheduleServiceClicked('treatment_page', option.isNew)}
        />
      ))}
    </motion.div>
  )
}

export default HelpPage
