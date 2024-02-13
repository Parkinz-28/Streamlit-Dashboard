import { useMemo } from "react";
import {
  ApolloClient,
  InMemoryCache,
  createHttpLink,
  from,
  split,
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import { ApolloProvider } from "@apollo/client";
import { Provider } from "react-redux";
import { I18nextProvider } from "react-i18next";
import { BrowserRouter as Router } from "react-router-dom";
import { getMainDefinition } from "@apollo/client/utilities";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";

import { hasuraApiRequest } from "../authService/authConfig";
import { store } from "@redux/store";
import i18n from "@core/i18n/i18n";
import AppView from "@app/AppView";
import { PERMISSION_ERROR } from "@core/constants";
import { getToken } from "@core/services/authService/authService";

const GridstarApolloProvider = ({ instance, showError }) => {
  const authLink = setContext(async (_, { headers }) => {
    let response = await instance.acquireTokenSilent({
      ...hasuraApiRequest,
      account: instance.getActiveAccount(),
    });
    sessionStorage.setItem(
      "roles",
      JSON.parse(atob(response.accessToken.split('.')[1])).roles
    );

    return {
      headers: {
        ...headers,
        authorization: response.accessToken
          ? `Bearer ${response.accessToken}`
          : "",
      },
    };
  });

  const getAuthLink = () => {
    return getToken(instance, hasuraApiRequest).then(
      (data) => data?.accessToken
    );
  };

  const httpLink = createHttpLink({
    uri: import.meta.env.REACT_APP_HASURA_ENDPOINT,
  });

  const errorLink = onError(({ graphQLErrors }) => {
    if (
      graphQLErrors &&
      graphQLErrors[0].extensions.code === PERMISSION_ERROR
    ) {
      showError();
    }
  });

  const wsLink =
    typeof window !== "undefined"
      ? new GraphQLWsLink(
          createClient({
            url: import.meta.env.REACT_APP_HASURA_ENDPOINT_WSS,
            connectionParams: async () => {
              const token = await getAuthLink();
              return {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              };
            },
            keepAlive: `infinity`,
          })
        )
      : null;

  const splitLink =
    typeof window !== "undefined" && wsLink != null
      ? split(
          ({ query }) => {
            const def = getMainDefinition(query);
            return (
              def.kind === "OperationDefinition" &&
              def.operation === "subscription"
            );
          },
          wsLink,
          httpLink
        )
      : httpLink;

  const client = useMemo(
    () =>
      new ApolloClient({
        link: from([errorLink, authLink.concat(splitLink)]),
        cache: new InMemoryCache(),
      }),
    [showError]
  );
  if (window.Cypress) {
    window['store'] = store
  }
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
