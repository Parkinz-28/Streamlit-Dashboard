import axios from "axios";

export const studyPublishRequest = async (token, data) => {
    const url = import.meta.env.REACT_APP_UTILITY_SERVICE + "/ExpressionEvaluationWrapper/PublishWorkSpace";
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
    const instance = axios.post(url, data, {
      headers: headers
    });
    return instance.then(res => res);
  }