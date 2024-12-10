import React from "react";
import { ICONS } from "@assets/icons/icons";
import { HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

const FileCollectorOutputSectionView = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;

  const listOutputFiles = () => {
    return (
      <HvListItem className={classes.outputFileRow}>
        <img
          className={classes.inputDocIcon}
          src={ICONS.DOC_BLACK}
          alt="doc-icon"
        />
        <HvTypography variant="caption1">
          {"filename.mat | 100KB"}
        </HvTypography>
      </HvListItem>
    );
  };
  
  return (
    <div className={classes.collectorOutputContainer}>
      <HvListContainer>
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
        {listOutputFiles()}
      </HvListContainer>
    </div>
  );
};

export default FileCollectorOutputSectionView;
