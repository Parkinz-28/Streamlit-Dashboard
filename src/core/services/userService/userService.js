import axios from "axios";


const getActiveDirectoryUsers = async (searchValue, token) => {
    const url = import.meta.env.REACT_APP_MICROSOFT_GRAPH_API;
    const instance = axios.create({
        baseURL: `${url}?$top=10&ConsistencyLevel=eventual&$search="mail:${searchValue}" OR "displayName:${searchValue}"`,
        headers: { "Authorization": `Bearer ${token}` },
    });
    return await instance.get().then(res => (res));

}

export default getActiveDirectoryUsers;