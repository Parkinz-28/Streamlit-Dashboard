export const msalConfig = {
    auth: {
        clientId: process.env.REACT_APP_AD_CLIENT_ID,
        authority: process.env.REACT_APP_AD_AUTHORITY
    }
};

// Add scopes here for ID token to be used at Microsoft identity platform endpoints.
export const loginRequest = {
    scopes: ["User.Read", "User.Read.All"]
};

export const hasuraApiRequest = {
    scopes: [process.env.REACT_APP_AD_GRAPHQL_SCOPE]
};

export const sasApiRequest = {
    scopes: [process.env.REACT_APP_UTILITY_SERVICE_SCOPE]
};

export const pythonUtilityApiRequest = {
    scopes: [process.env.REACT_APP_PYUTILITY_SCOPE]
};