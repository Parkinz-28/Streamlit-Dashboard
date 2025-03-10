import axios from "axios";
import { GETARRESTERTABLE_URL_ENDPOINT } from "@core/constants";

export const getArresterData = (token, payload) => {
    const url = import.meta.env.REACT_APP_PYUTILITY + GETARRESTERTABLE_URL_ENDPOINT;
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    }
    const instance = axios.post(url, payload, {
        headers: headers,
    });

    return instance.then(res => res);
}
