import * as Yup from 'yup'

export const ClientInfoSchema = Yup.object().shape({
  fullName: Yup.string()
    .min(2, 'Too Short!')
    .max(50, 'Too Long!')
    .required('Full Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phoneNumber: Yup.string()
    .matches(/^\+?[0-9]+$/, 'Only numbers allowed, with an optional + at the beginning')
    .min(10, 'Must be at least 10 digits')
    .required('Phone Number is required'),
})

export const PhoneSchema = Yup.object().shape({
  phoneNumber: Yup.string()
    .matches(/^[0-9]+$/, 'Only numbers allowed')
    .min(10, 'Must be at least 10 digits')
    .required('Phone Number is required'),
})

export const OtpCodeSchema = Yup.object().shape({
  pin: Yup.string()
    .matches(/^[0-9]+$/, 'Only numbers allowed')
    .min(6, 'Must be at least 6 digits')
    .required('OTP is required'),
})
