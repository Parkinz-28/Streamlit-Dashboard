import axios from "axios"
import { DELETE_NODE_END_POINT } from "@core/constants";

export const deleteNodeRequest = async (token, data) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + DELETE_NODE_END_POINT;
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
    const instance = axios.post(url, data, {
      headers: headers
    });
    return instance.then(res => res);
  }