import axios from "axios";
import { GET_EXECUTABLES_LIST_ENDPOINT } from "@pages/studyManagement/components/constants";

export const getExecutablesList = (token) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + GET_EXECUTABLES_LIST_ENDPOINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.get(url, {
        headers: headers
    });

    return instance.then(res => res);
}