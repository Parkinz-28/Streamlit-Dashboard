import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { taskNodeTypes, integratorStatus } from "@core/enums";
import { ICONS } from "@assets/icons/icons";
import {
  HvInput,
  HvTypography,
  HvButton,
  HvContainer,
  HvTooltip,
  HvDropDownMenu,
  theme
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
  Edit,
  DocExcel,
  Fail,
  Check
} from "@hitachivantara/uikit-react-icons";
import { useSelector, useDispatch } from 'react-redux';
import { AccessData, AccessType } from "@core/controlAccessIds";
import {  EXPORT_TABLE_TO_EXCEL, TASK_HISTORY, EXPAND, ID, ARCHIVED } from "@core/constants";
import { COPY_DATA_MASTER_TO_LOCAL } from "@core/services/dataService/workSpace/mutations";
import { GET_PARAMETER_DATA_TYPE, GET_MODIFIED_STATUS } from "@core/services/dataService/workSpace/queries";
import { useMutation, useLazyQuery } from "@apollo/client";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import PropTypes from "prop-types";
import ExportGatorTableToExcel from "../dialog/ExportGatorTableToExcel";
import PanelHeaderDetails from "./components/PanelHeaderDetails";
import AutoBindAndFormulas from "./components/AutoBindAndFormulas";
import ReleaseNotesView from "@pages/workflowManagement/components/gatorTaskControlPanel/dialog/PublishModel/ReleaseNotesView"
import { setIsAddOrDeleteCol, openAddEditColumn } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { setOpenTaskHistoryView } from "@components/HistoryDialog/store/projectHistorySlice";
import { controlPanelClose, setSelectedNodeDetails} from "@pages/workflowManagement/components/store/workspaceSlice";
import { useSearchParams } from 'react-router-dom';
import { createSelector } from "@reduxjs/toolkit";
import NewDataDialogView from "@pages/workflowManagement/components/gatorTaskControlPanel/dialog/NewDataDialogView";
import NewParameterView from "@pages/workflowManagement/components/gatorTaskControlPanel/dialog/NewParameterView";
import { setUpdatePullClicked } from "@pages/workflowManagement/workspaceManagementSlice";
import { css } from '@emotion/css';
import useConfirmationService from "@core/utilities/useConfirmationService";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";

const styles = {
  panelHeader: css({
    display: "flex",
    borderBottom: `2px solid ${theme.colors.atmo3}`,
    padding: "5px !important",
    maxWidth: "100%",
    justifyContent: "space-between"
  }),
  calculateAlign: css({
    gap:"16px",
    display: "flex",
  }),
  validationErrorStyle: css({
    padding: "8px",
    backgroundColor: theme.colors.negative_20,
    "&:hover": {
      backgroundColor: theme.colors.negative_20,
    }
  }),
  splitter: css({
    borderLeft: `2px solid ${theme.colors.atmo3}`,
    margin: "0 10px",
    padding: 0,
    minWidth: 2,
  }),
  updatePull:css({
    display: 'flex', 
    width: 'auto', 
    height: 32, 
    alignItems: "center", 
    justifyContent: "space-around", 
    background: `${theme.colors.warning_20}`,
    padding: '0 5px'
  }),
  updateButton:css({
    "&:hover":{
      background:"none"
    }
  }),
  versionDisplay:css({
    display: 'flex', 
    width: 'auto', 
    height: 32, 
    alignItems: "center"
  }),
  greenNodeWarningMsg: css({
    display: 'flex', 
    width: 'auto', 
    height: 32, 
    alignItems: "center", 
    justifyContent: "space-around", 
    background: `${theme.colors.warning_20}`,
    padding: '0 5px'
  }),
  versionText:css({
    marginLeft: 5,
    fontSize: 10
  }),
  versionLatest:css({
    color: theme.colors.positive
  }),
  obsoleteVersionText: css({
    fontSize: 10,
    color: theme.colors.negative
  }),
  obsoleteRocketIcon: css({
    margin: '15px 0 0 5px'
  }),
  controlPanelButtonStyle:css({
    minWidth:"32px",
    "&:first-child": {
      marginRight: "5px"
    },
  }),
  responsiveButton: css({
    "@media (max-width: 1350px)": {
      ".buttonText": {
        display: "none"
      }
    }
  }),
  disableButton: css({
    filter: "opacity(0.5)"
  }),
  panelHeaderStyles : css({
    display : "flex" , 
    alignItems : "center" , 
    gap: "8px"
  }),
  resetButton: css({
    minWidth: 32
  }),
  buttonText: css({
    display: "inline"
  }),
  tooltipStyle: css({
    "@media (max-width: 1350px)": {
      visibility: "visible"
    },
    "@media (min-width: 1351px)": {
      visibility: "hidden"
    }
  }),
  expandButton: css({
    maxWidth:"fit-content"
  })
};

