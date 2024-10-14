import { MSAL_LOCAL_STORAGE } from "@core/constants";

export const msalConfig = {
    auth: {
        clientId: import.meta.env.REACT_APP_AD_CLIENT_ID,
        authority: import.meta.env.REACT_APP_AD_AUTHORITY
    },
    cache:{
        cacheLocation: MSAL_LOCAL_STORAGE 
    }

};

// Add scopes here for ID token to be used at Microsoft identity platform endpoints.
export const loginRequest = {
    scopes: ["User.Read", "User.Read.All"]
};

export const hasuraApiRequest = {
    scopes: [import.meta.env.REACT_APP_AD_GRAPHQL_SCOPE]
};

export const utilityServiceApiRequest = {
    scopes: [import.meta.env.REACT_APP_UTILITY_SERVICE_SCOPE]
};

export const pythonUtilityApiRequest = {
    scopes: [import.meta.env.REACT_APP_PYUTILITY_SCOPE]
};