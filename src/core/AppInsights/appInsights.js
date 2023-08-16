import { ApplicationInsights } from '@microsoft/applicationinsights-web'
import { ReactPlugin } from '@microsoft/applicationinsights-react-js';
import { createBrowserHistory } from "history";
const browserHistory = createBrowserHistory({ basename: '' });
export const reactPlugin = new ReactPlugin();


export const appInsights = new ApplicationInsights({ config: {
  enableAutoRouteTracking: true,
  connectionString: 'InstrumentationKey=6f41b553-3493-4d39-9721-e468d8fc47f1;IngestionEndpoint=https://swedencentral-0.in.applicationinsights.azure.com/',
  extensions: [reactPlugin],
  extensionConfig: {
    [reactPlugin.identifier]: { history: browserHistory }
  }
} });
