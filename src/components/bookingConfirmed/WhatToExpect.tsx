import React from 'react'
import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
} from '../ui/Accordion'

const WhatToExpect: React.FC = () => {
  return (
    <div className="mb-6">
      <h2 className="text-[16px] font-bold mb-4">What to Expect</h2>

      <Accordion className="divide-y divide-gray-200">
        <AccordionItem>
          <AccordionButton className="py-4">
            <span className="text-base font-normal">Prior</span>
            <AccordionIcon />
          </AccordionButton>
          <AccordionPanel pb={4}>
            <div className="text-sm text-gray-600 space-y-2">
              <p>
                • Arrive 10 minutes early to complete any necessary paperwork and prepare for your
                appointment.
              </p>
              <p>
                • Avoid caffeine and alcohol 24 hours before your appointment as they can increase
                sensitivity.
              </p>
              <p>
                • Come with a clean face, free of makeup and skincare products for optimal treatment
                results.
              </p>
              <p>
                • If you're receiving injections, avoid blood-thinning medications like aspirin or
                ibuprofen for 24 hours prior.
              </p>
            </div>
          </AccordionPanel>
        </AccordionItem>

        <AccordionItem>
          <AccordionButton className="py-4">
            <span className="text-base font-normal">After Care</span>
            <AccordionIcon />
          </AccordionButton>
          <AccordionPanel pb={4}>
            <div className="text-sm text-gray-600 space-y-2">
              <p>
                • Avoid touching or rubbing the treated area for at least 4 hours to allow the
                treatment to settle.
              </p>
              <p>
                • Do not exercise or engage in strenuous activities for 24 hours after your
                appointment.
              </p>
              <p>
                • Avoid direct sun exposure and use SPF 30+ sunscreen for at least 48 hours
                following treatment.
              </p>
              <p>
                • Stay hydrated and avoid alcohol for 24 hours to promote optimal healing and
                results.
              </p>
              <p>
                • If you experience any unusual symptoms or have concerns, contact us immediately.
              </p>
            </div>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  )
}

export default WhatToExpect
