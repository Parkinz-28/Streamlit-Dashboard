export const clientId = "03b7094f-10b4-40d9-a5fc-ccc42d28cea6"; //"4a0e1d63-9d3c-4572-b353-333251c21cc3";  
export const tenantId = "5a83187a-5e62-4a2d-a98b-9d2d001bd9c3";//"372ee9e0-9ce0-4033-a64a-c07073a91ecd";
// Config object to be passed to Msal on creation
export const msalConfig = {
    auth: {
        clientId: clientId,
        authority: 'https://login.microsoftonline.com/' + tenantId
    }
};

// Add scopes here for ID token to be used at Microsoft identity platform endpoints.
export const loginRequest = {
    scopes: ["User.Read"]
};

export const hasuraApiRequest = {
    url: 'http://localhost:8080/v1/graphql/',
    scopes: ['api://c8811eac-0447-4863-aab9-faa26d749efb/user_impersonation']
};
