import { useMsal } from "@azure/msal-react";
import { handleLogin } from "../../core/services/authService/authService";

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
        handleLogin(instance);
    }

    return { instance, onLogin }
};


export default useLogin;