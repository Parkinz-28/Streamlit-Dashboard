import { useMsal } from "@azure/msal-react";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "core/routeConstants";

import { handleLogout } from "core/services/authService/authService";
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
    const Navigate = useNavigate();

    /**
     * Logout the application and navigate back to login page
     */
    const handleLogoutApp = () => {
        handleLogout(instance);
    }

    const onHome =()=>{
       // Navigate(`/${ROUTECONTANT.PROJECT}`)
       window.open("https://hitachienergy.ssmcloud.net/ECM/workflowmanagement/requesthome")
    }

    return { handleLogoutApp,onHome };
};


export default useNoAccess;