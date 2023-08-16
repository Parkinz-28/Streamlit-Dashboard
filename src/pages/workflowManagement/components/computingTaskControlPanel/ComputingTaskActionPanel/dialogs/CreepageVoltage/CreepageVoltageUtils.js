import axios from "axios";
import { URLBLOBIMAGE, MCPCREEPAGE_ASYMMETRICAL_TASKID, MCPCREEPAGE_SYMMETRICAL_TASKID, ASYMMETRICAL, SYMMETRICAL } from "core/constants";

export const getSLDImage = (token, taskId) => {
    let sldDiagramtype;
    if (taskId === MCPCREEPAGE_ASYMMETRICAL_TASKID) {
        sldDiagramtype = ASYMMETRICAL;
    }
    if (taskId === MCPCREEPAGE_SYMMETRICAL_TASKID) {
        sldDiagramtype = SYMMETRICAL;
    }
    const url = process.env.REACT_APP_UTILITY_SERVICE + URLBLOBIMAGE;
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    }
    let payload = {
        "sldDiagramtype": sldDiagramtype
    }
    const instance = axios.post(url, payload, {
        headers: headers,
        responseType: 'blob',
    });

    return instance.then(res => res);
};