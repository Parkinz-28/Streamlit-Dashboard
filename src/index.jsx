import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from "react-redux";
import { ds3, HvProvider } from "@hitachivantara/uikit-react-core";
import { createTheme } from '@mui/system';
import { MsalProvider } from "@azure/msal-react";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import reportWebVitals from './reportWebVitals';
import { initMsal } from '@core/services/authService/authService.js';
import GridstarApolloProvider from '@core/services/dataService/GridstarApolloProvider';
import {store} from './redux/store';
const msalInstance = initMsal();
const defaultTheme = createTheme(defaultAppTheme);

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <MsalProvider instance={msalInstance}>
      <HvProvider themes={[ds3]} colorMode='dawn' theme={defaultTheme}>
        <Provider store={store}>
          <GridstarApolloProvider
            instance={msalInstance}
            showError={() => {}}
          >
          </GridstarApolloProvider>
        </Provider>
      </HvProvider>
    </MsalProvider>
  </React.StrictMode>,
);
// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals

if(window.Cypress){
  window['store'] = store;
}

reportWebVitals();