function GatorPanelHeader({
isLoading,
unEditable,
readOnly,
isPublished,
toggleEdit,
studyName,
studyId,
pulledStatus,
showVersion,
isPublishedOutdated,
releaseStatus,
handleExpandPanel,
autoBindClickHandler,
panelToggle, 
setPanelToggle,
handleConfirmationModal,
updateModifiedTag,
resetAggregatorTable,
searchTerm,
setSearchTerm,
blocker
}) {
  const { t } = useTranslation();
  const classes = styles;
  const dispatch = useDispatch();
  const appStyles = defaultAppStyles;
  const isInputsHasAnyValidationErrors = useSelector(state => state.gatorStore.isInputsHasAnyValidationErrors);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workspaceOutdated = useSelector((store) => store.workspaceStore.workspaceOutdated);
  const aggInstanceId = selectedTaskNodeDetails?.data?.aggregator_instance_id;
  const tableId = selectedTaskNodeDetails?.data?.tableId;
  const pulledVersion = useSelector((state) => state.gatorStore.gatorPulledWorkspaceVersion);
  const [getPulledData] = useMutation(COPY_DATA_MASTER_TO_LOCAL);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const isProjectArchived = useSelector(store => store.workspaceStore.selectedProject?.projectStatus) === ARCHIVED;
  const dataModelNotEditable = useSelector((state) => state.gatorStore.additionalConfData?.dataModelNotEditable);
  const getWorkSpaceSaveInfo = createSelector( (state)=> state.workSpaceSaveInfo, (store)=>({
    workSpaceId : store?.workSpaceId,
    })
  );
  const { workSpaceId } = useSelector(getWorkSpaceSaveInfo);
  const [searchParams, setSearchParams] = useSearchParams();

  const [openPublishDialog, setPublishDialog] = useState(false);
  const [openExportDialog, setOpenExportDialog] = useState(false);
  const [openNewDataView, setOpenNewDataView] = useState(false);
  const [openNewParaView, setOpenNewParaView] = useState(false);
  const [dataType, setDataType] = useState([]);
  const [isIconOnly, setIsIconOnly] = useState(window.innerWidth < 1350);

  // Function to update the state based on screen width
  const handleResize = () => {
    setIsIconOnly(window.innerWidth < 1350);
  };

  // Set up event listener for screen resize
  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const expandParamLabel = searchParams?.get(EXPAND);
  const taskInstanseID = searchParams?.get(ID);
  
  const pulledStatusEqualityCheck = (firstValue, secondValue) => {
    return firstValue === secondValue 
  }

  let highlightVersionText = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Latest) && isPublishedOutdated ? classes.obsoleteVersionText : "";
  let icon = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Available) || pulledStatusEqualityCheck(pulledStatus, integratorStatus.Outdated) ? ICONS.PREVIEW : "";
  let renderIcon = pulledStatusEqualityCheck(pulledStatus, integratorStatus.Latest) ? ICONS.PUBLISHED : icon;
  let isAggregator = pulledStatusEqualityCheck(selectedTaskNodeDetails?.type, taskNodeTypes.aggregator);

  const { displaySaveConfirmation, displayResetConfirmation } = useConfirmationService();

  const openResetConfirmation = () => {
    displayResetConfirmation({ titleId: "ControlPanel.ResetAggregatorTitle", message: "ControlPanel.ResetAggregatorConfirmation", submitButtonText: "ControlPanel.Reset", onSubmitCallBackFn: () => { handleResetButton(); }});
  }

  const handleResetButton = () => {
   return resetAggregatorTable(
      {
        variables: {
          p_aggregator_instance_id: aggInstanceId,
          p_workspace_id: workSpaceId
        },
      }
    )
  }

  // query to check whether the data model is modified from the original template
  const [getModifiedStatus, { data }] = useLazyQuery(
    GET_MODIFIED_STATUS, 
    {
      variables: { aggregatorInstanceId: aggInstanceId },
      fetchPolicy: 'no-cache' 
    }
  );

  // invoke the query to get the modified status
  useEffect(() => {getModifiedStatus()}, [readOnly || updateModifiedTag]);
  // helper fn that checks data returned by query to see if data model is modified or not
  const isModifiedDataModel = () => {
    if (!data) { return false }
    if (!data.aggregator_instance?.length) { return false; }
    return !!data.aggregator_instance[0].updated_data_model;
  }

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


  /* controlPanelClose() updates the isPanelOpen state in the store to false and hence closing the control panel and
      during the re-render, the updated value of pulledStatus is used
  */

  const handleUpdatePulledData = () => {
    if (pulledStatus === integratorStatus.Outdated) {
      setOpenNewDataView(true);
    }
    else {
      getUpdatedDataForIntegrator();
      dispatch(controlPanelClose());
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

  const [getParameterDataType] = useLazyQuery(
    GET_PARAMETER_DATA_TYPE,
    {
      fetchPolicy: "no-cache",
      onCompleted: (res) => {
        const fullResponse = {
          data: res,
          loading: false,
          networkStatus: 7,
          error: null,
        };
        setDataType(fullResponse);
      },
      onError: (err) => { },
    }
  );

  const getDataTypes = () => {
    getParameterDataType({ fetchPolicy: "network-only" });
  };

  const addColumnClickHandler = () => {
    dispatch(openAddEditColumn(""))
  }

  const addRowClickHandler = () => {
    getDataTypes();
    setOpenNewParaView(true)
  }

  const handlePanelClose = () => {
    if (isAggregatorPanelDirty === true && !workspaceOutdated) {
      handleConfirmationModal();
      dispatch(setIsAddOrDeleteCol(false));
    }
    else {
      dispatch(controlPanelClose());
      dispatch(setSelectedNodeDetails({}));
      setSearchParams({})
    }
  }
  

  const dropDownMenus =
    isAggregator
      ? [
          {
            label: t("ControlPanel.TaskHistoryLabel"),
            id: "TaskHistoryLabelBtn",
            name: TASK_HISTORY,
            icon: <div><img alt="" src={ICONS.HISTORY}></img></div>,
          },
          {
            label: t("ControlPanel.ExportToExcel"),
            name: EXPORT_TABLE_TO_EXCEL,
            icon: <DocExcel />,
          },
        ]
      : [
          {
            label: t("ControlPanel.ExportToExcel"),
            name: EXPORT_TABLE_TO_EXCEL,
            icon: <DocExcel />,
          },
        ];

  const dropDownMenusWhenViewer =  [
    {
      label: t("ControlPanel.TaskHistoryLabel"),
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
        onContainerCreation={()=>{}}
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

  const handleSaveConfirmation = async () => {
    try {
      await toggleEdit(false);
      if (blocker.state === "blocked") {
        blocker.proceed()
      }
    } catch (error) {
      blocker.reset();
    }
  };

  const handleDiscardConfirmation = () => {
    blocker.proceed();
  }

  return(
    <HvContainer className={classes.panelHeader}>
      {/* left side items */}
      <PanelHeaderDetails 
        isModifiedDataModel = {isModifiedDataModel()}
      />

      {/* right side items */}
      <div className={classes.calculateAlign}>
        {isInputsHasAnyValidationErrors && (
          <div>
          <HvButtonWrapper 
            {...AccessData.inputPanelAccess} 
            accessType={AccessType.visibility} 
            variant="semantic" 
            className={classes.validationErrorStyle}
            startIcon={<Fail/>}>
            <HvTypography>
              {t("ControlPanel.ValidationError")}
            </HvTypography>
          </HvButtonWrapper>
          </div>
        )}
        <HvInput
        value={searchTerm} 
        placeholder={t("Placeholders.Search")} 
        id="aggregator-searchinput"
        type="search"
        onChange={(e)=>{setSearchTerm(e.target.value || '') }}
        inputProps={{ autoComplete: "off" }}
        className={`${appStyles.inputDefaultStyle} ${classes.searchbuttonMargin}`}
        />

        {!isLoading && !readOnly && (
          <>
            {!dataModelNotEditable && (
              <div className={classes.panelHeaderStyles}>
                <HvTooltip classes={{tooltip:classes.tooltipStyle}} title={<HvTypography>{t("ControlPanel.ResetToDefualt")}</HvTypography>}>
                  <HvButtonWrapper {...AccessData.inputPanelAccess}
                    id="resetToDefualt-btn"
                    onClick={() => { openResetConfirmation() }}
                    variant="secondaryGhost"
                    className={`${classes.resetButton} ${classes.responsiveButton}`}
                    disabled={!isModifiedDataModel()}
                    startIcon={<img alt="" src={ICONS.RESET_TO_DEFUALT} className={!isModifiedDataModel() && classes.disableButton} />}
                    icon={isIconOnly}
                  >
                    <span className={`${classes.buttonText} buttonText`}>{t("ControlPanel.ResetToDefualt")}</span>
                  </HvButtonWrapper>
                </HvTooltip>
                <HvTooltip classes={{tooltip:classes.tooltipStyle}} title={<HvTypography>{t("Buttons.AddParameter")}</HvTypography>}>
                  <HvButtonWrapper {...AccessData.inputPanelAccess}
                    id="add-param-btn"
                    onClick={() => { addRowClickHandler() }}
                    variant="secondaryGhost"
                    className={`${classes.controlPanelButtonStyle} ${classes.responsiveButton}`}
                    startIcon={<img alt="" src={ICONS.ROWADDGATOR} />}
                    icon={isIconOnly}
                  >
                    <span className={`${classes.buttonText} buttonText`}>{t("Buttons.AddParameter")}</span>
                  </HvButtonWrapper>
                </HvTooltip>
                <HvTooltip classes={{tooltip:classes.tooltipStyle}} title={<HvTypography>{t("ControlPanel.AddColumn")}</HvTypography>}>
                  <HvButtonWrapper {...AccessData.inputPanelAccess}
                    id="addColumn-btn"
                    onClick={() => { addColumnClickHandler() }}
                    variant="secondaryGhost"
                    placement = "left"
                    className={`${classes.controlPanelButtonStyle} ${classes.responsiveButton}`}
                    startIcon={<img alt="" src={ICONS.ADDCOLUMN} />}
                    icon={isIconOnly}
                  >
                    <span className={`${classes.buttonText} buttonText`}>{t("ControlPanel.AddColumn")}</span>
                  </HvButtonWrapper>
                </HvTooltip>
              </div>
            )}
            <div className={classes.panelHeaderStyles} >
              <AutoBindAndFormulas
                autoBindClickHandler={autoBindClickHandler}
                readOnly={readOnly}
              />
            </div>
          </>
        )}
        <div className = {classes.panelHeaderStyles} >
        {!isLoading && !unEditable &&
          (readOnly ? (
            <HvButtonWrapper {...AccessData.inputPanelAccess}
              id={t("Buttons.Edit")}
              startIcon={<Edit color={"atmo1"} />}
              variant="secondarySubtle"
              onClick={() => toggleEdit(true)}
              key="edit"
            >
              {t("Buttons.Edit")}
            </HvButtonWrapper>
          ) : (
            <HvButtonWrapper {...AccessData.inputPanelAccess}
              id={t("Buttons.Done")}
              startIcon={<Check color={"atmo1"} />}
              onClick={() => toggleEdit(false)}
              key="done"
            >
              {t("Buttons.Done")}
            </HvButtonWrapper>
          ))}
        </div>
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
                        {`${studyName} ${t('Global.version')} ${showVersion?.version_num} ${t('ControlPanel.OutdatedWarningMsg', {studyName})}`}
                        </HvTypography>
                      <HvButtonWrapper {...AccessData.inputPanelAccess}
                        variant="secondaryGhost"
                        classes={{ ghost: classes.updateButton }}
                        onClick={handleUpdatePulledData}
                      >
                        {t("Buttons.UpdateAnywayButton")}
                      </HvButtonWrapper>
                    </>
                    : <>
                      <HvTypography>{t("Global.NewDataAvailable")}</HvTypography>
                      <HvButtonWrapper {...AccessData.inputPanelAccess}
                        variant="secondaryGhost"
                        classes={{ ghost: classes.updateButton }}
                        onClick={handleUpdatePulledData}
                      >
                        {t("Buttons.updateBtnTitle")}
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
                  <Fail/> {`${studyName} ${t('Global.version')} ${showVersion?.version_num} ${t('ControlPanel.ContextOutdatedWarningMsg',{studyName})}`}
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
                {t("Global.version") + " " + pulledVersion}
              </HvTypography>
              <HvTypography
                variant="label"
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
            variant="semantic"
            icon
            aria-label="Info"
            onClick={handlePublishDialog}
          >
            <Info />
          </HvButton>
        }
        <div className = {classes.panelHeaderStyles} >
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
            className={classes.expandButton}
          />
        </HvButton> 

        <HvTooltip
          placement="bottom"
          title={
            <HvTypography position="bottom">{t("Global.Close")}</HvTypography>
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
        {blocker.state === "blocked" ? (
            displaySaveConfirmation({ message: t("SnackBar.StandardizeGatorConfirmationPopup"), onSubmitCallBackFn: () => { handleDiscardConfirmation() }, onSaveCallBackFn: handleSaveConfirmation,
            onCloseCallBackFn: () => { blocker.reset()}})
      ) : null}
      </div>
      {openNewDataView && pulledStatus === integratorStatus.Outdated &&
        <NewDataDialogView
          openNewDataView={openNewDataView}
          setOpenNewDataView={setOpenNewDataView}
          studyId={studyId}
          getUpdatedDataForIntegrator={getUpdatedDataForIntegrator}
          setPanelToggle={setPanelToggle}
        />
      }
      {openNewParaView &&
        <NewParameterView
          openNewParaView={openNewParaView}
          setOpenNewParaView={setOpenNewParaView}
          dataType={dataType}
        />
      }
      {openExportDialog && (
        <ExportGatorTableToExcel
          openExportDialog={openExportDialog}
          closeExportDialog={closeDownload}
          aggregatorTaskInstanceId={aggInstanceId}
          aggregatorTableId={tableId}
        />
      )}
      {openPublishDialog && (
        <ReleaseNotesView
          openPublishDialog={openPublishDialog}
          closeDialog={handlePublishDialog}
        />
      )}
    </HvContainer>
  )
}

export default React.memo(GatorPanelHeader);

GatorPanelHeader.propTypes = {
  isLoading: PropTypes.bool,
  unEditable: PropTypes.bool,
  readOnly: PropTypes.bool,
  toggleEdit: PropTypes.func,
  isViewerRole: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isPublished: PropTypes.bool,
  studyName: PropTypes.string,
  pulledStatus: PropTypes.string,
  showVersion: PropTypes.shape({
    version_num: PropTypes.string
  }),
  studyId: PropTypes.number,
  isPublishedOutdated: PropTypes.bool,
  pulledVersion: PropTypes.string,
  releaseStatus: PropTypes.string,
  panelToggle: PropTypes.bool,
  setPanelToggle: PropTypes.func,
  handleExpandPanel: PropTypes.func,
  autoBindClickHandler: PropTypes.func,
  handleConfirmationModal: PropTypes.func,
  resetAggregatorTable: PropTypes.func,
  updateModifiedTag: PropTypes.bool,
  searchTerm: PropTypes.string,
  setSearchTerm: PropTypes.func,
};