import React from 'react';
import ReactDOM from 'react-dom';
import reportWebVitals from './reportWebVitals';
import { HvProvider } from "@hitachivantara/uikit-react-core";
import { defaultAppTheme } from "./core/themes/defaultTheme";
import { createTheme } from '@mui/system';
import { initMsal } from './core/services/authService/authService.js';
import { MsalProvider } from "@azure/msal-react";
import ErrorNotifier from './components/unAuthorisedError/ErrorNotifier';
import GridstarApolloProvider from './core/services/dataService/GridstarApolloProvider';

const msalInstance = initMsal();
const defaultTheme = createTheme(defaultAppTheme);

ReactDOM.render(
  <React.StrictMode>
    <MsalProvider instance={msalInstance}>
      <HvProvider theme={defaultTheme}>
        <ErrorNotifier>
          {(showError) => {
            return (
              <GridstarApolloProvider
                instance={msalInstance}
                showError={showError}
              >
              </GridstarApolloProvider>
            );
          }}
        </ErrorNotifier>
      </HvProvider>
    </MsalProvider>
  </React.StrictMode>,

  document.getElementById("root")

);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
