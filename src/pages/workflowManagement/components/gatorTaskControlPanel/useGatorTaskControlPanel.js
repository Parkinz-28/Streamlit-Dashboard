import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useDispatch, useSelector } from "react-redux";
import { setGatorRenderData, setGatorValuesData, setAggregatorMetaData } from "./store/gatorSlice";
import {
  GET_AGGREGATOR_DATA
} from "@core/services/dataService/workSpace/queries";
import { SAVE_AGGREGATOR_DATA } from "@core/services/dataService/workSpace/mutations";
import { setAggregatorPanelDirty, resetAggregatorErrors } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { aggregatorPanelStatus } from "@core/enums";

const useGatorTaskControlPanel = (props) => {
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

  const { gatorRenderData, gatorDataValues, InputMetadata, isInputsHasAnyValidationErrors } = useSelector(
    (state) => {
      const store = state.gatorStore;
      return {
        gatorRenderData: store.gatorRenderData,
        gatorDataValues: store.gatorDataValues,
        InputMetadata: store.InputMetadata,
        isInputsHasAnyValidationErrors: store.isInputsHasAnyValidationErrors
      }
    }
  );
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
        setTableStatus(aggregatorInstanceStatus);
        dispatch(setGatorRenderData(aggregatorDataModel));
        dispatch(setGatorValuesData(aggregatorInstanceData));
        dispatch(setAggregatorMetaData(aggregatorInstanceMetadata || {aliases: {}}));
        setIsLoading(false);
      }
    });
  };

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
        aggregatorinstancemetadata: {
          aliases : {},
          formulas: {
            variables: [
              {variableName: "Test1", variableValue: 123, isBinding: false, error: null},
              {variableName: "Test1", variableValue: 123, isBinding: true, error: null}
            ],
            parameters: [
              {
                expressionName: "MCP General Information.Ppcc",
                expressionFormula: "Test2",
                expressionValue: null,
                error: null,
              },
              {
                expressionName: "MCP General Information.Ma_min",
                expressionFormula: "Test1",
                expressionValue: null,
                error: null,
              }
            ]
          }
        },
        aggregatorinstanceid: props.taskInstanceId,
        aggregatorinstancedata: gatorDataValues
      }
    }).then((res) => {
      if (res?.data) {
        const aggregatorInstanceStatus = res?.data?.fn_update_aggregator_instance_data[0]?.aggregator_instance_status;
        setTableStatus(aggregatorInstanceStatus);
        setReadyOnly(true);
        dispatch(setAggregatorPanelDirty(false));
      }
    })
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
    InputMetadata
  };
};

export default useGatorTaskControlPanel;
