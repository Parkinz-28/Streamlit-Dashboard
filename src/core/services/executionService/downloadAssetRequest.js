import axios from "axios"

const postDownloadAssetRequest = async (token, data) => {
  const url = import.meta.env.REACT_APP_UTILITY_SERVICE + "/ExecutionAsset/DownloadExecutionAssets";
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
  const instance = axios.post(url, data, {
    headers: headers,
    responseType: 'blob',
  });

  return instance.then(async res => {
    // Check the content type of the response
    const contentType = res?.headers['content-type'];
    if (contentType?.includes('application/json')) {
      // If the response is JSON, parse it
      const text = await res?.data?.text();
      return JSON.parse(text);
    }
    // Otherwise, return the blob response
    return res;
  });
};

export default postDownloadAssetRequest;

export const getSASUrl = async (token, data) => {
  const url = import.meta.env.REACT_APP_UTILITY_SERVICE + "/ExecutionAsset/GenerateDownloadURL";
  const headers = {
    'Authorization': `Bearer ${token}`
  }
  const params = new URLSearchParams(data).toString();
  const instance = axios.get(`${url}?${params}`, {
    headers: headers
  });

  return instance.then(res => res);
}