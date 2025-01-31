import { useState } from "react";

import { FAIL } from "@core/constants";

const useFileUploader = (props) => {
  const [fileValidationErr, setFileValidationErr] = useState(false);

  function addFile(file, setList) {
    if (file.size <= 0) {
      props.setIsFileError(true);
      setFileValidationErr(false);
      return;
    }

    const newFile = file;
    const hasFailed = file.status === FAIL;
    setFileValidationErr(hasFailed);
    setList((previousList) => [newFile, ...previousList]);
  }

  const removeFile = (fileToRemove, setList) => {
    setList((previousList) => previousList.filter((file) => file !== fileToRemove));
    props.setIsDirty(false)
    setFileValidationErr(false);
  };

  return {
    fileValidationErr, 
    addFile, 
    removeFile
  };
};

export default useFileUploader;