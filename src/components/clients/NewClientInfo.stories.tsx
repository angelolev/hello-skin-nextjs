import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Provider } from 'react-redux'
import { MockedProvider } from '@apollo/client/testing'
import { configureStore } from '@reduxjs/toolkit'
import NewClientInfo from './newClientInfo'
import { UPDATE_CART_USER_INFORMATION_MUTATION } from '../../graphql/mutation/client'

// Create a mock store with necessary cart state
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      cart: (
        state = {
          cartId: 'mock-cart-id-123',
          phoneNumber: '1234567890',
          ...initialState,
        },
      ) => state,
    },
  })
}

// Mock GraphQL mutation
const mocks = [
  {
    request: {
      query: UPDATE_CART_USER_INFORMATION_MUTATION,
      variables: {
        id: 'mock-cart-id-123',
        email: 'jane.doe@gmail.com',
        firstName: 'Jane',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      },
    },
    result: {
      data: {
        cartBuyerIdentityUpdate: {
          cart: {
            id: 'mock-cart-id-123',
            buyerIdentity: {
              email: 'jane.doe@gmail.com',
            },
          },
        },
      },
    },
  },
]

const meta = {
  title: 'Components/Clients/NewClientInfo',
  component: NewClientInfo,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A form component for collecting new client information including first name, last name, and email. The phone number is pre-filled from the cart state.',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <MockedProvider mocks={mocks} addTypename={false}>
        <Provider store={createMockStore()}>
          <BrowserRouter>
            <Story />
          </BrowserRouter>
        </Provider>
      </MockedProvider>
    ),
  ],
  args: {
    onContinue: fn(),
  },
} satisfies Meta<typeof NewClientInfo>

export default meta
type Story = StoryObj<typeof meta>

// Default story - standard new client form
export const Default: Story = {
  args: {},
}

// Story with custom phone number in cart
export const WithCustomPhoneNumber: Story = {
  decorators: [
    (Story) => {
      const customStore = createMockStore({ phoneNumber: '+1 (555) 987-6543' })
      return (
        <MockedProvider mocks={mocks} addTypename={false}>
          <Provider store={customStore}>
            <BrowserRouter>
              <Story />
            </BrowserRouter>
          </Provider>
        </MockedProvider>
      )
    },
  ],
  args: {},
}

// Story showing mobile viewport
export const Mobile: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
  },
  args: {},
}

// Story showing tablet viewport
export const Tablet: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
  args: {},
}

// Story with error state simulation
export const WithValidationErrors: Story = {
  args: {},
  parameters: {
    docs: {
      description: {
        story:
          'Use this story to manually test validation errors by clicking submit without filling in the fields.',
      },
    },
  },
}
