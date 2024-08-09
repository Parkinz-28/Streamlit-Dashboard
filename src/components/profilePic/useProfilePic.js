import { useEffect, useState } from "react";
import { useMsal } from "@azure/msal-react";

import getProfilePhoto from "@core/services/profileService/profileService.js"
import { getToken } from "@core/services/authService/authService";
import { loginRequest } from "@core/services/authService/authConfig.js";

const useProfilePic = (props) => {
    const { instance, accounts } = useMsal();
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getToken(instance, loginRequest).then((data) => {
            const token = data?.accessToken;
            getProfilePhoto(props?.value?.user_id,props?.size, token).then((res => {
                updateFileReader(res);
            })).catch(error => {
                setImage(null);
                setLoading(false);
            })
        }).catch(error => {
            setImage(null);
            setLoading(false);
        });
    }, [props?.value?.user_id]);

    const updateFileReader = (res) => {
        let reader = new FileReader();
        reader.onloadend = function () {
            setImage(reader.result);
            setLoading(false);
        }
        reader.readAsDataURL(res.data);
    }

    return { image, loading }
};


export default useProfilePic;