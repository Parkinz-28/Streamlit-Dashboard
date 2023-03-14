import axios from "axios"

const postDownloadAssetRequest = async (token, data) => {
    const url = process.env.REACT_APP_UTILITY_SERVICE + "/ExecutionAsset/DownloadExecutionAssets";
    const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
      const instance = axios.post(url, data, {
        headers: headers,
        responseType : 'blob',
      });
      
     return instance.then(res => res);
}

export default postDownloadAssetRequest;