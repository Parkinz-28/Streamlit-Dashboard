import { useMsal } from "@azure/msal-react";

import { handleLogin } from "@core/services/authService/authService";

/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useLogin = () => {
    const { instance } = useMsal();

    const onLogin = () => {
        localStorage.clear();
        handleLogin(instance);
    }

    const getAccess = () => {
        const url = import.meta.env.REACT_APP_NEW_USER_ACCESS;
        window.open(
            url,
            "_blank"
        )
    }

    return { instance, onLogin, getAccess }
};


export default useLogin;