import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { IntlProvider } from 'react-intl';
import English from "./lang/en.json";
import { HvProvider } from "@hitachivantara/uikit-react-core";
import { myCustomTheme } from "./assests/themes/defaultTheme";
import { createTheme } from '@mui/system';

const locale = navigator.language;

let lang;
if (locale === "en") {
  lang = English;
}
const myCustTheme = createTheme(myCustomTheme);
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <IntlProvider locale={locale} message={lang}>
      <HvProvider theme={myCustTheme}>
        <App />
      </HvProvider>
    </IntlProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
