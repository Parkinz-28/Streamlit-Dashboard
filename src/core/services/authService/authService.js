import { msalConfig, loginRequest } from "./authConfig";
import { PublicClientApplication, EventType, InteractionRequiredAuthError } from "@azure/msal-browser";

export function getToken(instance, request) {
    return new Promise((resolve, reject) => {
        const activeAccount = instance.getActiveAccount();
        if (!activeAccount) {
            handleLogout(instance);
            return reject(new Error("No active account found"));
        }

        instance.acquireTokenSilent({
            ...request,
            account: activeAccount
        }).then(tokenResponse => {
            resolve(tokenResponse);
        }).catch(async error => {
            if (error instanceof InteractionRequiredAuthError) {
                try {
                    const tokenResponsePopup = await instance.acquireTokenPopup(request);
                    resolve(tokenResponsePopup);
                } catch (acquirePopupError) {
                    handleLogout(instance);
                    reject(new Error(acquirePopupError || "AcquireTokenPopup error occurred"));
                }
            } else {
                handleLogout(instance);
                reject(new Error(error || "An unknown error occurred"));
            }
        });
    });
}

export function initMsal() {
    const msalInstance = new PublicClientApplication(msalConfig);
    setActiveAccountIntoMsal(msalInstance);
    return msalInstance;
}

export const handleLogin = (instance, onError) => {
    instance.loginRedirect(loginRequest).catch(e => {
        if (onError) onError();
    });
}

//https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-browser/docs/logout.md
export const handleLogout = (instance, onError) => {
    localStorage.clear();
    sessionStorage.removeItem("roles");
    window.pageIsSigningOut = true; // This is work around solution to hide 404 page during sign out due to match with * route.
    instance.logoutRedirect({
        account: instance.getActiveAccount(),
        postLogoutRedirectUri: "/",
        mainWindowRedirectUri: "/"
    }).catch(e => {
        if (onError) onError();
    });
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
