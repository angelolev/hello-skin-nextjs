'use client'

import Button from '../../components/button'
import { TitleLabel } from '../../components/shared'
import { newServiceImage } from '../../utils/images'
import { treatmentAreas } from '../../components/service/treatments'
import { motion } from 'framer-motion'

const ChooseServicePage = ({
  scheduleServiceClicked,
}: {
  scheduleServiceClicked: (pageType: string, isNew?: boolean) => void
}) => {
  return (
    <motion.div
      className="mx-auto p-4 bg-red-500"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      <TitleLabel title="Choose your service" />

      <div>
        <p className="text-center">Unlimited Tox</p>
        <p className="text-center">Focus on the perfect look, not units</p>
        <img
          className="mt-3 w-full md:w-[120px] xl:w-[177px] aspect-square object-cover mx-auto rounded-t-[30px] block"
          src={newServiceImage}
        />

        <div className="bg-white px-[15px] rounded-b-[10px]">
          <p className="text-center">Full</p>
          <p className="text-center">Forehead & Eyes</p>
          <p className="text-center">$450</p>
          <p className="text-center">[$700]</p>
          <hr />

          <div className="flex items-start mt-[10px]">
            {/*<img
                marginTop='5px'
                src={tickLogoImage}
            />*/}
            <p className="ml-[5px] text-sm">All three areas</p>
          </div>

          <div className="flex items-start">
            {/*<img
                marginTop='5px'
                src={tickLogoImage}
            />*/}
            <p className="ml-[5px] text-sm">
              Customized treatment plan designed to enhance your natural beauty and achieve a
              refreshed, balanced look
            </p>
          </div>

          <div className="flex justify-center">
            <Button
              background="#BB8985"
              fontSize="14px"
              color="white"
              size="lg"
              borderRadius="4rem"
              borderColor="#D8D8D8"
              onClick={() => scheduleServiceClicked('your_treatment_list')}
              sx={{ marginTop: '16px', position: 'relative' }}
            >
              Schedule Service
            </Button>
          </div>

          <p className="text-xs text-center mt-2 pb-2">Additional $45 surcharge for non-members</p>
        </div>

        {treatmentAreas.map((treatmentArea, index) => (
          <div key={index} className="flex p-[1rem_0.7rem] bg-white justify-between mt-2">
            <p>{treatmentArea.title}</p>
            {treatmentArea.note ? (
              <div>
                <p className="text-[0.5rem]">starting at</p>
                <div className="flex font-medium text-xl">
                  <p>{treatmentArea.price}</p>
                  <p className="text-[8px] mt-[6px]">/unit</p>
                </div>
              </div>
            ) : (
              <p>{treatmentArea.price}</p>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default ChooseServicePage
