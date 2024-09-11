import React from 'react';
import ReactDOM from 'react-dom';
import { HvProvider } from "@hitachivantara/uikit-react-core";
import { createTheme } from '@mui/system';
import { MsalProvider } from "@azure/msal-react";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import reportWebVitals from './reportWebVitals';
import { initMsal } from '@core/services/authService/authService.js';
import ErrorNotifier from '@components/unAuthorisedError/ErrorNotifier';
import GridstarApolloProvider from '@core/services/dataService/GridstarApolloProvider';
import {store} from './redux/store';
import dateFormat from './config/dateFormat';
const msalInstance = initMsal();
const defaultTheme = createTheme(defaultAppTheme);
dateFormat();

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

if(window.Cypress){
  window['store'] = store;
}

reportWebVitals();
