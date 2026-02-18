// Helper to extract URL string from Next.js StaticImageData or plain string
function toSrc(img: any): string {
  if (typeof img === 'string') return img
  if (img && typeof img === 'object') {
    if (img.src) return img.src
    if (img.default?.src) return img.default.src
    if (img.default && typeof img.default === 'string') return img.default
  }
  return img
}

import logo from '../assets/images/logo.svg'
import secondaryLogo from '../assets/images/helloskin_logo_2.svg'
import rightArrow from '../assets/images/arrow-right-regular.svg'
import service from '../assets/images/service.svg'
import individual from '../assets/images/service1.webp'
import sunscreen from '../assets/images/sunscreen.webp'
import dermalFiller from '../assets/images/Service_Dermal_Fillers.webp'
import diamondGlowFacial from '../assets/images/Service_Diamond_Glow_Facial.webp'
import tixelSkinRenewal from '../assets/images/Service_Tixel_Skin_Renewal.webp'
import wrinkleRelaxers from '../assets/images/service_wrinkle_relaxer.webp'
import newService from '../assets/images/new_service.webp'
import newservices from '../assets/images/desktop.webp'
import locationDetailImg from '../assets/images/location-detail-image.webp'
import turnRightImg from '../assets/images/turn-right-icom.webp'
import clients from '../assets/images/phone_number.webp'
import auth from '../assets/images/verification_code.webp'
import paymentImg from '../assets/images/payment-info.webp'
import info from '../assets/images/info.webp'
import serviceMain from '../assets/images/service-main.webp'
import searchIcon from '../assets/images/search-icon.svg'
import logo_secondary_color_2 from '../assets/images/hello-skin-logo.svg'
import tickLogo from '../assets/images/tick_logo.svg'
import newServicePng from '../assets/images/service.webp'
import morningImagePng from '../assets/images/morning.webp'
import appointmentImage from '../assets/images/appointment.webp'
import afternoonImagePng from '../assets/images/afternoon.webp'
import eveningImagePng from '../assets/images/evening.webp'
import logoLetter1 from '../assets/images/helloskin-01.svg'
import logoLetter2 from '../assets/images/helloskin-02.svg'
import logoLetter3 from '../assets/images/helloskin-03.svg'
import logoLetter4 from '../assets/images/helloskin-04.svg'
import logoLetter5 from '../assets/images/helloskin-05.svg'
import logoLetter6 from '../assets/images/helloskin-06.svg'
import logoLetter7 from '../assets/images/helloskin-07.svg'
import logoLetter8 from '../assets/images/helloskin-08.svg'
import logoLetter9 from '../assets/images/helloskin-09.svg'
import calender from '../assets/images/calendar_month.webp'
import airline from '../assets/images/airline_stops.webp'
import frstAvailable from '../assets/images/first.webp'
import arizonaLocationImage from '../assets/images/arizona.webp'
import co2Laser from '../assets/images/co2_laser.webp'
import imageTreatmentPng from '../assets/images/img_treatment.webp'
import treatmentSingleImage from '../assets/images/treatment_single.webp'
import recommendedOnePng from '../assets/images/recommended1.webp'
import recommendedTwoPng from '../assets/images/recommended2.webp'
import wrinklespng from '../assets/images/wrinkles.webp'
import hydrationpng from '../assets/images/hydration.webp'
import facialpng from '../assets/images/facialanti-aging.webp'
import unevenpng from '../assets/images/uneven.webp'
import volumepng from '../assets/images/volume.webp'
import rednesspng from '../assets/images/redness.webp'
import hairlosspng from '../assets/images/hairloss.webp'
import weightlosspng from '../assets/images/weightloss.webp'
import paymentimage from '../assets/images/payment.webp'
import bookedimage from '../assets/images/booked.webp'
import calendarSvg from '../assets/images/famicons_calendar-outline.svg'
import groupSvg from '../assets/images/Group.svg'
import mapSvg from '../assets/images/Map_Pin.svg'
import helpPng from '../assets/images/help_skin.webp'
import treatmentPng from '../assets/images/help_skin2.webp'
import plusIconPng from '../assets/images/plus_icon.svg'
import treatmentNewImagePng from '../assets/images/treatment_new.webp'

export const logoLetters = [
  toSrc(logoLetter1),
  toSrc(logoLetter2),
  toSrc(logoLetter3),
  toSrc(logoLetter4),
  toSrc(logoLetter5),
  toSrc(logoLetter6),
  toSrc(logoLetter7),
  toSrc(logoLetter8),
  toSrc(logoLetter9),
]

// import pinImage from "../assets/images/pin.svg";

