import React from 'react';
import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@mui/styles';
import { taskNodeTypes, integratorStatus } from "@core/enums";
import { ICONS } from "@assets/icons/icons";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvTooltip,
  HvTag,
  HvDropDownMenu
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  CompletedStep,
  Edit,
  DocExcel,
  Fail
} from "@hitachivantara/uikit-react-icons";
import { useSelector, useDispatch } from 'react-redux';
import { AccessData, AccessType } from "@core/controlAccessIds";
import {  EXPORT_TABLE_TO_EXCEL, TASK_HISTORY, EXPAND, ID } from "@core/constants";
import { SAVE_AGGREGATOR_DATA, COPY_DATA_MASTER_TO_LOCAL, AGG_INSTANCE_HISTORY } from "@core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import NodeInfoTooltip from './components/NodeInfoTooltip';
import PropTypes from "prop-types";
import useGatorTaskControlPanel from "../useGatorTaskControlPanel";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import ExportGatorTableToExcel from "../dialog/ExportGatorTableToExcel";
import PanelHeaderDetails from "./components/PanelHeaderDetails";
import AddRowsColumns from "./components/AddRowsColumns";
import AutoBindAndFormulas from "./components/AutoBindAndFormulas";
import { setIsAddOrDeleteCol } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { setOpenTaskHistoryView } from "@components/HistoryDialog/store/projectHistorySlice";
import { controlPanelClose, setSelectedNodeDetails} from "@pages/workflowManagement/components/store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';
import { createSelector } from "@reduxjs/toolkit";
import { setUpdatePullClicked } from "@pages/workflowManagement/workspaceManagementSlice";

const useStyles = makeStyles((theme) => ({
  panelHeader: {
    display: "flex",
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    padding: 5,
    maxWidth: "100%",
  },
  calculateAlign: {
    marginLeft: "auto",
    display: "flex",
  },
  validationErrorStyle: {
    marginRight: "5px",
    backgroundColor: theme.hv.palette.semantic.sema9,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema9,
    }
  },
  controlPanelButtonStyle:{
    marginLeft: "5px",
    marginRight: "5px",
    border: `1px solid ${theme.hv.palette.accent.acce1}`,
    "&:first-child": {
      marginRight: "5px"
    },
  },
  splitter: {
    borderLeft: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    margin: "0 10px",
    padding: 0,
    minWidth: 2,
  },
  updatePull:{
    display: 'flex', 
    width: 'auto', 
    height: 32, 
    alignItems: "center", 
    justifyContent: "space-around", 
    background: `${theme.hv.palette.semantic.sema20}`,
    padding: '0 5px'
  },
  updateButton:{
    "&:hover":{
      background:"none"
    }
  },
  versionDisplay:{
    display: 'flex', 
    width: 'auto', 
    height: 32, 
    alignItems: "center"
  },
  greenNodeWarningMsg: {
    display: 'flex', 
    width: 'auto', 
    height: 32, 
    alignItems: "center", 
    justifyContent: "space-around", 
    background: `${theme.hv.palette.semantic.sema20}`,
    padding: '0 5px'
  },
  versionText:{
    marginLeft: 5,
    fontSize: 10
  },
  versionLatest:{
    color: theme.hv.palette.semantic.sema1
  },
  obsoleteRocketIcon: {
    margin: '15px 0 0 5px'
  },
  obsoleteVersionText: {
    fontSize: 10,
    color: theme.hv.palette.semantic.sema4
  },
}));

