import { useMsal } from "@azure/msal-react";
import { useEffect, useState } from "react";
import getProfilePhoto from "../../core/services/profileService/profileService.js"
import { getToken } from "../../core/services/authService/authService";
import { loginRequest } from "../../core/services/authService/authConfig.js";

const useProfilePic = (props) => {
    const { instance, accounts } = useMsal();
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getToken(instance, loginRequest).then((data) => {
            const token = data?.accessToken;
            getProfilePhoto(props?.value["user_id"], token).then((res => {
                var reader = new FileReader();
                reader.onloadend = function () {
                    setLoading(false);
                    setImage(reader.result);
                }
                reader.readAsDataURL(res.data);
            })).catch(error => {
                setLoading(false);
                setImage(null);
            })
        }).catch(error =>{
            setLoading(false);
            setImage(null);
        });
    }, []);



    return { image, loading }
};


export default useProfilePic;