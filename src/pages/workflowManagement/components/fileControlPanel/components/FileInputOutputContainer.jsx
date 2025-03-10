import React from "react";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import FileInputSection from "./FileInputSection";
import OutputSection from "../../computingTaskControlPanel/OutputSection";
import PropTypes from "prop-types";

/**
 * This is the input/output wrapper section view used in file control panel.
 */
const FileInputOutputContainer = ({executionStatus, loadingInOut, loadingOut}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;

  return (
    <div className={classes.inputOutputContainer}>
      <FileInputSection />
      <OutputSection 
       executionStatus={executionStatus}
       loadingInOut={loadingInOut}
       loadingOut={loadingOut}
       />
    </div>
  );
};

FileInputOutputContainer.propTypes = {
  executionStatus : PropTypes.string,
  loadingInOut: PropTypes.bool,
  loadingOut: PropTypes.bool
};

export default FileInputOutputContainer;
