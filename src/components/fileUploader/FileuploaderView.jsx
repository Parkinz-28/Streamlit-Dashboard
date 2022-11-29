import { HvFileUploader, HvPanel, HvTypography } from "@hitachivantara/uikit-react-core"
import { useState } from "react";
import { makeStyles } from "@mui/styles";
import useFileUploader from "./useFileUploader";
import { useTranslation } from 'react-i18next';
import { SUCCESS, PROGRESS, FAIL } from "../../core/constants";
import PropTypes from "prop-types";
import { Fail, } from "@hitachivantara/uikit-react-icons"

const useStyles = makeStyles((theme) => ({
  fileUploaderStyle: {
    marginBottom: "10px",
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: 'none'
    }
  },
  fileUploadErrStyle: {
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: 'none'
    },
    '& .HvFileUploaderDropZone-dropZoneContainer': {
      border: `1px solid ${theme.hv.palette.accent.acce3}`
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
  },
  errorStyle: {
    display: "flex",
    alignItems: "center",
    padding: "0px",
    marginBottom: "10px",
    "& .HvTypography-normalText": {
      color: theme.hv.palette.accent.acce3
    },
    "& .color0": {
      fill: theme.hv.palette.accent.acce3
    }
  }
}));
const FileUploaderView = (props) => {
  const [list, setList] = useState([]);
  const classes = useStyles();
  const { t } = useTranslation();

  const { cancelUpload, simulateUpload } = useFileUploader(props);
  const fileIcon = <div className="fileIcon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" height="16" width="16" focusable="false">
    <path fill="#543261" class="color0" d="M9 0H2v16h12V5zm3.6 5H9V1.4zm.4 10H3V1h5v5h5z"></path>
  </svg></div>;

  function addFile(file, setList) {
    if (file.size <= 0) {
      props.setIsFileError(true);
      return;
    }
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
          //document.getElementsByClassName('HvFileUploaderFile-icon').Success.innerHtml = fileIcon;
          //console.log(document.getElementsByClassName('HvFileUploaderFile-icon')[0]);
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
  };


  return (
    <>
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
        acceptedFiles={[".zip"]}
        labels={{
          dropzone: t('fileUploaderInfoHeading'),
          // acceptedFiles: props.fileExtensions
        }}
        maxFileSize={props.maxFileSize * 1024 * 1024} // converted in mb
        multiple={false}
        disabled={list.length === props.fileNumberLimit}
      />
      {props.isFileError && <HvPanel className={classes.errorStyle}>
        <Fail></Fail>
        <HvTypography>{"Upload file"}</HvTypography>
      </HvPanel>}
    </>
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
