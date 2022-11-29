const useFileUploader = (props) => {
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
    uploadSpeed = 200000 /* bits per second */
  ) => {
    uploadHandlers.set(
      file,
      setInterval(() => {
        simulateUploadStep(file, onProgress, onComplete, uploadSpeed);
      }, 250)
    );
  };

  return {
    cancelUpload, simulateUpload
  };
};

export default useFileUploader;