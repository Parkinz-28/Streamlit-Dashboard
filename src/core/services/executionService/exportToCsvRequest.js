import axios from "axios";
import { GETEXPORTTOCSV_URL_ENDPOINT } from "core/constants";

export const getExportToCSV = (token, payload) => {
    const url = process.env.REACT_APP_UTILITY_SERVICE + GETEXPORTTOCSV_URL_ENDPOINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.post(url, payload, {
        headers: headers,
    });

    return instance.then(res => res);
}