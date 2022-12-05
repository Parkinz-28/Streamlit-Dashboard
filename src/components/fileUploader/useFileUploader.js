import { useState } from "react";
import { UPLOAD_SPEED } from "../../core/constants";

const useFileUploader = (props) => {
  const [fileStatus, setFileStatus] = useState(false);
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

  return {
    cancelUpload, simulateUpload, setFileStatus, fileStatus
  };
};

export default useFileUploader;