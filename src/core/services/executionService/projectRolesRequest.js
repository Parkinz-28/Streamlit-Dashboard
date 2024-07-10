import axios from "axios";
import { GET_ALL_PROJECT_ROLES_ENDPOINT } from "@core/constants";

export const getAllProjectRoles = (token, payload) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + GET_ALL_PROJECT_ROLES_ENDPOINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.get(url, {
        headers: headers
    });

    return instance.then(res => res);
}