import React, { useMemo, useRef } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID, CONTROL_PANEL_INPUT_CONTENT_ID } from "@core/constants";
import HvButtonWrapper from "@core/controls/HvButtonWrapper";
import { AccessType } from "@core/controlAccessIds";
import { taskExecutionStatus } from "@core/enums";
import metaDataService from "@core/utilities/metaDataService";
import { DataModelTable } from "@components";
import { HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import SourceListBaseDropdown from "./SourceListBaseDropdown";
import InputTaskFileGroup from "./InputTaskFileGroup";
import NoSourcesSection from "./NoSourcesSection";

/**
 * Component design to render the layout of input section of file task control panel.
 */
const FileInputSection = () => {
  // declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { isCanvasLocked } = useCanvasLocked();
  const inputContentRef = useRef(null);

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const inputMetadata = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);

  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isVisibleEditSources = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  const sources = useMemo(() => {
    const { resolve } = metaDataService(inputMetadata);
    return [...resolve(inputMetadata?.sources ?? [])];
  }, [inputMetadata]);


  /**
   * Method to render button for edit sources
   * @returns
   */
  const editSourceButton = (
    <div>
      <HvButtonWrapper className={classes.editSourceBtn} variant="semantic" accessType={AccessType.visibility} orAccess={!isVisibleEditSources}>
        <img alt="sources-edit-btn-icon" src={ICONS.NO_PARAMETER_BLACK} className={classes.editSourceBtnIcon} />
        {t("ControlPanel.EditSources")}
      </HvButtonWrapper>
    </div>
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
          <HvTypography>{t("Global.Inputs")}</HvTypography>
        </div>
        <div className={classes.bannerRightAlign}>
          {<SourceListBaseDropdown buttonHeader={editSourceButton} />}
        </div>
      </div>
    );
  };

  return (
    <div className={classes.input}>
      {renderInputBanner()}
      {!inDataModel && <HvLoading className={classes.loader} />}
      {
        inDataModel &&
        <div className={classes.inputContainer} id={CONTROL_PANEL_INPUT_CONTENT_ID} ref={inputContentRef}>
          <DataModelTable containerRef={inputContentRef} />
          {
            inDataModel.input?.in_files?.errors &&
            <HvTypography className={classes.noFileSelectedErrorMessage}>
              <img id={"warning-file-name-empty"} alt="warning-icon" src={ICONS.WARNINGTRIANGLE} />
              {t("ControlPanel.AtLeastOneFileSelected")}
            </HvTypography>
          }
          { 
            sources?.length
              ? sources.map(source => (
                <InputTaskFileGroup source={source} key={source.node_id} />
              ))
              : <NoSourcesSection />
          }
        </div>
      }
    </div>
  );
};

export default FileInputSection;
