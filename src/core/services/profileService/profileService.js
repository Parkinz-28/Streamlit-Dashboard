import axios from "axios"


const getProfilePhoto = (userId, size, token) => {
    const url = import.meta.env.REACT_APP_MICROSOFT_GRAPH_API;
    const instance = axios.create({
        baseURL: `${url}/${userId}/photos('${size}')/$value`,
        responseType: 'blob',
        headers: { "Authorization": `Bearer ${token}`, 'Content-Type': 'image/png' },
    });
    return instance.get().then(res => (res));

}

export default getProfilePhoto;