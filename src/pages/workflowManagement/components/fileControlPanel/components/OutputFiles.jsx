import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { useMsal } from "@azure/msal-react";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvListContainer, HvListItem, HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import { ID, HARMONICS_FILE_EXT } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import postAssetListRequest from "@core/services/executionService/assetListRequest";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import { setAssetList } from "../../store/workspaceSlice";
import PropTypes from "prop-types";

const OutputFiles = ({executionStatus, handleOpenDownloadAsset}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { instance } = useMsal();
  const isValidExecution = Object.values(taskExecutionStatus).includes(executionStatus);

  //declared all state here
  const [isLoading, setIsLoading] = useState(true);

  //declared all selector here
  const assetList = useSelector((state) => state.workspaceStore.assetList);
  const numberOfFiles = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.numberOfFiles);
  const label = useSelector((store) => store.workspaceStore.canvas.selectedNode.nodeDetails.data?.label);
  const currentWorkSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
  const inFileNames = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.in_files?.value);
  const additionalConfigurationDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration);

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const isSuccessStatus = isValidExecution && nodeStatus === taskExecutionStatus.Success;
  const matFiles = assetList?.filter(item => HARMONICS_FILE_EXT.some(extension => item?.fileName?.endsWith(extension)));
  const MultipleFiles = numberOfFiles === 0 || inFileNames?.length === 1 ? t('ControlPanel.SingleFile') :t('ControlPanel.MoreFileFiles');
  const fileCount = numberOfFiles !== undefined ? numberOfFiles : inFileNames?.length;
  const displayFileCount = numberOfFiles !== undefined || (inFileNames?.length !== undefined && inFileNames?.length > 0) ? `(${fileCount} ${MultipleFiles})` : '';
  const calculateGenerateAssetText = additionalConfigurationDetails?.isFileEstimationRequired && !(isNaN(numberOfFiles) && isNaN(inFileNames?.length)) ? `${t("ControlPanel.CalculateToGenerateAssets")} ${displayFileCount}` : t("ControlPanel.CalculateToGenerateAssets");

  const payload = {
    workspaceId: currentWorkSpaceId,
    taskInstanceId: taskInstanceId,
    nodeName: label
  };

  const getAssetList = (token) => {
    return postAssetListRequest(token, payload)
      .then((res) => {
        dispatch(setAssetList(res?.data?.blobFiles));
        setIsLoading(false);
      });
  };

  useEffect(() => {
      getToken(instance, utilityServiceApiRequest).then((data) => {
          const token = data?.accessToken;
          getAssetList(token);
      }).catch((error) => {
          setIsLoading(false);
      });
  }, [currentWorkSpaceId, taskInstanceId, instance]);

  const renderSingleFolderOutput = (
    <div className={classes.folderOutputContent}>
      <div className={classes.outputFileSection}>
        <img src={isSuccessStatus ? ICONS.DOCBLUE : ICONS.DOC} alt="doc-icon" />
        <HvTypography className={isSuccessStatus ? classes.downloadTextColor : classes.outputFolderText} variant="caption1">
          {isSuccessStatus ? matFiles[0]?.fileName : calculateGenerateAssetText}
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
                  {`${fileDetail.fileName} | ${fileDetail.fileSize}`}
                </HvTypography>
              </HvListItem>
            ))
          }
        </HvListContainer>
      </div>
    ) : renderSingleFolderOutput;

  return isLoading ? <HvLoading className={classes.loader} /> : renderOutput;
    
};

OutputFiles.propTypes = {
  executionStatus: PropTypes.string,
  handleOpenDownloadAsset: PropTypes.func
};

export default OutputFiles;
