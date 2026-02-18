'use client'

import Button from '../../components/button'
import { TitleLabel } from '../../components/shared'
import { ourRecommendations, yourTreatments } from '../../components/service/treatments'
import { newServiceImage, tickLogoImage } from '../../utils/images'
import { motion } from 'framer-motion'

const YourTreatmentListPage = ({
  scheduleServiceClicked,
}: {
  scheduleServiceClicked: (pageType: string, isNew?: boolean) => void
}) => {
  return (
    <motion.div
      className="mx-auto p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <TitleLabel title="Your treatments" />

      <div>
        {yourTreatments.map((treatmentArea, index) => (
          <div
            className="flex pb-4 border-b border-[#D8D8D8] justify-between items-center pr-2"
            key={index}
          >
            <div>
              <img
                src={newServiceImage}
                className="w-16 h-16 object-cover mx-auto rounded-[10px] block"
              />
            </div>

            <p className="flex-1 ml-2">{treatmentArea.name}</p>

            <p className="px-2">{treatmentArea.price}</p>

            <img className="mt-[5px]" src={tickLogoImage} />
          </div>
        ))}
      </div>

      <div className="flex justify-center">
        <Button
          background="#BB8985"
          fontSize="14px"
          color="white"
          size="lg"
          borderRadius="4rem"
          borderColor="#D8D8D8"
          onClick={() => scheduleServiceClicked('single_treatment_list')}
          sx={{ marginTop: '16px', position: 'relative' }}
        >
          Single Service View
        </Button>
        <Button
          background="#BB8985"
          fontSize="14px"
          color="white"
          size="lg"
          borderRadius="4rem"
          borderColor="#D8D8D8"
          onClick={() => scheduleServiceClicked('your_treatments')}
          sx={{ marginTop: '16px', position: 'relative' }}
        >
          Schedule Service
        </Button>
      </div>

      <div>
        <p className="font-semibold text-base mt-[0.9rem]">Add ons we'd recommend..</p>
      </div>

      <div className="flex">
        {ourRecommendations.map((recommendation, index) => (
          <div className="p-4 rounded-lg mb-4" key={index}>
            <div className="relative">
              <img
                className="mt-3 w-44 object-cover mx-auto rounded-[15px] max-w-56 block"
                src={newServiceImage}
              />

              <div className="absolute bottom-[10px] right-[10px] w-[30px] h-[30px] rounded-full bg-white flex items-center justify-center">
                <p className="text-black text-xl">+</p>
              </div>
            </div>
            <div className="py-2">
              <p className="font-bold">{recommendation.name}</p>
              <p>{recommendation.price}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default YourTreatmentListPage
