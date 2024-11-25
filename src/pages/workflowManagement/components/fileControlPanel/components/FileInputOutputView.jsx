import React from "react";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import FileInputSectionView from "./FileInputSectionView";
import FileMergerOutputSectionView from "./FileMergerOutputSectionView";

/**
 * This is the input/output wrapper section view used in file control panel.
 */
const FileInputOutputView = () => {
  const classes = fileInputOutputStyles;

  return (
    <div className={classes.inputOutputContainer}>
      <FileInputSectionView />
      <FileMergerOutputSectionView />
    </div>
  );
};

export default FileInputOutputView;
