import axios from "axios";
import { v4 as uuidv4 } from 'uuid';


// const useFile = (userId, token) => {
//   const url = process.env.REACT_APP_MICROSOFT_GRAPH_API;
//   const instance = axios.create({
//     baseURL: `${url}/${userId}/photo/$value`,
//     responseType: 'blob',
//     headers: { "Authorization": `Bearer ${token}`, 'Content-Type': 'image/png' },
//   });
//   return instance.get().then(res => (res));
// }

// export default getProfilePhoto;

const useFileService = () => {
  const createFolder = async (url) => {
    return axios.put(url);
  };

  const upload = async (url, headers, content) => {
    if (!url) { return; }
    return axios.put(url, content, { headers });
  };

  const UploadToFileShare = async (fileData, url) => {
    const chunkSize = 3145728; // 3mb 3*1024*1024
    let startedChunk;
    const sz = fileData.size;
    if (sz > chunkSize) {
      const headers = {
        'x-ms-type': 'fil.e',
        'x-ms-content-length': fileData.size
      }
      await upload(url, headers, '');
      const url2 = url + '&comp=range';
      console.log(fileData, "FileData");
      for (startedChunk = 0; startedChunk <= sz; startedChunk = startedChunk + chunkSize) {
        fileData.size = chunkSize;
        //console.log("startedChunk", startedChunk, sz);
        const headers2 = {
          'x-ms-version': '2015-02-21',
          // 'Range': 'bytes=0-' + (chunkSize - 1),
          'x-ms-range': startedChunk - (startedChunk + chunkSize),
          'x-ms-write': 'update'
        };
        await upload(url2, headers2, fileData);
      }
    } else {
      const headers = {
        //'content-length': 0,
        'x-ms-type': 'file',
        'x-ms-content-length': fileData.size
      }
      await upload(url, headers, '');
      const url2 = url + '&comp=range';
      const headers2 = {
        //'content-Length': fileData.size,
        'x-ms-version': '2015-02-21',
        'Range': 'bytes=0-' + (fileData.size - 1),
        'x-ms-write': 'update'
      };
      await upload(url2, headers2, fileData);
    }
  };

  return { createFolder, upload, UploadToFileShare };
};

export default useFileService;