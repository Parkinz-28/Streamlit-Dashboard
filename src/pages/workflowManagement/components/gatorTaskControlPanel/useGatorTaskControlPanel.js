import { useEffect, useState } from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { setGatorRenderData, setGatorValuesData } from "./store/gatorSlice";
import {
  GET_AGGREGATOR_DATA
} from "@core/services/dataService/workSpace/queries";
import { SAVE_AGGREGATOR_DATA } from "@core/services/dataService/workSpace/mutations";


const useGatorTaskControlPanel = (props) => {
  const [getAggregatorData, { loading: loadingInOut }] = useLazyQuery(
    GET_AGGREGATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const [saveAggregatorData] = useMutation(SAVE_AGGREGATOR_DATA);
  const [displayPanel, setDisplayPanel] = useState(false);
  const dispatch = useDispatch();
  const [isReadyOnly, setReadyOnly] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);

  const { gatorRenderData, gatorDataValues, InputMetadata } = useSelector(
    (state) => {
      const store = state.gatorStore;
      return {
        gatorRenderData: store.gatorRenderData,
        gatorDataValues: store.gatorDataValues,
        InputMetadata: store.InputMetadata
      }
    }
  );
  const [isLoading, setIsLoading] = useState(false);

  const data = {
    "columns": [{ "key": "G1", "displayName": "G1" }, { "key": "G2", "displayName": "G2" },
    { "key": "G3", "displayName": "G3" }, { "key": "G4", "displayName": "G4" }, { "key": "G5", "displayName": "G5" }, { "key": "G6", "displayName": "G6" }
    ],
    "parameters": {
      "P1": {
        "type": "Parameter",
        "value_type": "float",
        "validation_rules": [
          {
            "type": "InputCheck",
            "condition": {
              "type": "float"
            },
            "messageKey": "InvalidInput"
          }
        ]
      },
      "P2": {
        "type": "Parameter",
        "value_type": "float",
        "validation_rules": [
          {
            "type": "InputCheck",
            "condition": {
              "type": "float"
            },
            "messageKey": "InvalidInput"
          }
        ]
      },
      "P3": {
        "type": "Parameter",
        "value_type": "float",
        "validation_rules": [
          {
            "type": "InputCheck",
            "condition": {
              "type": "float"
            },
            "messageKey": "InvalidInput"
          }
        ]
      }
    }
  }

  let dataForUpdate = {
    "G1-P1": {
      "value": "",
      "isBinding": false,
      "IsFormulaGenerated": false,
      "guiunit": "kA",
    },
    "G1-P2": {
      "value": "",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": false,
      "guiunit": "kA"
    },
    "G1-P3": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA",
    },
    "G2-P1": {
      "value": "",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": false,
      "guiunit": "kA",
    },
    "G2-P2": {
      "value": 10,
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": false,
      "guiunit": "kA"
    },
    "G2-P3": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA"
    },
    "G3-P1": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA"
    },
    "G3-P2": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA"
    },
    "G3-P3": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA"
    },
    "G4-P1": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA",

    },
    "G4-P2": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA"
    },
    "G4-P3": {
      "value": "A+B",
      "isBinding": false,
      "isVectorGenerated": false,
      "IsFormulaGenerated": true,
      "guiunit": "kA"
    }
  }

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
  }, []);

  const getParameterData = () => {
    dispatch(setGatorRenderData(data));
    dispatch(setGatorValuesData(dataForUpdate))
    setIsLoading(false);
    getAggregatorData(
      {
        variables: {
          workspace_id: props.workspaceId,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    ).then((res) => {
      dispatch(setGatorRenderData(data));
      dispatch(setGatorValuesData(dataForUpdate))
      if (
        res?.data?.get_aggregator_table_instance_data?.length !== 0 &&
        res?.data?.get_aggregator_table_instance_data?.length !== undefined
      ) {
        // const data = res?.data?.get_aggregator_table_instance_data[0].aggregator_data_model;
        // const dataForUpdate = res?.data?.get_aggregator_table_instance_data[0].input_jsonb;
        // dispatch(setGatorRenderData(data));
        // dispatch(setGatorValuesData(dataForUpdate))
      }
    });
  };


  const handlePanelClose = () => {
    if (props.isDirty === true) {
      // props.handleConfirmationModal();
      setDisplayPanel(true);
    }
    else {
      setDisplayPanel(false);
      // setPanelToggle(false);
      props.setPanel(false);
      props.setSearchParams({})
      props.unSelectNode();
    }
  }

  const saveData = () => {
    saveAggregatorData({
      variables: {
        workspaceid: props.workspaceId,
        studyoutputmetadata: InputMetadata,
        studyoutputdataid: 3,
        studyoutputdata: gatorDataValues
      }
    }).then((res) => {
      if (res?.data) {
        setReadyOnly(true)
      }
    })
  }

  /**
    * 
    * @param {*} event 
    * Click event to handle expand collapse the config panel
  */
  const handleExpandPanel = (event) => {
    setPanelToggle(event);
  }

  return {
    handlePanelClose,
    displayPanel,
    isLoading,
    saveData,
    isReadyOnly,
    panelToggle, setPanelToggle,
    handleExpandPanel
  };
};

export default useGatorTaskControlPanel;
