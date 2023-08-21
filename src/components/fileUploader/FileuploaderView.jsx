import { useState } from "react";
import {
  HvFileUploader,
  HvPanel,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import { Fail } from "@hitachivantara/uikit-react-icons";

import useFileUploader from "./useFileUploader";

const useStyles = makeStyles((theme) => ({
  fileUploaderStyle: {
    marginBottom: "10px",
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: "none",
    },
  },
  fileUploadErrStyle: {
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: "none",
    },
    "& .HvFileUploaderDropZone-dropZoneContainer": {
      border: `1px solid ${theme.hv.palette.accent.acce3}`,
    },
  },
  hideFileUploaderArea: {
    padding: "0px",
    "& .HvFileUploaderDropZone-dropZoneLabelsGroup": {
      display: "none",
    },
    "& .HvFileUploaderDropZone-dropZoneContainerDisabled": {
      display: "none",
    },
    "& .HvFileUploaderFileList-list": {
      marginTop: "0px",
      backgroundColor: theme.hv.palette.atmosphere.atmo6,
    },
    "& .HvFileUploaderFile-icon": {
      display: "none",
    },
    "& .HvFileUploaderFileList-list": {
      marginTop: "10px",
    },
  },
  errorStyle: {
    display: "flex",
    alignItems: "center",
    padding: "0px",
    marginBottom: "10px",
    "& .HvTypography-normalText": {
      color: theme.hv.palette.accent.acce3,
    },
    "& .color0": {
      fill: theme.hv.palette.accent.acce3,
    },
  },
}));
const FileUploaderView = (props) => {
  const [list, setList] = useState([]);
  const classes = useStyles();
  const { t } = useTranslation();
  const { addFile, removeFile, fileValidationErr } = useFileUploader(props);

  return (
    <>
      <HvFileUploader
        className={
          list.length !== props.fileNumberLimit
            ? props.isFileError
              ? classes.fileUploadErrStyle
              : classes.fileUploaderStyle
            : classes.hideFileUploaderArea
        }
        fileList={list}
        onFilesAdded={(newFiles) => {
          newFiles.forEach((newFile) => addFile(newFile, setList));
        }}
        onFileRemoved={(removedFile) => {
          removeFile(removedFile, setList);
        }}
        acceptedFiles={props.fileExtensions}
        labels={{
          dropzone: t("fileUploaderInfoHeading"),
        }}
        maxFileSize={props.maxFileSizeInMB * 1024 * 1024} // converted in bytes
        multiple={false}
        disabled={list.length === props.fileNumberLimit}
      />
      {props.isFileError && !fileValidationErr && (
        <HvPanel className={classes.errorStyle}>
          <Fail></Fail>
          <HvTypography>{"Upload file"}</HvTypography>
        </HvPanel>
      )}
    </>
  );
};
FileUploaderView.propTypes = {
  fileNumberLimit: PropTypes.number.isRequired,
  fileExtensions: PropTypes.array.isRequired,
  maxFileSize: PropTypes.number.isRequired,
};

FileUploaderView.defaultProps = {
  fileNumberLimit: 1,
  fileExtensions: [".zip"],
  maxFileSize: 4, // size in MB
};
export default FileUploaderView;
