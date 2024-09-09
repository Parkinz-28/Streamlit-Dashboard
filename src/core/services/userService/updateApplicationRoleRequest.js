import axios from "axios";
import { SYNC_GRID_STAR_USER_ROLES } from "@core/constants";

export const updateApplicationRoleRequest = async (token) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + SYNC_GRID_STAR_USER_ROLES;
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
    const response = await axios.post(url,{}, {
        headers: headers
    });
    return response.data;
}
