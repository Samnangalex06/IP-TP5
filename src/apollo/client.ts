import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client/core";

export const apolloClient = new ApolloClient({
  link: new HttpLink({
    uri: import.meta.env.VITE_HASURA_HTTP,
    headers: {
      "x-hasura-role": import.meta.env.VITE_HASURA_ROLE,
    },
  }),
  cache: new InMemoryCache(),
});
