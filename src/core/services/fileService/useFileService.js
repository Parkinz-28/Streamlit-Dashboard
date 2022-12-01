import axios from "axios";

const useFileService = () => {

  const createFolder = async (url) => {
    return await axios.put(url);
  };

  const upload = async (url, headers, content) => {
    if (!url) { return; }
    return await axios.put(url, content, { headers });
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
      for (startedChunk = 0; startedChunk <= sz; startedChunk = startedChunk + chunkSize) {
        fileData.size = chunkSize;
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
    }
  };

  const getSasUrl = async (token) => {
    const url = 'https://dev.gridstar.ml/utilityservice/FileShare/SasUrl?accessType=write';
    // const headers = { "Authorization": `Bearer ${token}` };
    // return await axios.get(url, { headers });
    const instance = axios.create({
      baseURL: url,
      //responseType: 'application/json; charset=utf-8',
      headers: { "Authorization": `Bearer ${token}` },
    });
    return instance.get().then(res => (res));
  }

  return { createFolder, UploadToFileShare, getSasUrl };
};

export default useFileService;