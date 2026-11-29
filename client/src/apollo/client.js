import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

function resolveGraphqlUri(rawUri) {
  const value = (rawUri || '').trim();
  if (!value) return 'http://localhost:4000/graphql';
  const normalized = value.replace(/\/+$/, '');
  return normalized.endsWith('/graphql') ? normalized : `${normalized}/graphql`;
}

const graphqlUri = resolveGraphqlUri(import.meta.env.VITE_GRAPHQL_URL);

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
