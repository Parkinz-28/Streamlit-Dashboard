import axios from "axios"

const postQueueExecutionRequest = async (token, data) => {
    const url = process.env.REACT_APP_UTILITY_SERVICE + "/ExecutionRequest/QueueExecutionRequest";
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
      const instance = axios.post(url, data, {
        headers: headers
      });
      
     return instance.then(res => res);
}

export default postQueueExecutionRequest;