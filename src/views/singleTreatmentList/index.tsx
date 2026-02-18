'use client'

import Button from '../../components/button'
import { newServiceImage, tickLogoImage } from '../../utils/images'
import { ourRecommendations } from '../../components/service/treatments'
import { TitleLabel } from '../../components/shared'
import { motion } from 'framer-motion'

const SingleTreatmentListPage = ({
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
      <TitleLabel title="Your treatment" />

      <div>
        <img
          src={newServiceImage}
          className="w-full object-cover mx-auto h-56 rounded-[10px] block"
        />
        <div className="flex justify-between mb-[0.8rem]">
          <div>
            <p className="font-bold">Unlimited Tox: Full Face</p>
            <p className="text-[#5D5959]">$195</p>
          </div>

          <img className="mt-[5px]" src={tickLogoImage} />
        </div>

        <hr />
      </div>

      <div className="flex justify-center">
        <Button
          background="#BB8985"
          fontSize="14px"
          color="white"
          size="lg"
          borderRadius="4rem"
          borderColor="#D8D8D8"
          onClick={() => scheduleServiceClicked('lets_get_you_scheduled')}
          sx={{ marginTop: '16px', position: 'relative' }}
        >
          Add More Services (click)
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

      <div className="flex justify-center">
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
          Schedule my Service
        </Button>
      </div>
    </motion.div>
  )
}

export default SingleTreatmentListPage
