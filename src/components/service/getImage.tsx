import {
  co2LaserImage,
  dermalFillerImg,
  diamondGlowFacialImg,
  sunscreenImage,
  tixelSkinRenewalImg,
  wrinkleRelaxersImg,
} from '../../utils/images'

export const getImageByName = (name: string) => {
  if (name === 'Bio Fillers') {
    return dermalFillerImg
  } else if (name === 'Diamond Glow Facial') {
    return diamondGlowFacialImg
  } else if (name.includes('Tixel')) {
    return tixelSkinRenewalImg
  } else if (name === 'Wrinkle Relaxer') {
    return wrinkleRelaxersImg
  } else if (name === 'In-Depth Facial Analysis & Consultation') {
    return sunscreenImage
  } else if (name === 'CO2 Laser Skin Resurfacing') {
    return co2LaserImage
  } else {
    return null // or a default/fallback image
  }
}
