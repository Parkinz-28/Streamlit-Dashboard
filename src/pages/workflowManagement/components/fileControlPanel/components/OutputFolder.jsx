import React from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

const OutputFolder = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const isNewStatus = nodeStatus === taskExecutionStatus.New;

  return (
    <div className={classes.folderOutputContent}>
      <div className={classes.outputFileSection}>
        <img src={isNewStatus ? ICONS.DOC : ICONS.DOCBLUE} alt="doc-icon" />
        <HvTypography className={isNewStatus ? classes.outputFolderText : classes.downloadTextColor} variant="normalText">
          {isNewStatus ? t("CalculateToMergeFile") : "THE MOST AMAZING FILE.FILE"}
        </HvTypography>
        {
          !isNewStatus && (
            <HvButton className={classes.downloadButton} variant="primaryGhost">
              {t("Download")}
            </HvButton>
          )
        }
      </div>
    </div>
  );
};

export default OutputFolder;
