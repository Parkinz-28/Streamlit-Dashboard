import React from 'react';
import {
  HvDialogTitle,
  HvTooltip,
  HvTypography,
  HvButton,
  HvTextArea,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import Divider from "@mui/material/Divider";
import { useTranslation } from "react-i18next";
import { HvLoading } from "@hitachivantara/uikit-react-core";

import { ICONS } from "@assets/icons/icons";
import { INPUT } from "@core/constants";
import { integratorStatus } from "@core/enums";
import DataModelTable from "@components/dataModel/DataModelTable";
import useWorkspaceIntegratorDrawer from "./useWorkspaceIntegratorDrawer";
import NewDataAvailableDialogView from "./Dialogs/NewDataAvailableDialogView";

const useStyles = makeStyles((theme) => ({
  wrapper: {
    minWidth: 500,
    borderTop: `1px solid ${theme.hv.palette.accent.acce7}`,
    left: 0,
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    position: "absolute"
  },
  latestBorder: {
    borderRight: `3px solid ${theme.hv.palette.semantic.sema1}`,
  },

  notLatestBorder: {
    borderRight: `3px solid ${theme.hv.palette.accent.acce1}`,
  },

  outdatedBorder: {
    borderRight: `3px solid ${theme.hv.palette.semantic.sema3}`,
  },

  dialogHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    "& .HvDialogTitle-root": {
      padding: 5,
    },
  },

  updateInformationMsg: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },

  updateInformation: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: theme.hv.palette.semantic.sema3,
    marginLeft: 15,
    marginRight: 15,
    paddingLeft: 5,
    height: "32px",
  },

  divider: {
    marginTop: 5,
  },

  verDivider: {
    marginTop: 5,
    height: 40,
    marginLeft: 10,
  },

  panelStyle: {
    padding: 0,
    overflowY: "scroll",
    height: "calc(100vh - 155px)",
  },

  pullBtnStyle: {
    marginLeft: 15,
    marginTop: 10,
  },

  loader: {
    height: "100%",
  },
  releaseNoteWrapper: {
    marginTop: "10px",
    display: "block",
    paddingLeft: "15px",
    marginRight: "15px",
    marginBottom: "10px",
  },
  releaseNoteText: {
    fontSize: "12px",
    fontWeight: 600,
    lineHeight: "18px",
  },
  headerLoader: {
    marginTop: 15,
  },
}));

const WorkspaceIntegratorDrawer = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const {
    resourceIntLoading,
    modelData,
    inputMetaData,
    setInputMetaData,
    handlePullClick,
    errorCounter,
    setErrorCounter,
    checkError,
    setShowError,
    showError,
    hidePullBtn,
    specificIntDetails,
    specificIntDataLoading,
    localCopyLoading,
    updateBtnClick,
    openNewDataDialog,
    setNewDataDialog,
    closeDataDialog,
  } = useWorkspaceIntegratorDrawer(props);

  const handleCloseIntegrator = () => {
    props.setOpenIntregtorDrawer(false);
    props.setSearchParams({});
  };

  return (
    <>
      <div
        className={`${classes.wrapper} ${
          specificIntDetails?.current_status === integratorStatus.Latest
            ? classes.latestBorder
            : specificIntDetails?.current_status === integratorStatus.Outdated
            ? classes.outdatedBorder
            : classes.notLatestBorder
        }`}
      >
        {specificIntDataLoading ? (
          <HvLoading className={classes.headerLoader} />
        ) : (
          <>
            <div className={classes.dialogHeader}>
              <HvDialogTitle
                id="integration-title"
                customIcon={<img alt='integrator' src={ICONS.INTEGRATOR} />}
              >
                {t("integrationTitle")}{" "}
              </HvDialogTitle>
              <div className={classes.dialogHeader}>
                {(specificIntDetails?.current_status ===
                  integratorStatus.Latest ||
                  specificIntDetails?.current_status ===
                    integratorStatus.Outdated) && (
                  <HvTypography variant="highlightText">{`${specificIntDetails?.study_name}-V${specificIntDetails?.version_num} ${specificIntDetails?.output_status}`}</HvTypography>
                )}
                <Divider
                  orientation="vertical"
                  flexItem
                  className={classes.verDivider}
                />
                <HvTooltip
                  placement="bottom"
                  title={
                    <HvTypography position="bottom">{t("Close")}</HvTypography>
                  }
                >
                  <HvButton
                    startIcon={<Close id="closeBtn" iconSize="S" />}
                    category="semantic"
                    onClick={handleCloseIntegrator}
                  />
                </HvTooltip>
              </div>
            </div>
            {specificIntDetails?.current_status !==
              integratorStatus.NotAvailable &&
              specificIntDetails?.current_status !== undefined &&
              specificIntDetails?.current_status !==
                integratorStatus.Latest && (
                <div className={classes.updateInformation}>
                  <div className={classes.updateInformationMsg}>
                    <img alt='warning' src={ICONS.WARNING}></img>
                    <HvTypography>{t("updateInfoMsg")}</HvTypography>
                  </div>
                  {!props.isProjectArchived && !props.isPublished &&
                    (specificIntDetails?.current_status ===
                      integratorStatus.Latest ||
                    specificIntDetails?.current_status ===
                      integratorStatus.Outdated) && (
                      <HvButton
                        variant="ghost"
                        onClick={() => updateBtnClick()}
                      >
                        {t("updateBtnTitle")}
                      </HvButton>
                    )}
                  {!props.isProjectArchived && !props.isPublished &&
                    specificIntDetails?.current_status ===
                      integratorStatus.Available && (
                      <HvButton id={"integrator-pullBtn"} variant="ghost" onClick={handlePullClick}>
                        {(!localCopyLoading && t("Pull")) || (
                          <HvLoading small hidden={!localCopyLoading} />
                        )}
                      </HvButton>
                    )}
                </div>
              )}
            <Divider className={classes.divider}></Divider>
            <div className={classes.panelStyle}>
              {specificIntDetails?.release_notes && (
                <div className={classes.releaseNoteWrapper}>
                  <HvTextArea
                    hideCounter
                    className={classes.textArea}
                    value={specificIntDetails?.release_notes}
                    label={t("ReleaseNotes")}
                    readOnly
                    rows={2}
                  />
                </div>
              )}
              {resourceIntLoading ? (
                <HvLoading className={classes.loader} />
              ) : (
                <DataModelTable
                  modelData={modelData.input}
                  input={modelData}
                  type={INPUT}
                  isIntregrator={true}
                  setInputMetaData={setInputMetaData}
                  inputMetaData={inputMetaData}
                  dataBindingNodes={props.dataBindingNodes}
                  nodes={props.nodes}
                  errorCounter={errorCounter}
                  setErrorCounter={setErrorCounter}
                  checkError={checkError}
                  setShowError={setShowError}
                  showError={showError}
                />
              )}
            </div>
          </>
        )}
        {
          <NewDataAvailableDialogView
            openDialog={openNewDataDialog}
            setNewDataDialog={setNewDataDialog}
            closeDialog={closeDataDialog}
            handleCloseIntegrator={handleCloseIntegrator}
            setSearchParams={props.setSearchParams}
            searchParams={props.searchParams}
            setPanel={props.setPanel}
          />
        }
      </div>
    </>
  );
};

export default React.memo(WorkspaceIntegratorDrawer);
