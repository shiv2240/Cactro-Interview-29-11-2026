import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

const graphqlUri =
  import.meta.env.VITE_GRAPHQL_URL?.trim() || 'http://localhost:4000/graphql';

export const apolloClient = new ApolloClient({
  link: new HttpLink({
    uri: graphqlUri
  }),
  cache: new InMemoryCache({
    typePolicies: {
      Release: {
        fields: {
          completedSteps: {
            merge(_existing, incoming) {
              return incoming;
            }
          }
        }
      }
    }
  })
});
