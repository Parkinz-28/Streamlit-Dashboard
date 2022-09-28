import { msalConfig } from "./authConfig";
import { PublicClientApplication, EventType, InteractionRequiredAuthError } from "@azure/msal-browser";

export function getToken(instance, request) {
    let promise = new Promise(function (resolve, reject) {
        instance.acquireTokenSilent({
            ...request,
            account: instance.getActiveAccount()
        }).then(tokenResponse => {
            resolve(tokenResponse);
        }).catch(async (error) => {
            if (error instanceof InteractionRequiredAuthError) {
                // fallback to interaction when silent call fails
                return instance.acquireTokenPopup(request);
            }
        }).catch(error => {
            reject(error);
        });

    });
    return promise;
}

export function initMsal() {
    const msalInstance = new PublicClientApplication(msalConfig);
    setActiveAccountIntoMsal(msalInstance);
    return msalInstance;
}

function setActiveAccountIntoMsal(msalInstance) {
    // Default to using the first account if no account is active on page load
    if (!msalInstance.getActiveAccount() && msalInstance.getAllAccounts().length > 0) {
        // Account selection logic is app dependent. Adjust as needed for different use cases.
        msalInstance.setActiveAccount(msalInstance.getAllAccounts()[0]);
    }

    // Optional - This will update account state if a user signs in from another tab or window
    msalInstance.enableAccountStorageEvents();

    msalInstance.addEventCallback((event) => {
        if (event.eventType === EventType.LOGIN_SUCCESS && event.payload.account) {
            const account = event.payload.account;
            msalInstance.setActiveAccount(account);
        }
    });
}
