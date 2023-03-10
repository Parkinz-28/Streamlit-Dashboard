import { useState } from "react";
import { UPLOAD_SPEED, SUCCESS, PROGRESS, FAIL } from "../../core/constants";

const useFileUploader = (props) => {
  const [fileValidationErr, setFileValidationErr] = useState(false);
  const uploadHandlers = new Map();
  function cancelUpload(file) {
    clearInterval(uploadHandlers.get(file));
    uploadHandlers.delete(file);
  };

  function addFile(file, setList) {
    if (file.size <= 0) {
      props.setIsFileError(true);
      setFileValidationErr(false);
      return;
    }
    const newFile = file;
    const hasFailed = file.status === FAIL;
    setFileValidationErr(hasFailed);
    if (!hasFailed) {
      props.setIsFileError(false);
      props.setFileData(file);
    }
    setList((previousList) => [newFile, ...previousList]);
  }

  const removeFile = (fileToRemove, setList) => {
    if (fileToRemove.status === PROGRESS) {
      cancelUpload(fileToRemove);
    }

    setList((previousList) => previousList.filter((file) => file !== fileToRemove));
    props.setFileData({});
    props.setIsFileError(true);
    props.setIsDirty(false);
    setFileValidationErr(false);
  };

  return {
    fileValidationErr, addFile, removeFile
  };
};

export default useFileUploader;