import React, { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from 'react-router-dom';
import { ID, CONTROL_PANEL_OUTPUT_CONTENT_ID } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import { taskExecutionStatus } from "@core/enums";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { HvButton, HvGrid, HvInput, HvLoading, HvSwitch, HvTypography } from "@hitachivantara/uikit-react-core";
import { updateToggleView } from "../store/workspaceSlice";
import fileInputOutputStyles from "../fileControlPanel/styles/FileInputOutputStyles";
import OutputFiles from "../fileControlPanel/components/OutputFiles";
import OutputDataModelTable from "@components/dataModel/OutputDataModelTable";
import DownloadAssetDialog from "./ComputingTaskActionPanel/dialogs/DownloadAsset/DownloadAssetDialog";
import PropTypes from "prop-types";

/**
 * Component design to render the layout of output section of file task control panel.
 */
const OutputSection = ({executionStatus, loadingInOut, loadingOut}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const appStyles = defaultAppStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  const outputContentRef = useRef(null);

  const [outputUpdate, setOutputUpdate] = useState(false);
  const [isAssetDialogOpened, setIsAssetDialogOpened] = useState(false);
  const [outputSearchText, setOutputSearchText] = useState("");

  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);
  const showOutputToggle = useSelector((state) => state.workspaceStore.canvas.selectedNode?.showOutputToggle ?? false);
  const outputToggleValue = useSelector((state) => state.workspaceStore.canvas.selectedNode?.OutputToggle);
  const outputFilesValue = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initOutputValue?.out_files?.value);

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const outputLoader = nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating || loadingInOut || loadingOut || outputUpdate;
  const isFileProducer = additionalConfigurationDetails?.IsFileProducer;
  const isSearchParamRequired = !additionalConfigurationDetails?.isSearchParmetersNotRequired;
  let isOutputPanelLoading = outputLoader || nodeStatus === undefined;

  const closeAsset = () => {
    setIsAssetDialogOpened(false);
  };

  const handleOpenDownloadAsset = () => {
    setIsAssetDialogOpened(true);
  };

  const renderDataModel = isFileProducer ?
    (<OutputFiles
      executionStatus={executionStatus}
      handleOpenDownloadAsset={handleOpenDownloadAsset}
    />) :
    (<OutputDataModelTable searchText={outputSearchText} containerRef={outputContentRef} />);

  return (
    <>
      <div className={classes.output}>
        <div className={classes.inputOutputBanner}>
          <div className={classes.bannerLeftAlign}>
            <img src={ICONS.OUTPUTICON} alt="output-icon" />
            <HvTypography>{t("Global.Outputs")}</HvTypography>
          </div>
          <div className={classes.bannerRightAlign}>
            {nodeStatus === taskExecutionStatus.Success && isFileProducer && outputFilesValue?.length > 1 &&
              (
                <div className={classes.outputBtnSection}>
                  <HvTypography className={classes.fileCount}>{`${outputFilesValue?.length} FILES`}</HvTypography>
                  <HvButton variant="semantic" className={classes.downloadAssetsBtn} onClick={handleOpenDownloadAsset}>
                    <img alt="download-assets-icon" src={ICONS.DOWNLOADBLUE} className={classes.downloadBtnIcon} />
                    {t("ControlPanel.DownloadAssests")}
                  </HvButton>
                </div>
              )
            }
            {showOutputToggle && !isFileProducer && !isOutputPanelLoading && (
              <HvGrid className={classes.outputToggle}>
                <HvSwitch
                  className={classes.toggleStyle}
                  onChange={(e) => {
                    setOutputUpdate(true);
                    dispatch(updateToggleView(!outputToggleValue));
                    setTimeout(() => {
                      setOutputUpdate(false);
                    }, 10);
                  }}
                  checked={outputToggleValue}
                />
                <HvTypography id="PreviousOutput" className={classes.switchStyle}>
                  {t("ControlPanel.PreviousOutput")}
                </HvTypography>
              </HvGrid>
            )}
            {isSearchParamRequired && !isOutputPanelLoading &&
              (
                <HvInput
                  id="search-output"
                  type="search"
                  placeholder={t("Placeholders.Search")}
                  value={outputSearchText}
                  onChange={(e) => {
                    setOutputSearchText(e.target.value || "");
                  }}
                  className={`${appStyles.inputDefaultStyle} ${classes.searchBox}`}
                />
              )
            }
          </div>
        </div>
        <div className={classes.inputContainer} id={CONTROL_PANEL_OUTPUT_CONTENT_ID} ref={outputContentRef}>
          {
          isOutputPanelLoading ?
            (
              <HvLoading className={classes.loader} />
            )
            : renderDataModel
          }
        </div>
      </div>
      {isAssetDialogOpened && (
        <DownloadAssetDialog
          openDialog={isAssetDialogOpened}
          closeDialog={closeAsset}
        />
      )}
    </>
  );
};

OutputSection.propTypes = {
  executionStatus : PropTypes.string,
  loadingInOut: PropTypes.bool,
  loadingOut: PropTypes.bool
};

export default OutputSection;