function GatorPanelHeader({
isLoading,
unEditable,
readOnly,
isViewerRole,
isProjectArchived,
isPublished,
toggleEdit,
studyName,
studyId,
pulledStatus,
showVersion,
isPublishedOutdated,
releaseStatus,
handleExpandPanel,
autoBindClickHandler
}) {
  const { t } = useTranslation();
  const classes = useStyles({});
  const dispatch = useDispatch();
  const isInputsHasAnyValidationErrors = useSelector(state => state.gatorStore.isInputsHasAnyValidationErrors);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id;
  const tableId = selectedTaskNodeDetails?.data?.tableId;
  const pulledVersion = useSelector((state) => state.gatorStore.gatorPulledWorkspaceVersion);

  const [getPulledData] = useMutation(COPY_DATA_MASTER_TO_LOCAL);
  const [taskHistory] = useMutation(AGG_INSTANCE_HISTORY);

  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const getWorkSpaceSaveInfo = createSelector( (state)=> state.workSpaceSaveInfo, (store)=>({
    outdatedPopup : store?.outdatedPopup,
    workSpaceId : store?.workSpaceId,
    })
  );
  const {outdatedPopup, workSpaceId } = useSelector(getWorkSpaceSaveInfo);
  const [searchParams, setSearchParams] = useSearchParams();

  const [panelToggle, setPanelToggle] = useState(false);
  const [openPublishDialog, setPublishDialog] = useState(false);
  const [openExportDialog, setOpenExportDialog] = useState(false);
  const [openNewDataView, setOpenNewDataView] = useState(false);

  const expandParamLabel = searchParams?.get(EXPAND);
  const taskInstanseID = searchParams?.get(ID);
  
  const pulledStatusEqualityCheck = (firstValue, secondValue) => {
    return firstValue === secondValue 
  }

  let highlightVersionText = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Latest) && isPublishedOutdated ? classes.obsoleteVersionText : "";
  let icon = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Available) || pulledStatusEqualityCheck(pulledStatus, integratorStatus.Outdated) ? ICONS.PREVIEW : "";
  let renderIcon = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Latest) ? ICONS.PUBLISHED : icon;
  let isAggregator = pulledStatusEqualityCheck(selectedTaskNodeDetails?.type, taskNodeTypes.aggregator);

  const handlePublishDialog = () => {
    setPublishDialog(prevState => !prevState);
  }

  const closeDownload = () => {
    setOpenExportDialog(false);
  }

  const onDownloadClick = (item) => {
    if(item?.name === EXPORT_TABLE_TO_EXCEL){
      setOpenExportDialog(true);
    }else{
      dispatch(setOpenTaskHistoryView(true));
      setSearchParams({ expand: expandParamLabel, id: taskInstanseID, history: "1" })
    }
  }

  const handleUpdatePulledData = () => {
    if (pulledStatus === integratorStatus.Outdated) {
      setOpenNewDataView(true);
    } else if (pulledStatus === integratorStatus.Outdated) {
      setOpenNewDataView(true);
    } else {
      getUpdatedDataForIntegrator();
    }
  };

  const getUpdatedDataForIntegrator = () => {
    getPulledData({
      variables: {
        workspace_id: workSpaceId,
        study_id: studyId
      }
    }).then((res) => {
      dispatch(setUpdatePullClicked(true));
    })
  }

  const handlePanelClose = () => {
    if (isAggregatorPanelDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      dispatch(setIsAddOrDeleteCol(false));
    }
    else {
      setPanelToggle(false);
      dispatch(controlPanelClose());
      dispatch(setSelectedNodeDetails({}));
      setSearchParams({})
    }
  }
  

  const dropDownMenus =
    isAggregator
      ? [
          {
            label: t("TaskHistoryLabel"),
            id: "TaskHistoryLabelBtn",
            name: TASK_HISTORY,
            icon: <img alt="" src={ICONS.HISTORY}></img>,
          },
          {
            label: t("ExportToExcel"),
            name: EXPORT_TABLE_TO_EXCEL,
            icon: <DocExcel />,
          },
        ]
      : [
          {
            label: t("ExportToExcel"),
            name: EXPORT_TABLE_TO_EXCEL,
            icon: <DocExcel />,
          },
        ];

  const dropDownMenusWhenViewer =  [
    {
      label: t("TaskHistoryLabel"),
      id: "TaskHistoryLabelBtn",
      name: TASK_HISTORY,
      icon: <img alt="" src={ICONS.HISTORY}></img>,
    },
  ];

  const renderDropdown = () => {
    return (
      <HvDropDownMenu
        id="download_dropdown"
        keepOpened={false}
        dataList={isViewerRole ? dropDownMenusWhenViewer : dropDownMenus}
        onClick={(e, item) => {
          onDownloadClick(item);
        }}
      />
    )
  };

  const toShowHistoryDropdown = () => {
    const renderIfViewer = isAggregator ? renderDropdown() : <></>;
    return isViewerRole ? renderIfViewer : !isProjectArchived && renderDropdown();
  };

  return(
    <HvContainer className={classes.panelHeader}>
      {/* left side items */}
      <PanelHeaderDetails 
        readOnly = {readOnly}
      />

      {/* right side items */}
      <div className={classes.calculateAlign}>
        {isInputsHasAnyValidationErrors && (
          <HvButtonWrapper 
            {...AccessData.inputPanelAccess} 
            accessType={AccessType.visibility} 
            category="semantic" 
            className={classes.validationErrorStyle}>
            <Fail/>
            <HvTypography>
              {t("ValidationError")}
            </HvTypography>
          </HvButtonWrapper>
        )}
        {!isLoading && !readOnly && (
          <>
            <AddRowsColumns 
              pulledStatus={pulledStatus}
              openNewDataView={openNewDataView} 
              setOpenNewDataView={setOpenNewDataView}
              getUpdatedDataForIntegrator={getUpdatedDataForIntegrator}
              studyId={studyId} 
              setPanelToggle={setPanelToggle}
            />
            <HvButton category="semantic" className={classes.splitter} />
            <AutoBindAndFormulas 
              autoBindClickHandler={autoBindClickHandler}
              readOnly={readOnly}
            />
            <HvButton
              category="semantic"
              className={classes.splitter}
            />
          </>
        )}
        {!isLoading && !unEditable &&
          (readOnly ? (
            <HvButtonWrapper {...AccessData.inputPanelAccess}
              id={t("Edit")}
              startIcon={<Edit color={"atmo1"} />}
              category={"secondary"}
              onClick={() => toggleEdit(true)}
              key="edit"
            >
              {t("Edit")}
            </HvButtonWrapper>
          ) : (
            <HvButtonWrapper {...AccessData.inputPanelAccess}
              id={t("Done")}
              startIcon={<CompletedStep color={"atmo1"} />}
              onClick={() => toggleEdit(false)}
              key="done"
            >
              {t("Done")}
            </HvButtonWrapper>
          ))}
        {!isLoading && !isViewerRole &&
          !isProjectArchived && !isPublished &&
          selectedTaskNodeDetails?.type === taskNodeTypes.integrator &&
          pulledStatus !== integratorStatus.NotAvailable && (
            <div style={{ display: "flex", gap: 6 }}>
              {pulledStatus !== integratorStatus.Latest && (
                <div className={classes.updatePull}>
                  <Fail />
                  {
                    isPublishedOutdated && pulledStatus !== integratorStatus.Latest
                    ? <>
                      <HvTypography>
                        {`${studyName} ${t('version')} ${showVersion?.version_num} ${t('OutdatedWarningMsg', {studyName})}`}
                        </HvTypography>
                      <HvButtonWrapper {...AccessData.inputPanelAccess}
                        category="ghost"
                        classes={{ ghost: classes.updateButton }}
                        onClick={handleUpdatePulledData}
                      >
                        {t("UpdateAnywayButton")}
                      </HvButtonWrapper>
                    </>
                    : <>
                      <HvTypography>{t("NewDataAvailable")}</HvTypography>
                      <HvButtonWrapper {...AccessData.inputPanelAccess}
                        category="ghost"
                        classes={{ ghost: classes.updateButton }}
                        onClick={handleUpdatePulledData}
                      >
                        {t("updateBtnTitle")}
                      </HvButtonWrapper>
                    </>
                  }
                </div>
              )}
            </div>
          )}
        {!isLoading && !isViewerRole &&
          !isProjectArchived && pulledVersion !== null &&
          selectedTaskNodeDetails?.type === taskNodeTypes.integrator && pulledStatus !== integratorStatus.Available && (
            <div className={classes.versionDisplay}>
              {
                isPublishedOutdated && pulledStatus === integratorStatus.Latest &&
                <HvTypography  className={classes.greenNodeWarningMsg}>
                  <Fail/> {`${studyName} ${t('version')} ${showVersion?.version_num} ${t('ContextOutdatedWarningMsg',{studyName})}`}
                </HvTypography>
              }
              <HvTypography
                className={`
                  ${classes.versionText} 
                  ${pulledStatus === integratorStatus.Latest && !isPublishedOutdated
                    ? classes.versionLatest
                    : highlightVersionText
                  }
                `}
              >
                {t("version") + " " + pulledVersion}
              </HvTypography>
              <HvTypography
                variant="highlightText"
                className={`
                  ${classes.versionText} 
                  ${pulledStatus === integratorStatus.Latest && !isPublishedOutdated
                    ? classes.versionLatest
                    : highlightVersionText
                  }
                `}
              >
                {releaseStatus?.toString().toUpperCase()}
              </HvTypography>
              {
                pulledStatus === integratorStatus.Latest && isPublishedOutdated
                  ? <img alt="" src={ICONS.OBSOLETEROCKET} className={classes.obsoleteRocketIcon}/> 
                  : <img alt="" src={renderIcon} />
              }
            </div>
          )}
        {!isLoading && !isViewerRole &&
          !isProjectArchived &&
          selectedTaskNodeDetails?.type === taskNodeTypes.integrator && pulledStatus !== integratorStatus.NotAvailable && releaseStatus !== null &&
          <HvButton
            category="semantic"
            icon
            aria-label="Info"
            onClick={handlePublishDialog}
          >
            <Info />
          </HvButton>
        }
        <HvButton
          category="semantic"
          className={classes.splitter}
        />
        { !isLoading && toShowHistoryDropdown() }
        <HvButton
          onClick={() => handleExpandPanel(!panelToggle)}
          id="toggle"
          icon
          aria-label="Expand/Collapse"
        >
          <img
            src={panelToggle ? ICONS.COLLAPSE : ICONS.EXPAND}
            alt="toggle"
          />
        </HvButton>
        <HvTooltip
          placement="bottom"
          title={
            <HvTypography position="bottom">{t("Close")}</HvTypography>
          }
        >
          <HvButton
            id="close"
            onClick={handlePanelClose}
            icon
            aria-label="Actions"
          >
            <Close />
          </HvButton>
        </HvTooltip>
      </div>
      {openExportDialog && (
        <ExportGatorTableToExcel
          openExportDialog={openExportDialog}
          closeExportDialog={closeDownload}
          aggregatorTaskInstanceId={aggInstanceId}
          aggregatorTaskInstanceName={selectedTaskNodeDetails?.data?.label}
          aggregatorTableId={tableId}
        />
      )}
      {openPublishDialog && (
        <ReleaseNotesView
          openPublishDialog={openPublishDialog}
          setPublishDialog={setPublishDialog}
          closeDialog={handlePublishDialog}
        />
      )}
    </HvContainer>
  )
}

export default React.memo(GatorPanelHeader);

GatorPanelHeader.propTypes = {
  selectedTaskNodeDetails: PropTypes.shape({
    type: PropTypes.string,
    data: PropTypes.shape({
      label: PropTypes.string
    })
  }),
  isLoading: PropTypes.bool,
  unEditable: PropTypes.bool,
  readOnly: PropTypes.bool,
  isAggregator: PropTypes.bool,
  toggleEdit: PropTypes.func,
  isViewerRole: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isPublished: PropTypes.bool,
  studyName: PropTypes.string,
  pulledStatus: PropTypes.string,
  showVersion: PropTypes.shape({
    version_num: PropTypes.string
  }),
  isPublishedOutdated: PropTypes.bool,
  handleUpdatePulledData: PropTypes.func,
  highlightVersionText: PropTypes.string,
  pulledVersion: PropTypes.string,
  releaseStatus: PropTypes.string,
  renderIcon: PropTypes.string,
  handlePublishDialog: PropTypes.func,
  panelToggle: PropTypes.bool,
  handleExpandPanel: PropTypes.func,
  handlePanelClose: PropTypes.func,
  onDownloadClick: PropTypes.func,
  autoBindClickHandler: PropTypes.func
};