export const logoImage = toSrc(logo)
export const mainLogoImage = toSrc(logo_secondary_color_2)
export const secondaryLogoImage = toSrc(secondaryLogo)
export const serviceImage = toSrc(service)
export const rightArrowImage = toSrc(rightArrow)
export const sunscreenImage = toSrc(sunscreen)
export const clientsImage = toSrc(clients)
export const dermalFillerImg = toSrc(dermalFiller)
export const diamondGlowFacialImg = toSrc(diamondGlowFacial)
export const tixelSkinRenewalImg = toSrc(tixelSkinRenewal)
export const wrinkleRelaxersImg = toSrc(wrinkleRelaxers)
export const co2LaserImage = toSrc(co2Laser)
export const dropPinImage = `<svg width="44" height="61" viewBox="0 0 44 61" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M22.4688 52.8091C27.8125 46.1461 40 29.9973 40 20.9266C40 9.92544 31.0417 1 20 1C8.95833 1 0 9.92544 0 20.9266C0 29.9973 12.1875 46.1461 17.5312 52.8091C18.8125 54.397 21.1875 54.397 22.4688 52.8091ZM20 14.2844C21.7681 14.2844 23.4638 14.9842 24.714 16.2298C25.9643 17.4755 26.6667 19.1649 26.6667 20.9266C26.6667 22.6882 25.9643 24.3777 24.714 25.6233C23.4638 26.869 21.7681 27.5688 20 27.5688C18.2319 27.5688 16.5362 26.869 15.286 25.6233C14.0357 24.3777 13.3333 22.6882 13.3333 20.9266C13.3333 19.1649 14.0357 17.4755 15.286 16.2298C16.5362 14.9842 18.2319 14.2844 20 14.2844Z" fill="white"/>
<g clip-path="url(#clip0_53_353)">
<path d="M22.3453 51.725C27.4219 45.3301 39 29.8309 39 21.125C39 10.5664 30.4896 2 20 2C9.51042 2 1 10.5664 1 21.125C1 29.8309 12.5781 45.3301 17.6547 51.725C18.8719 53.249 21.1281 53.249 22.3453 51.725ZM20 14.75C21.6797 14.75 23.2906 15.4216 24.4783 16.6172C25.6661 17.8127 26.3333 19.4342 26.3333 21.125C26.3333 22.8158 25.6661 24.4373 24.4783 25.6328C23.2906 26.8284 21.6797 27.5 20 27.5C18.3203 27.5 16.7094 26.8284 15.5217 25.6328C14.3339 24.4373 13.6667 22.8158 13.6667 21.125C13.6667 19.4342 14.3339 17.8127 15.5217 16.6172C16.7094 15.4216 18.3203 14.75 20 14.75Z" fill="#C1948F"/>
<circle cx="20" cy="20" r="7" fill="white"/>
</g>
<defs>
<clipPath id="clip0_53_353">
<rect width="38" height="51" fill="white" transform="translate(1 2)"/>
</clipPath>
</defs>
</svg>`

export const serviceIndividual = toSrc(individual)
export const authImage = toSrc(auth)
export const locationDetailImage = toSrc(locationDetailImg)
export const turnRightIcon = toSrc(turnRightImg)
export const paymentInfoImg = toSrc(paymentImg)
export const infoImage = toSrc(info)
export const serviceMainmage = toSrc(serviceMain)
export const searchIconImg = toSrc(searchIcon)
export const calenderImg = toSrc(calender)
export const airlineImg = toSrc(airline)
export const frstAvailableImage = toSrc(frstAvailable)
export const arizonaImg = toSrc(arizonaLocationImage)
export const wrinkleRelaxerPromo = toSrc(wrinkleRelaxers)
export const newServiceImage = toSrc(newService)
export const appointmentServiceImage = toSrc(appointmentImage)
export const paymentServiceImage = toSrc(paymentimage)
export const bookedServiceImage = toSrc(bookedimage)
export const serviceDesktopImage = toSrc(newservices)
export const tickLogoImage = toSrc(tickLogo)
export const serviceImageUpdated = toSrc(service)
export const imageTreatment = toSrc(imageTreatmentPng)
export const morningImage = toSrc(morningImagePng)
export const afternoonImage = toSrc(afternoonImagePng)
export const eveningImage = toSrc(eveningImagePng)
export const toxService = toSrc(newServicePng)
export const treatmentSingle = toSrc(treatmentSingleImage)
export const recommendedOne = toSrc(recommendedOnePng)
export const recommendedTwo = toSrc(recommendedTwoPng)
export const wrinklesImage = toSrc(wrinklespng)
export const hydration = toSrc(hydrationpng)
export const facial = toSrc(facialpng)
export const uneven = toSrc(unevenpng)
export const volume = toSrc(volumepng)
export const redness = toSrc(rednesspng)
export const hairloss = toSrc(hairlosspng)
export const weightloss = toSrc(weightlosspng)
export const calendarIcon = toSrc(calendarSvg)
export const groupIcon = toSrc(groupSvg)
export const mapIcon = toSrc(mapSvg)
export const helpImage = toSrc(helpPng)
export const helpTreatmentPng = toSrc(treatmentPng)
export const plusIcon = toSrc(plusIconPng)
export const treatmentNewImage = toSrc(treatmentNewImagePng)

import plusIconWithoutBackgroundPng from '../assets/images/plus_icon_without_background.svg'
export const plusIconWithoutBackground = toSrc(plusIconWithoutBackgroundPng)

import ageBemPng from '../assets/images/agebeam.webp'
export const ageBem = toSrc(ageBemPng)

import ageBeamSideJpg from '../assets/images/age_beam_side.webp'
export const ageBeamSide = toSrc(ageBeamSideJpg)

import diamongGlowFacialJpg from '../assets/images/Skin_Rejuvenation.webp'
export const diamondGlowFacialNew = toSrc(diamongGlowFacialJpg)

import girl1Png from '../assets/images/girl_1.webp'
export const girl1 = toSrc(girl1Png)

import masterCardSvg from '../assets/images/mastercard.svg'
export const masterCard = toSrc(masterCardSvg)

import roundedPlusSvg from '../assets/images/rounded_plus.svg'
export const roundedPlus = toSrc(roundedPlusSvg)

import infoIconSvg from '../assets/images/info_icon.svg'
export const infoIcon = toSrc(infoIconSvg)

import clockIconSvg from '../assets/images/clock_icon.svg'
export const clockIcon = toSrc(clockIconSvg)

import ageBeamV2Png from '../assets/images/ageBeamv2.webp'
export const ageBeamV2 = toSrc(ageBeamV2Png)

import tattooRemovalPng from '../assets/images/tattoo_removal.png'
export const tattooRemoval = toSrc(tattooRemovalPng)
