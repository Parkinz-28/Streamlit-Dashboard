import { HvFileUploader } from "@hitachivantara/uikit-react-core"
import { useState } from "react";
import { makeStyles } from "@mui/styles";
import useFileUploader from "./useFileUploader";
import { useTranslation } from 'react-i18next';
import { SUCCESS, PROGRESS, FAIL } from "../../core/constants";
import PropTypes from "prop-types";
import { Doc } from "@hitachivantara/uikit-react-icons"

const useStyles = makeStyles((theme) => ({
  fileUploaderStyle: {
    marginBottom: "10px",
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: 'none'
    }
  },
  fileUploadErrStyle: {
    marginBottom: "10px",
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: 'none'
    },
    '& .HvFileUploaderDropZone-dropZoneContainer': {
      border: `1px solid #CC0000`
    }
  },
  hideFileUploaderArea: {
    padding: "0px",
    "& .HvFileUploaderDropZone-dropZoneLabelsGroup": {
      display: 'none'
    },
    "& .HvFileUploaderDropZone-dropZoneContainerDisabled": {
      display: 'none'
    },
    "& .HvFileUploaderFileList-list": {
      marginTop: "0px",
      backgroundColor: theme.hv.palette.atmosphere.atmo6
    },
    // "& .HvFileUploaderFile-icon": {
    //   display: 'none'
    // },
    "& .HvFileUploaderFileList-list": {
      marginTop: "10px"
    }
  }
}));
const FileUploaderView = (props) => {
  const [list, setList] = useState([]);
  const classes = useStyles();
  const { t } = useTranslation();

  const { cancelUpload, simulateUpload } = useFileUploader(props);
  const fileIcon = <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" height="16" width="16" focusable="false">
    <path fill="#414141" class="color0" d="M9 0H2v16h12V5zm3.6 5H9V1.4zm.4 10H3V1h5v5h5z"></path>
  </svg>;
  var svgfragment = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" height="16" width="16" focusable="false">' + <path fill="#414141" class="color0" d="M9 0H2v16h12V5zm3.6 5H9V1.4zm.4 10H3V1h5v5h5z"></path> + '</svg>';
  function addFile(file, setList) {
    const newFile = file;
    const hasFailed = file.status === FAIL;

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
          document.getElementsByClassName('HvFileUploaderFile-icon')[0].innerHTML = svgfragment;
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
    console.log("Called");
    props.setFileData({});
    props.setIsFileError(true);
  };


  return (
    <HvFileUploader
      className={list.length !== props.fileNumberLimit ? (props.isFileError ? classes.fileUploadErrStyle : classes.fileUploaderStyle) : (classes.hideFileUploaderArea)}
      fileList={list}
      onFilesAdded={(newFiles) => {
        newFiles.forEach((newFile) => addFile(newFile, setList));
      }}
      onFileRemoved={(removedFile) => {
        removeFile(removedFile, setList);
      }}
      // acceptedFiles={props.fileExtensions}
      labels={{
        dropzone: t('fileUploaderInfoHeading'),
        // acceptedFiles: props.fileExtensions
      }}
      maxFileSize={props.maxFileSize * 1000 * 100} // converted in mb
      multiple={false}
      disabled={list.length === props.fileNumberLimit}
    />
  );

}
FileUploaderView.propTypes = {
  fileNumberLimit: PropTypes.number.isRequired,
  fileExtensions: PropTypes.array.isRequired,
  maxFileSize: PropTypes.number.isRequired
}

FileUploaderView.defaultProps = {
  fileNumberLimit: 1,
  fileExtensions: [".zip"],
  maxFileSize: 200
}
export default FileUploaderView;
