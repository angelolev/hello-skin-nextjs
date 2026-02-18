import { LocationType } from '../types'

const locations: LocationType[] = [
  {
    name: 'Utah',
    locationCount: 12,
    longitude: -109.5498,
    latitude: 38.5733,
    zipcode: '12345',
    markers: [
      { city: 'Salt Lake City', latitude: 40.7608, longitude: -111.891 },
      { city: 'Moab', latitude: 38.5733, longitude: -109.5498 },
      { city: 'Provo', latitude: 40.2338, longitude: -111.6585 },
      { city: 'St. George', latitude: 37.0965, longitude: -113.5684 },
    ],
  },
  {
    name: 'Arizona',
    locationCount: 5,
    zipcode: '23456',
    longitude: -111.0937,
    latitude: 34.0489,
    markers: [
      { city: 'Phoenix', latitude: 33.4484, longitude: -112.074 },
      { city: 'Tucson', latitude: 32.2226, longitude: -110.9747 },
      { city: 'Flagstaff', latitude: 35.1983, longitude: -111.6513 },
    ],
  },
  {
    name: 'Idaho',
    locationCount: 9,
    zipcode: '34567',
    longitude: -114.742,
    latitude: 44.0682,
    markers: [
      { city: 'Boise', latitude: 43.615, longitude: -116.2023 },
      { city: 'Idaho Falls', latitude: 43.4917, longitude: -112.0333 },
      { city: "Coeur d'Alene", latitude: 47.6777, longitude: -116.7805 },
    ],
  },
]

export default locations
