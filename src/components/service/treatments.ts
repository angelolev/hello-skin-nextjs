import {
  ageBem,
  diamondGlowFacialNew,
  facial,
  girl1,
  hydration,
  tattooRemoval,
  volume,
  wrinklesImage,
} from '../../utils/images'

export const facialAnalysisTreatment = {
  title: 'Facial Analysis',
  slug: 'facialanalysis',
  image: { volume },
  description: 'Facial Analysis',
  subCategories: [
    {
      title: 'Facial Analysis',
      slug: 'facial_analysis',
      // type: "service",
      // id: "urn:blvd:Service:2c251e72-6ae0-4509-8faf-06693fcb8b59",
    },
  ],
}

export interface SubCategory {
  title: string
  slug: string
  type: string
  id: string
  price: {
    new_client?: string | number
    existing?: string | number
  }
  oldUserOnly?: boolean
  image?: string
  description?: string
  tagline?: string
  is_available?: {
    new_client?: boolean
    existing?: boolean
  }
}
export interface Treatment {
  title: string
  slug: string
  image: { [key: string]: string }
  description: string
  subCategories: SubCategory[]
  oldUserOnly?: boolean
}

export const treatments: Treatment[] = [
  {
    title: 'Wrinkles',
    slug: 'wrinkles',
    image: { wrinklesImage },
    description: 'Wrinkle Relaxers (Botox) | Microneedling | Laser Treatments',
    subCategories: [
      {
        title: 'Wrinkle Relaxers',
        slug: 'wrinklerelaxers',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:449ebb70-2a8b-4b3b-935e-3470dc759304',
        price: {
          new_client: 50,
          existing: '0',
        },
        description: '11s, Forehead, or Eyes',
        tagline: 'Unlimited Tox. One Price',
      },
      {
        title: 'Fractional CO2 Laser',
        slug: 'fractionalcO2laser',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:a2ddf97e-0d4b-4d21-bd71-949836eb92fb',
        price: {
          new_client: 600,
          existing: 800,
        },
        image: ageBem,
        description: 'Powerful wrinkle and pigmentation reduction some downtime.',
      },
      {
        title: 'Microneedling',
        slug: 'microneedling',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:09fb85a3-b7bc-460e-a58b-b6981c38d6a6',
        price: {
          existing: 350,
        },
        description: 'Wrinkle reduction and improved texture',
        image: girl1,
        is_available: {
          new_client: false,
          existing: false,
        },
      },
    ],
  },
  {
    title: 'Hydration',
    slug: 'hydration',
    image: { hydration },
    description: 'Diamond Glow Facial',
    subCategories: [
      {
        title: 'Diamond Glow Facial',
        slug: 'diamondglowfacial',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:6b248aaf-6a9f-496d-97f7-c26cc0ed0779',
        price: {
          existing: 150,
        },
        image: diamondGlowFacialNew,
      },
    ],
  },
  {
    title: 'Facial Anti-Aging',
    slug: 'facial_anti_aging',
    image: { facial },
    description: 'Laser Treatments | Microneedling',
    subCategories: [
      {
        title: 'Fractional CO2 Laser',
        slug: 'fractionalcO2laser',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:a2ddf97e-0d4b-4d21-bd71-949836eb92fb',
        price: {
          new_client: 600,
          existing: 800,
        },
        image: ageBem,
        description: 'Powerful wrinkle and pigmentation reduction some downtime.',
      },
      // { title: "SpotBEAM", slug: "spotbeam", id: "" },
      {
        title: 'Microneedling',
        slug: 'microneedling',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:09fb85a3-b7bc-460e-a58b-b6981c38d6a6',
        price: {
          existing: 350,
        },
        oldUserOnly: true,
        image: girl1,
        is_available: {
          new_client: false,
          existing: false,
        },
      },
    ],
  },
  // {
  //     title: "Uneven Pigmentation",
  //     slug: "uneven_pigmentation",
  //     image: {uneven},
  //     description: "Laser Treatments",
  //     subCategories: [{ title: "SpotBEAM", slug: "spotbeam", id: "" }],
  // },
  {
    title: 'Volume Loss & Lifting',
    slug: 'volume_loss_and_lifting',
    image: { volume },
    description: 'Biostimulatory Fillers (Radiesse or Sculptra)',
    subCategories: [
      {
        title: 'Bio Fillers',
        slug: 'biofillers',
        type: 'service',
        id: 'urn:blvd:Service:2c251e72-6ae0-4509-8faf-06693fcb8b59',
        price: {
          existing: '0',
        },
      },
    ],
    // oldUserOnly: true,
  },
  {
    title: 'Laser Tattoo Removal',
    slug: 'laser_tattoo_removal',
    image: { tattooRemoval },
    description: 'Laser Tattoo Removal',
    subCategories: [
      {
        title: 'Laser Tattoo Removal',
        slug: 'lasertattooremoval',
        type: 'category',
        id: 'urn:blvd:CartAvailableCategory:52c0f429-c7e5-4acb-9d83-8f9502bc6238',
        price: {
          new_client: 125,
          existing: 125,
        },
        description: 'Fewer sessions. Better fading. Minimal downtime.',
      },
    ],
  },
  // {
  //     title: "Redness",
  //     slug: "redness",
  //     image: {redness},
  //     description: "Laser Treatments",
  //     subCategories: [{ title: "BloodBEAM", slug: "bloodbeam", id: "" }],
  // },
  // {
  //     title: "Hair Loss",
  //     slug: "hair_loss",
  //     image: {hairloss},
  //     description:
  //         "Perfect Hair Club (Microneedling & Compounded Medication)",
  //     subCategories: [
  //         { title: "PerfectHairClub", slug: "perfecthairclub", id: "" },
  //     ],
  // },
  // {
  //     title: "Weight Loss",
  //     slug: "weight_loss",
  //     image: {weightloss},
  //     description: "Perfect Weight Loss (GLP + Skin Support)",
  //     subCategories: [
  //         {
  //             title: "PerfectWeightLoss",
  //             slug: "perfectweightloss",
  //             id: "",
  //         },
  //     ],
  // },
]

export const treatmentAreas = [
  {
    title: 'Two Areas',
    price: '$350',
  },
  {
    title: 'One Area',
    price: '$200',
  },
  {
    title: 'Other Areas',
    price: '$5.50',
    note: 'starting at',
  },
]
export const yourTreatments = [
  {
    name: 'Unlimited Tox: Full Face',
    price: 195,
  },
  {
    name: 'Diamond Glow Facial',
    price: 195,
  },
  {
    name: 'Unlimited Tox: Full Face',
    price: 195,
  },
]
export const ourRecommendations = [
  {
    name: 'Diamond Glow Facial',
    price: '$150',
  },
  {
    name: 'Diamond Glow Facial',
    price: '$150',
  },
  {
    name: 'Diamond Glow Facial',
    price: '$150',
  },
]
