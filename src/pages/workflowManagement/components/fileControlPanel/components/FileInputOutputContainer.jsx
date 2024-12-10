import React from "react";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import FileInputSectionView from "./FileInputSectionView";
import FileOutputSectionView from "./FileOutputSectionView";

/**
 * This is the input/output wrapper section view used in file control panel.
 */
const FileInputOutputContainer = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;

  return (
    <div className={classes.inputOutputContainer}>
      <FileInputSectionView />
      <FileOutputSectionView />
    </div>
  );
};

export default FileInputOutputContainer;
