import React from 'react';
import ReactDOM from 'react-dom';
import AppView from './app/AppView';
import reportWebVitals from './reportWebVitals';
import { HvProvider } from "@hitachivantara/uikit-react-core";
import { defaultAppTheme } from "./core/themes/defaultTheme";
import { createTheme } from '@mui/system';
import { I18nextProvider } from "react-i18next";
import i18n from './core/i18n/i18n';
import { store } from './redux/store';
import { Provider } from 'react-redux';
import { initMsal } from './core/services/authService/authService.js';
import { MsalProvider } from "@azure/msal-react";
import { getGraphQLClient } from "./core/services/dataService/graphQLClient";
import { ApolloProvider } from '@apollo/client';
import { BrowserRouter as Router } from "react-router-dom";

const defaultTheme = createTheme(defaultAppTheme);
const msalInstance = initMsal();
const apolloClient = getGraphQLClient(msalInstance);

ReactDOM.render(
  <React.StrictMode>
    <MsalProvider instance={msalInstance}>
      <ApolloProvider client={apolloClient}>
        <Provider store={store}>
          <I18nextProvider i18n={i18n}>
            <HvProvider theme={defaultTheme}>
              <Router>
                <AppView />
              </Router>
            </HvProvider>
          </I18nextProvider>
        </Provider>
      </ApolloProvider>
    </MsalProvider>
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
