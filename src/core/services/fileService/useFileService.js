import axios from "axios";
import { AZURE_FILE_UPLOADER_URL } from "../../constants";

const useFileService = () => {

  const createFolder = async (url) => {
    return await axios.put(url);
  };

  const upload = async (url, headers, content) => {
    if (!url) { return; }
    return await axios.put(url, content, { headers });
  };

  const UploadToFileShare = async (fileData, url) => {
    const headers = {
      'x-ms-type': 'file',
      'x-ms-content-length': fileData.size
    }
    await upload(url, headers, '');
    const url2 = url + '&comp=range';
    const headers2 = {
      'x-ms-version': '2015-02-21',
      'Range': 'bytes=0-' + (fileData.size - 1),
      'x-ms-write': 'update'
    };
    return await upload(url2, headers2, fileData);
  };

  const getSasUrl = async (token) => {
    const url = process.env.REACT_APP_GET_AZUREFILESHARE_SAS_URL;
    const instance = axios.create({
      baseURL: url,
      headers: { "Authorization": `Bearer ${token}` },
    });
    return instance.get().then(res => (res));
  }

  return { createFolder, UploadToFileShare, getSasUrl };
};

export default useFileService;