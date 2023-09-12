import { ApplicationInsights } from '@microsoft/applicationinsights-web'
import { ReactPlugin } from '@microsoft/applicationinsights-react-js';
import { createBrowserHistory } from "history";
const browserHistory = createBrowserHistory({ basename: '' });
export const reactPlugin = new ReactPlugin();

console.log("connectionString", process.env.REACT_APP_INSIGHTS_STRING)
export const appInsights = new ApplicationInsights({ config: {
  enableAutoRouteTracking: true,
  connectionString: process.env.REACT_APP_INSIGHTS_STRING,
  extensions: [reactPlugin],
  extensionConfig: {
    [reactPlugin.identifier]: { history: browserHistory }
  }
} });
