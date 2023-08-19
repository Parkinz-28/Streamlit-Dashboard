

import { useState, useEffect } from "react";
import { getToken } from "core/services/authService/authService";
import { useMsal } from "@azure/msal-react";

import { sasApiRequest } from "core/services/authService/authConfig";
import { getSLDImage } from "./CreepageVoltageUtils";

const useSldPopupWindow = (props) => {
    const [image, setImage] = useState(null);
    const { instance } = useMsal();
    useEffect(() => {
        let token;
        getToken(instance, sasApiRequest).then((data) => {
            token = data?.accessToken;
            getSLDImage(token, props.taskId).then((res => {
                var reader = new FileReader();
                reader.onloadend = function () {
                    setImage(reader.result);
                }
                reader.readAsDataURL(res.data);
            }));
        });
    }, [])

    return {
        image
    };
};

export default useSldPopupWindow;
