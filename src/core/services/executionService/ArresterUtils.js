import axios from "axios";
import { ALIAS_START, GETARRESTERTABLE_URL_ENDPOINT } from "@core/constants";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";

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

export const getActualValue = (tempInputMetaData, value) => {
    if (value === undefined || value === null) {
        return '';
    }
    if (value?.toString()?.includes(ALIAS_START)) {
        return resolveAlias(value, tempInputMetaData?.aliases) || ""
    }
    return value;
}