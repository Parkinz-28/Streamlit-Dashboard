import { ApolloClient, ApolloProvider, InMemoryCache, gql, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

let apolloClient ;
// export function getGraphQLClient() {
    const authLink = setContext((_, { headers }) => {
        return {
            headers: {
                ...headers, 'x-hasura-admin-secret':  process.env.REACT_APP_HASURA_SECRET_ADMIN
            }
        }
    });
    const httpLink = createHttpLink({
        uri: process.env.REACT_APP_HASURA_ENDPOINT,
    });
    apolloClient = new ApolloClient({
        link: authLink.concat(httpLink),
        cache: new InMemoryCache()
    });
//}

export default apolloClient;
/* export function getGraphQLClient() {
    const authLink = setContext((_, { headers }) => {
        return {
            headers: {
                ...headers, 'x-hasura-admin-secret':  process.env.REACT_APP_HASURA_SECRET_ADMIN
            }
        }
    });
    const httpLink = createHttpLink({
        uri: process.env.REACT_APP_HASURA_ENDPOINT,
    });
    const client = new ApolloClient({
        link: authLink.concat(httpLink),
        cache: new InMemoryCache()
    });
    console.log(process.env.REACT_APP_HASURA_ENDPOINT);
    return client;
} */

