import { ApplicationInsights } from '@microsoft/applicationinsights-web'
import { ReactPlugin } from '@microsoft/applicationinsights-react-js';
import { createBrowserHistory } from "history";
const browserHistory = createBrowserHistory({ basename: '' });
export const reactPlugin = new ReactPlugin();


export const appInsights = new ApplicationInsights({ config: {
  enableAutoRouteTracking: true,
  connectionString: import.meta.env.REACT_APP_APP_INSIGHTS_CONNECTION_STRING,
  extensions: [reactPlugin],
  extensionConfig: {
    [reactPlugin.identifier]: { history: browserHistory }
  }
} });
