import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvListContainer, HvListItem, HvLoading, HvOverflowTooltip, HvTypography } from "@hitachivantara/uikit-react-core";
import { ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import PropTypes from "prop-types";

const OutputFiles = ({executionStatus, handleOpenDownloadAsset}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const isValidExecution = Object.values(taskExecutionStatus).includes(executionStatus);

  //declared all selector here
  const outDataModal = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initOutputValue);
  const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.numberOfFiles);
  const inFiles = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.in_files?.value);
  const uniqueFileCount = useMemo(() => new Set(inFiles?.map(file => file.path))?.size, [inFiles]);
  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const isSuccessStatus = isValidExecution && nodeStatus === taskExecutionStatus.Success;
  const matFiles = outDataModal?.out_files?.value;
  const MultipleFiles = numberOfFiles === 0 || uniqueFileCount === 1 ? t('ControlPanel.SingleFile') :t('ControlPanel.MoreFileFiles');
  const fileCount = numberOfFiles !== undefined ? numberOfFiles : uniqueFileCount;
  const displayFileCount = numberOfFiles !== undefined || uniqueFileCount > 0 ? `(${fileCount} ${MultipleFiles})` : '';
  const calculateGenerateAssetText = additionalConfigurationDetails?.isFileEstimationRequired && !(isNaN(numberOfFiles) && isNaN(uniqueFileCount)) ? `${t("ControlPanel.CalculateToGenerateAssets")} ${displayFileCount}` : t("ControlPanel.CalculateToGenerateAssets");
  
  const renderSingleFolderOutput = (
    <div className={classes.folderOutputContent}>
      <div className={classes.outputFileSection}>
        <img src={isSuccessStatus ? ICONS.DOCBLUE : ICONS.DOC} alt="doc-icon" />
        <HvTypography className={isSuccessStatus ? classes.downloadTextColor : classes.outputFolderText} variant="caption1">
          <HvOverflowTooltip
            data={isSuccessStatus ? `${matFiles[0]?.name} | ${matFiles[0]?.size}` : calculateGenerateAssetText}
            placement="top"
          />
        </HvTypography>
        {
          isSuccessStatus && (
            <HvButton className={classes.downloadButton} variant="primaryGhost" onClick={handleOpenDownloadAsset}>
              {t("Buttons.Download")}
            </HvButton>
          )
        }
      </div>
    </div>
  );

  const renderOutput = isSuccessStatus && matFiles?.length > 1 ?
    (
      <div className={classes.outputContainer}>
        <HvListContainer>
          {
            matFiles?.map((fileDetail) => (
              <HvListItem className={classes.outputFileRow} key={fileDetail.fileName}>
                <img
                  className={classes.inputDocIcon}
                  src={ICONS.DOC_BLACK}
                  alt="doc-icon"
                />
                <HvTypography variant="caption1" className={classes.outputFileRowName}>
                  {`${fileDetail.name} | ${fileDetail.size}`}
                </HvTypography>
              </HvListItem>
            ))
          }
        </HvListContainer>
      </div>
    ) : renderSingleFolderOutput;

  return outDataModal ? renderOutput : <HvLoading className={classes.loader} />;  
};

OutputFiles.propTypes = {
  executionStatus: PropTypes.string,
  handleOpenDownloadAsset: PropTypes.func
};

export default OutputFiles;
