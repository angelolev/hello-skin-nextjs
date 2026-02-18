import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'

const httpLink = new HttpLink({
  uri: (operation) =>
    operation.getContext().isAdmin
      ? process.env.NEXT_PUBLIC_API_ADMIN_URL
      : process.env.NEXT_PUBLIC_API_CLIENT_URL,
  headers: {
    'Access-Control-Allow-Origin': '*',
  },
})

const authLink = setContext((_, { headers, ...context }) => {
  const AUTH_TOKEN = !context.clientToken
    ? process.env.NEXT_PUBLIC_API_AUTHORIZATION
    : `Basic ${context.clientToken}`

  return {
    headers: {
      ...headers,
      Authorization: AUTH_TOKEN,
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  }
})

export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache({
    typePolicies: {
      Cart: {
        keyFields: ['id'],
        fields: {
          selectedItems: {
            merge(_existing, incoming) {
              return [...incoming]
            },
          },
          errors: {
            merge(_existing, incoming) {
              return [...incoming]
            },
          },
        },
      },
    },
  }),
})
