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

const defaultTheme = createTheme(defaultAppTheme);
ReactDOM.render(
  <React.StrictMode>
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <HvProvider theme={defaultTheme}>
          <AppView />
        </HvProvider>
      </I18nextProvider>
    </Provider>
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
