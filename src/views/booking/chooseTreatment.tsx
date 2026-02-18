'use client'

import { TitleLabel } from '../../components/shared/index.ts'
import { treatments } from '../../components/service/treatments.ts'
import { newServiceImage } from '../../utils/images.tsx'
import ListItemWithArrow from '../../components/shared/ListItemWithArrow/index.tsx'
import { motion } from 'framer-motion'

type PriceFormat =
  | string
  | {
      label: string
      amount: string
    }

const ChooseTreatmentPage = ({
  currentCategory,
  isNewToApp,
  treatmentClicked,
}: {
  currentCategory: string
  isNewToApp: boolean
  treatmentClicked: (treatmentId: string, treatmentTitle: string) => void
}) => {
  return (
    <motion.div
      className="mx-auto w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <TitleLabel title="Choose a treatment" />

      {treatments
        .find((item) => item.slug === currentCategory)
        ?.subCategories?.map((treatment) => (
          <ListItemWithArrow
            key={treatment.slug}
            title={treatment.title}
            description={treatment.description}
            image={treatment.image || newServiceImage}
            onClick={() => {
              if (treatment.oldUserOnly && isNewToApp) {
                return
              }

              treatmentClicked(treatment.id, treatment.title)
            }}
            price={treatment.price as PriceFormat}
            isNewToApp={isNewToApp}
          />
        ))}
    </motion.div>
  )
}

export default ChooseTreatmentPage
