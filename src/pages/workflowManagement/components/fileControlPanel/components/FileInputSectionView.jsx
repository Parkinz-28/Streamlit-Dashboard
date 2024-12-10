import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import metaDataService from "@core/utilities/metaDataService";
import { HvButton, HvInput, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import SourceListDropdownView from "./SourceListDropdownView";
import GeneralRow from "./GeneralRow";
import InputTaskFileGroup from "./InputTaskFileGroup";
import InputTaskFileItem from "./InputTaskFileItem";

/**
 * Component design to render the layout of input section of file task control panel.
 */
const FileInputSectionView = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const appStyles = defaultAppStyles;
  const { t } = useTranslation();

  //declared all state here
  const [sourceInputFiles, setSourceInputFiles] = useState([]);

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const inputMetadata = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);
  
  //declared all dependent initial here
  const { resolve } = metaDataService(inputMetadata);

  useEffect(() => {
    const alisedSources = resolve(inDataModel?.sources);
    alisedSources && setSourceInputFiles([...alisedSources]);
  }, [inDataModel]);

  /**
   * Method to render button for edit sources
   * @returns 
   */
  const editSourceButton = (
    <HvButton className={classes.editSourceBtn} variant="semantic">
      <img alt="sources-edit-btn-icon" src={ICONS.NO_PARAMETER_BLACK} className={classes.editSourceBtnIcon} />
      {t("EditSources")}
    </HvButton>
  );

  /**
   * Method to render input banner/header for the input section.
   * @returns 
   */
  const renderInputBanner = () => {
    return (
      <div className={classes.inputOutputBanner}>
        <div className={classes.bannerLeftAlign}>
          <img src={ICONS.INPUTICON} alt="input-icon" />
          <HvTypography>{t("Inputs")}</HvTypography>
        </div>
        <div className={classes.bannerRightAlign}>
          <HvInput
            id="search-input"
            type="search"
            placeholder="Search"
            className={`${appStyles.inputDefaultStyle} ${classes.searchBox}`}
          />
          <SourceListDropdownView buttonHeader={editSourceButton} />
        </div>
      </div>
    );
  };

  return (
    <div className={classes.input}>
      {renderInputBanner()}
      <div className={classes.inputContainer}>
        <GeneralRow />
        {
          sourceInputFiles?.map(source => (
            <InputTaskFileGroup>
              {
                source?.all_files?.map(file => (
                  <InputTaskFileItem name={file.name} path={file.path} size={file.size} />
                ))
              }
            </InputTaskFileGroup>
          ))
        }
      </div>
    </div>
  );
};

export default FileInputSectionView;
