import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID } from "@core/constants";
import { AccessData } from "@core/controlAccessIds";
import { taskExecutionStatus } from "@core/enums";
import metaDataService from "@core/utilities/metaDataService";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { DataModelTable } from "@components";
import { HvButton, HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import SourceListDropdownView from "./SourceListDropdownView";
import InputTaskFileGroup from "./InputTaskFileGroup";

/**
 * Component design to render the layout of input section of file task control panel.
 */
const FileInputSection = () => {
  // declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { isCanvasLocked }= useCanvasLocked();
  const { getControlPermission } = useControlPermissionService();

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const inputMetadata = useSelector((store) => store.workspaceStore.canvas.selectedNode?.InputMetadata);

  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isDisabled = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  //TO-DO: will work on the permission for the adit source button
  const hasAccess = getControlPermission(AccessData.inputPanelAccess.accessId);

  //For test, will remove U
  const sourcesU = useMemo(() => {
    const { resolve } = metaDataService(inputMetadata);
    return [...resolve(inDataModel?.sources)];
  }, [inDataModel, inputMetadata]);

  //For testing: will remove
  const sources = sourcesU.map(source => source.node_id === 100 ? {...source, node_id: 4000} : source);

  /**
   * Method to render button for edit sources
   * @returns
   */
  const editSourceButton = (
    <HvButton className={classes.editSourceBtn} variant="semantic" disabled={!hasAccess || isDisabled}>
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
          <SourceListDropdownView buttonHeader={editSourceButton} isEdit={true} />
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
        <div className={classes.inputContainer}>
          <DataModelTable />
          {
            sources?.map(source => (
              <InputTaskFileGroup source={source} key={source.node_id} />
            ))
          }
        </div>
      }
    </div>
  );
};

export default FileInputSection;
