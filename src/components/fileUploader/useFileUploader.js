import { useState } from "react";
import { UPLOAD_SPEED, SUCCESS, PROGRESS, FAIL } from "../../core/constants";

const useFileUploader = (props) => {
  const [fileValidationErr, setFileValidationErr] = useState(false);
  const uploadHandlers = new Map();
  function cancelUpload(file) {
    clearInterval(uploadHandlers.get(file));
    uploadHandlers.delete(file);
  };

  const simulateUploadStep = (file, onProgress, onComplete, uploadSpeed) => {
    const progress = Math.min(file.progress + uploadSpeed / 4, file.size);
    onProgress(progress);
    if (file.size === progress) {
      cancelUpload(file);
      onComplete();
      props.setFileData(file);
      props.setIsFileError(false);
    }
  };

  const simulateUpload = (
    file,
    onProgress,
    onComplete,
    uploadSpeed = UPLOAD_SPEED /* bits per second */
  ) => {
    uploadHandlers.set(
      file,
      setInterval(() => {
        simulateUploadStep(file, onProgress, onComplete, uploadSpeed);
      }, 250)
    );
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
      newFile.status = PROGRESS;
      newFile.progress = 0;

      simulateUpload(
        newFile,
        (progress) => {
          newFile.progress = progress;
          setList((previousList) => [...previousList]);
        },
        () => {
          newFile.status = SUCCESS;
          setList((previousList) => [...previousList]);
          props.setIsDirty(true);
        }
      );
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