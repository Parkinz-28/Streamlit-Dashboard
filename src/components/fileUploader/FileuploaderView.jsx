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
    "& .HvFileUploaderFile-icon": {
      display: 'none'
    },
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

  const { cancelUpload, simulateUpload, setFileStatus, fileStatus } = useFileUploader(props);

  function addFile(file, setList) {
    if (file.size <= 0) {
      props.setIsFileError(true);
      setFileStatus(false);
      return;
    }
    const newFile = file;
    const hasFailed = file.status === FAIL;
    setFileStatus(hasFailed);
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
    setFileStatus(false);
  };

  console.log("list.length", list.length, props.fileNumberLimit);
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
        acceptedFiles={props.fileExtensions}
        labels={{
          dropzone: t('fileUploaderInfoHeading'),
          // acceptedFiles: props.fileExtensions
        }}
        maxFileSize={props.maxFileSize * 1024 * 1024} // converted in mb
        multiple={false}
        disabled={list.length === props.fileNumberLimit}
      />
      {props.isFileError && !fileStatus && <HvPanel className={classes.errorStyle}>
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
  maxFileSize: 20
}
export default FileUploaderView;
