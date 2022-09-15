import { ApolloClient, ApolloProvider, InMemoryCache, gql, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

export function getGraphQLClient() {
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
}

export const BLOB_SAS_QUERY = gql`
    query ($fileName: String!, $containerName: String!){
        blob_sas(args: {containername: $containerName, filepath: $fileName}) {
            text
        }
    }
    `;

export const FILE_SAS_QUERY = gql`
    query ($filepath: String!, $sharename: String!){
        file_sas(args: {sharename: $sharename, filepath: $filepath}) {
            text
        }
    }
    `;