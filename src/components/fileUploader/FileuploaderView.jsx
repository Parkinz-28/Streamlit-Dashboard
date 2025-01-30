import React, { useState } from "react";
import {
  HvFileUploader,
  HvPanel,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { Fail } from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useFileUploader from "./useFileUploader";
import { css } from "@emotion/css";
import { ZIP_FORMAT, INVALID, VALID } from "@core/constants";

const styles = {
  fileUploaderStyle: css({
    marginBottom: "8px",
    marginTop: "8px",
    "& .HvInfoMessage-root": {
      display: "none",
    },
  }),
  fileUploadErrStyle: css({
    marginTop: "10px",
    "& .HvInfoMessage-root": {
      display: "none",
    },
    "& .HvDropZone-dropZoneContainer": {
      border: `1px solid ${theme.colors.brand}`,
    },
  }),
  hideFileUploaderArea: css({
    padding: "0px",
    "& .HvDropZone-dropZoneLabelsGroup": {
      display: "none",
    },
    "& .HvDropZone-dropZoneContainerDisabled": {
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
    "& .HvTypography-body": {
      fontSize: 14,
      lineHeight: "21px",
      color: theme.colors.negative_120,
    },
    "& .color0": {
      fill: theme.colors.brand,
    },
  }),
  errorIconStyle: css({
    height: '24px',
    width: '24px'
  })
};

const FileUploaderView = (props) => {
  
  const [list, setList] = useState([]);
  const classes = styles;
  const { t } = useTranslation();
  const { addFile, removeFile } = useFileUploader(props);

  return (
    <>
      <HvFileUploader
        id={props.fileType}
        className={
          list.length !== props.fileNumberLimit
            ? props.isFileError
              ? classes.fileUploadErrStyle
              : classes.fileUploaderStyle
            : classes.hideFileUploaderArea
        }
        fileList={list}
        onFilesAdded={(newFiles) => {
          newFiles.forEach((newFile) => {
              addFile(newFile, setList);
              props.onFilesAdded(newFile);
          });
        }}
        onFileRemoved={(removedFile) => {
          removeFile(removedFile, setList);
        }}
        accept={props.fileExtensions}
        labels={{
          acceptedFiles: "(json files)",
          dropzone: props.dropzone,
        }}
        maxFileSize={props.maxFileSizeInMB * 1024 * 1024} // converted in bytes
        multiple={false}
        disabled={list.length === props.fileNumberLimit}
      />
      {(props.isDirty || props.status === INVALID) && (
        <HvPanel id={"file-error-panel"} className={classes.errorStyle}>
          <Fail className={classes.errorIconStyle}></Fail>
          <HvTypography>{props.status === VALID ? t("StudyManagement.ImproperJsonSyntaxMsg"): props.statusMessage }</HvTypography>
        </HvPanel>
      )}
    </>
  );
};

FileUploaderView.propTypes = {
  fileNumberLimit: PropTypes.number,
  fileExtensions: PropTypes.array,
  fileType: PropTypes.string,
  onFilesAdded: PropTypes.func,
  dropzone: PropTypes.string,
  isDirty: PropTypes.bool,
  status: PropTypes.string,
  statusMessage: PropTypes.string,
  maxFileSizeInMB: PropTypes.number,
  isFileError: PropTypes.bool,
};

FileUploaderView.defaultProps = {
  fileNumberLimit: 1,
  fileExtensions: [ZIP_FORMAT],
  maxFileSizeInMB: 4, // size in MB
};

export default React.memo(FileUploaderView);