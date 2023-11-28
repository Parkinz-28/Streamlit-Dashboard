import axios from "axios"


const getProfilePhoto = (userId, token) => {
    const url = import.meta.env.REACT_APP_MICROSOFT_GRAPH_API;
    const instance = axios.create({
        baseURL: `${url}/${userId}/photo/$value`,
        responseType: 'blob',
        headers: { "Authorization": `Bearer ${token}`, 'Content-Type': 'image/png' },
    });
    return instance.get().then(res => (res));

}

export default getProfilePhoto;