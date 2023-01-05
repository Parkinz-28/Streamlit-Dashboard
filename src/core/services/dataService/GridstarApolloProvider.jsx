import {
    ApolloClient,
    InMemoryCache,
    createHttpLink,
    from
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { hasuraApiRequest } from "../authService/authConfig";
import { onError } from "@apollo/client/link/error";
import { useMemo } from "react";
import { ApolloProvider } from "@apollo/client";
import { store } from "../../../redux/store";
import i18n from "../../i18n/i18n";
import { Provider } from "react-redux";
import { I18nextProvider } from "react-i18next";
import { BrowserRouter as Router } from "react-router-dom";
import AppView from "../../../app/AppView";
import { PERMISSION_ERROR } from "../../constants";

const GridstarApolloProvider = ({ instance, showError }) => {
    const authLink = setContext(async (_, { headers }) => {
        var response = await instance.acquireTokenSilent({
            ...hasuraApiRequest,
            account: instance.getActiveAccount(),
        });
        return {
            headers: {
                ...headers,
                authorization: response.accessToken
                    ? `Bearer ${response.accessToken}`
                    : "",
            },
        };
    });
    const httpLink = createHttpLink({
        uri: process.env.REACT_APP_HASURA_ENDPOINT,
    });

    const errorLink = onError(({ graphQLErrors }) => {
        if(graphQLErrors && graphQLErrors[0].extensions.code === PERMISSION_ERROR) {
            showError();
        }
    })

    const client = useMemo(
        () =>
            new ApolloClient({
                link: from([errorLink, authLink.concat(httpLink)]),
                cache: new InMemoryCache(),
            }),
        [showError]
    );

    return (
        <ApolloProvider client={client}>
            <Provider store={store}>
                <I18nextProvider i18n={i18n}>
                    <Router>
                        <AppView />
                    </Router>
                </I18nextProvider>
            </Provider>
        </ApolloProvider>
    );
};
export default GridstarApolloProvider;