import axios from "axios";
import { GETEXPORTTOCSV_URL_ENDPOINT, GETEXPORTCANVAS_END_POINT, GETEXPORTGATORTABLE_END_POINT,
    GET_TSE_TABLE_END_POINT } from "@core/constants";

export const getExportToCSV = (token, payload) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + GETEXPORTTOCSV_URL_ENDPOINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.post(url, payload, {
        headers: headers,
        responseType: 'blob'
    });

    return instance.then(res => res);
}

export const getExportCanvasToCSV = (token, payload) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + GETEXPORTCANVAS_END_POINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.post(url, payload, {
        headers: headers,
        responseType: 'arraybuffer'
    });

    return instance.then(res => res);
}
export const getExportGatorTableToExcel = (token, payload) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + GETEXPORTGATORTABLE_END_POINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.post(url, payload, {
        headers: headers,
        responseType: 'arraybuffer'
    });

    return instance.then(res => res);
}
export const getExportTseTableToExcel = (token, payload) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + GET_TSE_TABLE_END_POINT;
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type':'application/json'
    }
    const instance = axios.post(url, payload, {
        headers: headers,
        responseType: 'arraybuffer'
    });

    return instance.then(res => res);
}