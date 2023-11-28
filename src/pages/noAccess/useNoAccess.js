import { useMsal } from "@azure/msal-react";

import { handleLogout } from "@core/services/authService/authService";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useNoAccess = () => {
    const { instance } = useMsal();
    

    /**
     * Logout the application and navigate back to login page
     */
    const handleLogoutApp = () => {
        handleLogout(instance);
    }

    const onHome =()=>{
        const url =  import.meta.env.REACT_APP_REQUEST_ACCESS;
        window.open(url,"_blank");
    }

    return { handleLogoutApp,onHome };
};


export default useNoAccess;