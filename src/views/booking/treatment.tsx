'use client'

import { TitleLabel } from '../../components/shared/index.ts'
import { Treatment } from '../../components/service/treatments.ts'
import ListItemWithArrow from '../../components/shared/ListItemWithArrow/index.tsx'
import { motion } from 'framer-motion'

const TreatmentPage = ({
  shouldScheduleFreeConsultation,
  scheduleFreeConsultationClicked,
  setSubCategoryType,
  localTreatments,
  isNewToApp,
}: {
  shouldScheduleFreeConsultation: boolean
  scheduleFreeConsultationClicked: () => void
  setSubCategoryType: (pageType: string, treatment: Treatment) => void
  localTreatments: Treatment[]
  isNewToApp: boolean
}) => {
  return (
    <motion.div
      className="mx-auto w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <TitleLabel title="What are you treating?" />

      <p className="text-sm lg:text-base font-normal text-[#5D5959] mb-4">
        Not sure yet?{' '}
        <span
          className={`underline ${
            shouldScheduleFreeConsultation
              ? 'text-gray-400 cursor-not-allowed pointer-events-none'
              : 'cursor-pointer'
          }`}
          onClick={() => scheduleFreeConsultationClicked()}
        >
          {shouldScheduleFreeConsultation
            ? 'Free Consultation Scheduled'
            : 'Schedule a free consultation'}
        </span>
      </p>

      {localTreatments.map((treatment) => (
        <ListItemWithArrow
          key={treatment.slug}
          title={treatment.title}
          description={treatment.description}
          image={Object.values(treatment.image)[0]}
          onClick={() => {
            if (treatment.oldUserOnly && isNewToApp) {
              return
            }

            setSubCategoryType('choose_a_treatment_page', treatment)
          }}
        />
      ))}
    </motion.div>
  )
}

export default TreatmentPage
