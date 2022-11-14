import { useMsal } from "@azure/msal-react";
import { useEffect, useState } from "react";
import getProfilePhoto from "../../core/services/profileService/profileService.js"
import { getToken } from "../../core/services/authService/authService";

const useProfilePic = (props) => {
    const { instance, accounts } = useMsal();
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const request = {
        account: accounts[0]
    };

    useEffect(() => {
        getToken(instance, request).then((data) => {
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
    }, [image]);



    return { image, loading }
};


export default useProfilePic;