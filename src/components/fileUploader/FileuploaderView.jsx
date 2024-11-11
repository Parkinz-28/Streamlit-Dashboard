import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  HvFileUploader,
  HvPanel,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { Fail } from "@hitachivantara/uikit-react-icons";
import { ZIP_FORMAT } from "@core/constants";
import PropTypes from "prop-types";
import useFileUploader from "./useFileUploader";
import { css } from "@emotion/css";

const styles = {
  fileUploaderStyle: css({
    marginBottom: "10px",
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: "none",
    },
  }),
  fileUploadErrStyle: css({
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: "none",
    },
    "& .HvFileUploaderDropZone-dropZoneContainer": {
      border: `1px solid ${theme.colors.brand}`,
    },
  }),
  hideFileUploaderArea: css({
    padding: "0px",
    "& .HvFileUploaderDropZone-dropZoneLabelsGroup": {
      display: "none",
    },
    "& .HvFileUploaderDropZone-dropZoneContainerDisabled": {
      display: "none",
    },
    "& .HvFileUploaderFileList-list": {
      marginTop: "10px",
      backgroundColor: theme.colors.atmo1,
    },
    "& .HvFileUploaderFile-icon": {
      display: "none",
    }
  }),
  errorStyle: css({
    display: "flex",
    alignItems: "center",
    padding: "0px",
    marginBottom: "10px",
    "& .HvTypography-body": {
      color: theme.colors.brand,
    },
    "& .color0": {
      fill: theme.colors.brand,
    },
  }),
};

const FileUploaderView = (props) => {
  const [list, setList] = useState([]);
  const classes = styles;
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
  fileNumberLimit: PropTypes.number,
  fileExtensions: PropTypes.array,
  maxFileSize: PropTypes.number,
};

FileUploaderView.defaultProps = {
  fileNumberLimit: 1,
  fileExtensions: [ZIP_FORMAT],
  maxFileSize: 4, // size in MB
};
export default React.memo(FileUploaderView);
