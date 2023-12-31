import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useDispatch, useSelector } from "react-redux";
import { setGatorRenderData, setGatorValuesData, setAggregatorMetaData } from "./store/gatorSlice";
import {
  GET_AGGREGATOR_DATA
} from "@core/services/dataService/workSpace/queries";
import { SAVE_AGGREGATOR_DATA, COPY_DATA_MASTER_TO_LOCAL } from "@core/services/dataService/workSpace/mutations";
import { setAggregatorPanelDirty, resetAggregatorErrors, setReleaseNotesAndVersion } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { aggregatorPanelStatus } from "@core/enums";
import { setUpdatePullClicked } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { AGGREGATOR } from "@core/constants";

const useGatorTaskControlPanel = (props) => {
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openFormulaDialog, setOpenFormulaDialog] = useState(false)
  const [getAggregatorData ] = useLazyQuery(
    GET_AGGREGATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const [saveAggregatorData] = useMutation(SAVE_AGGREGATOR_DATA);
  const [displayPanel, setDisplayPanel] = useState(false);
  const dispatch = useDispatch();
  const [tabelStatus, setTableStatus] = useState();
  const [isReadyOnly, setReadyOnly] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);
  const outdatedPopup = useSelector((store) => store.workSpaceSaveInfo.outdatedPopup);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const [openExportDialog, setOpenExportDialog] = useState(false);
  const [pulledStatus, setPulledStatus] = useState("");
  const [studyId,setStudyId] = useState(0);
  const [openPublishDialog,setPublishDialog] = useState(false);
  const [gatorType, setGatorType] = useState("");
  const { t } = useTranslation();
  const { gatorRenderData, gatorDataValues, InputMetadata, isInputsHasAnyValidationErrors, pulledVersion, releaseNotes, releaseStatus } = useSelector(
    (state) => {
      const store = state.gatorStore;
      return {
        gatorRenderData: store.gatorRenderData,
        gatorDataValues: store.gatorDataValues,
        InputMetadata: store.InputMetadata,
        isInputsHasAnyValidationErrors: store.isInputsHasAnyValidationErrors,
        pulledVersion: store.gatorPulledWorkspaceVersion,
        releaseStatus: store.releaseStatus,
        releaseNotes: store.releaseNotes
      }
    }
  );
  const [getPulledData] = useMutation(COPY_DATA_MASTER_TO_LOCAL);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);

  useEffect(() => {
    setIsLoading(true);
    getParameterData();
    if(isPublished){
      setTableStatus(aggregatorPanelStatus.Draft);
    }
    dispatch(resetAggregatorErrors());
  }, [props.node]);

    const getParameterData = () => {
    setTableStatus(aggregatorPanelStatus.New);
    getAggregatorData(
      {
        variables: {
          workspaceid: props.workspaceId,
          aggregatorinstanceid: props.taskInstanceId,
          aggregatortableid: props.tableId
        },
      },
      {
        fetchPolicy: "network-only",
      }
    ).then((res) => {
      if (
        res?.data?.get_aggregator_table_instance_data?.length !== 0 &&
        res?.data?.get_aggregator_table_instance_data?.length !== undefined
      ) {
        const aggregatorInstanceStatus = res?.data?.get_aggregator_table_instance_data[0]?.aggregator_instance_status;
        const aggregatorDataModel = res?.data?.get_aggregator_table_instance_data[0].aggregator_data_model;
        const aggregatorInstanceData = res?.data?.get_aggregator_table_instance_data[0].aggregator_instance_data;
        const aggregatorInstanceMetadata = res?.data?.get_aggregator_table_instance_data[0].aggregator_instance_metadata;
        setGatorType(res?.data?.get_aggregator_table_instance_data[0].gator_type);
        setTableStatus(aggregatorInstanceStatus);
        setStudyId((prev) => prev = res?.data?.get_aggregator_table_instance_data[0]?.study_id);
        setPulledStatus((prev) => prev = res?.data?.get_aggregator_table_instance_data[0].pulled_status);
        dispatch(setGatorRenderData(aggregatorDataModel));
        dispatch(setGatorValuesData(aggregatorInstanceData));
        dispatch(setAggregatorMetaData(aggregatorInstanceMetadata || {
          aliases: {},
          formulas: {
              variables: [],
              parameters: [],
          }}));
        dispatch(setReleaseNotesAndVersion({version: res?.data?.get_aggregator_table_instance_data[0]?.pulled_workspace_version, releaseNotes: res?.data?.get_aggregator_table_instance_data[0]?.publish_release_notes, releaseStatus: res?.data?.get_aggregator_table_instance_data[0]?.publish_type}))
        setIsLoading(false);
      }
    });
  };

  const getUpdatedDataForIntegrator = () => {
    getPulledData({
      variables:{
        workspace_id: props.workspaceId,
        study_id: studyId
      }
    }).then((res) => {
      dispatch(setUpdatePullClicked(true));
    })
  }

  const isFormulaGenerated = InputMetadata?.formulas?.parameters?.length;
  const isAggregator = gatorType === AGGREGATOR[1];
   /**
   * 
   * @param {*} event 
   * Event to display the node information on mouse over
   */
   const handleClickInfoEnter = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  /**
   * 
   * @param {*} event 
   * Event to hide the node information on mouse exit
   */
  const handleClickInfoLeave = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(false);
  };

  const handlePanelClose = () => {
    if (isAggregatorPanelDirty === true && !outdatedPopup) {
      props.handleConfirmationModal();
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      setPanelToggle(false);
      props.setPanel(false);
      props.unSelectNode();
    }
  }

  const saveData = () => {
    if(!isInputsHasAnyValidationErrors){
    saveAggregatorData({
      variables: {
        workspaceid: props.workspaceId,
        aggregatorinstancemetadata: InputMetadata,
        aggregatorinstanceid: props.taskInstanceId,
        aggregatorinstancedata: gatorDataValues
      }
    }).then((res) => {
      if (res?.data) {
        const aggregatorInstanceStatus = res?.data?.fn_update_aggregator_instance_data[0]?.aggregator_instance_status;
        setTableStatus(aggregatorInstanceStatus);
        setReadyOnly(true);
        dispatch(setAggregatorPanelDirty(false));
        displaySuccessSnackBar(t("Aggregatordatasaved"));
      }
    }).catch((error) => {
      displayErrorSnackBar(t("FailedToSaveData"));
    });
  }
  }

  const editData = () => {
    setTableStatus(aggregatorPanelStatus.New);
  }

  /**
    * 
    * @param {*} event 
    * Click event to handle expand collapse the config panel
  */
  const handleExpandPanel = (event) => {
    setPanelToggle(event);
  }

  const onDownloadClick = (item) => {
    if (item.name) {
      setOpenExportDialog(true);
    }
  }

  const closeDownload = () => {
    setOpenExportDialog(false);
  }

  const handleFormulasButtonClick = () => {
    setOpenFormulaDialog(true)
  }

  const handlePublishDialog = () => {
    setPublishDialog(prevState => !prevState );
  }

  return {
    handlePanelClose,
    displayPanel,
    isLoading,
    saveData,
    isReadyOnly,
    panelToggle, setPanelToggle,
    handleExpandPanel,
    editData,
    isInputsHasAnyValidationErrors,
    tabelStatus,
    handleClickInfoEnter,
    handleClickInfoLeave,
    open,
    anchorEl,
    aggregatorPanelStatus,
    isPublished,
    onDownloadClick,
    openExportDialog,
    closeDownload,
    handleFormulasButtonClick,
    openFormulaDialog,
    setOpenFormulaDialog,
    InputMetadata,
    pulledStatus,
    getUpdatedDataForIntegrator,
    pulledVersion,
    releaseNotes,
    releaseStatus,
    openPublishDialog,
    setPublishDialog,
    handlePublishDialog,
    isFormulaGenerated,
    isAggregator
  };
};

export default useGatorTaskControlPanel;
