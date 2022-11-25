import { ApolloClient, ApolloProvider, InMemoryCache, gql, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { hasuraApiRequest } from '../authService/authConfig';

export function getGraphQLClient(instance) {
    const authLink = setContext(async (_, { headers }) => {
        var response = await instance.acquireTokenSilent({
            ...hasuraApiRequest,
            account: instance.getActiveAccount()
        });
        return {
            headers: {
                ...headers, authorization: response.accessToken ? `Bearer ${response.accessToken}` : ""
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

    return client;
}