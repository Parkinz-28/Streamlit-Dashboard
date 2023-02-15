import { useEffect, useState } from "react";
import { GET_TASK_DETAILS, GET_TASK_DETAILS_OUTPUT } from "../../../../core/services/dataService/workSpace/queries";
import { useLazyQuery } from "@apollo/client";
import { taskExecutionStatus } from "../../../../core/enums";
import { useTranslation } from "react-i18next";

const useComputingTaskControlPanel = (props) => {

  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [calutating, setCalutating] = useState(false);
  const [inputData, setInputData] = useState({});
  const [outputData, setOutputData] = useState({});
  const [getTaskDetails, { loading: loadingInOut }] = useLazyQuery(GET_TASK_DETAILS, { fetchPolicy: 'no-cache' });
  const [getTaskDetailsOut, { loading: loadingOut }] = useLazyQuery(GET_TASK_DETAILS_OUTPUT, { fetchPolicy: 'no-cache' });
  const initialData = { "input": {}, "output": {} };
  const [modelData, setModelData] = useState(initialData);
  const [executionStatus, setExecutionStatus] = useState(taskExecutionStatus.NotStarted);

  useEffect(() => {
    setModelData(initialData);
    getTaskDetailsInOut();
  }, [props.workspaceId, props.taskInstanceId, props.taskId]);

  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);

  useEffect(() => {
    if (props?.getTaskNodeStatus && props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id === parseInt(props.taskInstanceId)) {
      setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status === taskExecutionStatus.Success) {
        getTaskDetailsOutput(modelData.input);
      }
    }
  }, [props.getTaskNodeStatus]);

  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsInOut = () => {
    setModelData(initialData);
    getTaskDetails({
      variables: {
        "objects": {
          "workspace_id": props.workspaceId,
          "task_instance_id": props.taskInstanceId,
          "task_id": props.taskId,
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      handlePanelResponseData(res, null);
    }).catch((err) => {
      setModelData(initialData);
    });
  }

  /**
   * Get Task Details for initial and well when status is success
   * 
   */
  const getTaskDetailsOutput = (input) => {  
    setModelData({ input: input, output: {} });
    getTaskDetailsOut({
      variables: {
        "objects": {
          "workspace_id": props.workspaceId,
          "task_instance_id": props.taskInstanceId,
          "task_id": props.taskId,
        }
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      handlePanelResponseData(res, input);
    }).catch((err) => {
      setModelData(initialData);
    });
  }
  
  /**
   * 
   * @param {*} res
   * Handling the response for input and output seperate API calls  
   */
  const handlePanelResponseData = (res, input) => {  
    if (res?.data?.get_task_instance_data?.length !== 0) {
      setModelData({ "input": {
        "cables": {
            "l1": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                        {
                            "type": "Required",
                            "condition": {
                                "IsRequired": true
                            },
                            "messageKey": "Required"
                        },
                        {
                            "type": "RangeCheck",
                            "condition": {
                                "minValue": 10,
                                "maxValue": 100
                            },
                            "messageKey": "RangeCheck"
                        }
                    ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "km",
                    "options": [
                        "km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Length cable 1",
                "displayName": "l1"
            },
            "l2": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                        {
                            "type": "Required",
                            "condition": {
                                "IsRequired": true
                            },
                            "messageKey": "Required"
                        },
                        {
                            "type": "RangeCheck",
                            "condition": {
                                "minValue": 10,
                                "maxValue": 100
                            },
                            "messageKey": "RangeCheck"
                        }
                    ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "km",
                    "options": [
                        "km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Length cable 2",
                "displayName": "l2"
            },
            "l3": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "km",
                    "options": [
                        "km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Length cable 3",
                "displayName": "l3"
            },
            "l4": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "km",
                    "options": [
                        "km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Length cable 4",
                "displayName": "l4"
            },
            "type": "Group",
            "R1TMax": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                        {
                            "type": "Required",
                            "condition": {
                                "IsRequired": true
                            },
                            "messageKey": "Required"
                        },
                        {
                            "type": "Float",
                            "condition": {
                                "IsMartix": true
                            },
                            "messageKey": "Float"
                        }
                    ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 1 @ Max Temp",
                "displayName": "R1TMax"
            },
            "R1TMin": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 1 @ Min Temp",
                "displayName": "R1TMin"
            },
            "R2TMax": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 2 @ Max Temp",
                "displayName": "R2TMax"
            },
            "R2TMin": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                      {
                          "type": "Required",
                          "condition": {
                              "IsRequired": true
                          },
                          "messageKey": "Required"
                      }
                  ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 2 @ Min Temp",
                "displayName": "R2TMin"
            },
            "R3TMax": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                      {
                          "type": "Float",
                          "condition": {
                              "IsString": true
                          },
                          "messageKey": "Float"
                      }
                  ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 3 @ Max Temp",
                "displayName": "R3TMax"
            },
            "R3TMin": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                      {
                          "type": "Float",
                          "condition": {
                              "IsInt": true
                          },
                          "messageKey": "Float"
                      }
                  ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 3 @ Min Temp",
                "displayName": "R3TMin"
            },
            "R4TMax": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": "",
                    "validation_rules": [
                      {
                          "type": "Float",
                          "condition": {
                              "IsFloat": true
                          },
                          "messageKey": "Float"
                      }
                  ]
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 4 @ Max Temp",
                "displayName": "R4TMax"
            },
            "R4TMin": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Ohm/km",
                    "options": [
                        "Ohm/km"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Resistance cable 4 @ Min Temp",
                "displayName": "R4TMin"
            },
            "RtolMax": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "%",
                    "options": [
                        "%"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Tolerance for the max Resistance",
                "displayName": "RtolMax"
            },
            "RtolMin": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "%",
                    "options": [
                        "%"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Tolerance for the min Resistance",
                "displayName": "RtolMin"
            },
            "displayName": "Cables",
            "Configuration": {
                "type": "Parameter",
                "description": "System Configuration",
                "displayName": "Configuration",
                "Configuration": {
                    "type": "Property",
                    "value": "Symmetrical",
                    "options": [
                        "Symmetrical",
                        "Asymmetrical"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                }
            }
        },
        "power_defined": {
            "P": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "MW",
                    "options": [
                        "MW"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Active Power at Px",
                "displayName": "P"
            },
            "Px": {
                "Px": {
                    "type": "Property",
                    "value": "P1",
                    "options": [
                        "P1",
                        "P2",
                        "P3",
                        "P4"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "type": "Parameter",
                "description": "Set where the Power is defined",
                "displayName": "Px"
            },
            "Udc": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "DC Voltage",
                "displayName": "Udc"
            },
            "type": "Group",
            "displayName": "Power Defined",
            "Loss_inv_nom": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Nominal loss at Inverter",
                "displayName": "Loss_inv_nom"
            },
            "Loss_rect_nom": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Nominal loss at Rectifier",
                "displayName": "Loss_rect_nom"
            },
            "Loss_inv_rating_max": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Maximal Rating loss at Inverter",
                "displayName": "Loss_inv_rating_max"
            },
            "Loss_inv_rating_min": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Minimal Rating loss at Inverter",
                "displayName": "Loss_inv_rating_min"
            },
            "Loss_rect_rating_max": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Maximal Rating loss at Rectifier",
                "displayName": "Loss_rect_rating_max"
            },
            "Loss_rect_rating_min": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Minimal Rating loss at Rectifier",
                "displayName": "Loss_rect_rating_min"
            }
        },
        "converter_reactor": {
            "type": "Group",
            "Lv_Lv": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "H",
                    "options": [
                        "H"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Valve arm inductance defined Lv",
                "displayName": "Lv_Lv"
            },
            "Zv_Xv_Xv_Zv": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Quota defined Xv/Zv",
                "displayName": "Zv_Xv_Xv_Zv"
            },
            "displayName": "Converter Reactor"
        },
        "transformer_rating": {
            "Qf": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "MVAr",
                    "options": [
                        "MVAr"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Filter Reactive Power",
                "displayName": "Qf"
            },
            "Ub": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Base Voltage ",
                "displayName": "Ub"
            },
            "type": "Group",
            "f_max": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Hz",
                    "options": [
                        "Hz"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Frequency Max",
                "displayName": "f_max"
            },
            "f_min": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Hz",
                    "options": [
                        "Hz"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Frequency Min",
                "displayName": "f_min"
            },
            "f_nom": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "Hz",
                    "options": [
                        "Hz"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Frequency Nominal",
                "displayName": "f_nom"
            },
            "Qf_max": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "MVAr",
                    "options": [
                        "MVAr"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Maximum Qf",
                "displayName": "Qf_max"
            },
            "Qf_min": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "MVAr",
                    "options": [
                        "MVAr"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Minimum Qf",
                "displayName": "Qf_min"
            },
            "Upcc_max": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "PCC Voltage Min",
                "displayName": "Upcc_max"
            },
            "Upcc_min": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "PCC Voltage Max",
                "displayName": "Upcc_min"
            },
            "Upcc_nom": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "PCC Voltage Nominal",
                "displayName": "Upcc_nom"
            },
            "Upcc_norm": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "PCC Voltage Normalized",
                "displayName": "Upcc_norm"
            },
            "displayName": "Transformer Rating"
        },
        "transformer_impedance": {
            "UtN": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "kV",
                    "options": [
                        "kV"
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Nominal voltage Transformer",
                "displayName": "UtN"
            },
            "type": "Group",
            "Xt_pu": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "guiunit": {
                    "type": "Property",
                    "value": "p.u.",
                    "options": [
                        "p.u."
                    ],
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "binding_expression": ""
                },
                "description": "Transformer Reactance [pu ZtN]",
                "displayName": "Xt_pu"
            },
            "displayName": "Transformer Impedance"
        },
        "reactive_pc_and_corners_to_pq": {
            "type": "Group",
            "cos_phi_C": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "description": "Power Factor Capacitive",
                "displayName": "cos_phi_C"
            },
            "cos_phi_L": {
                "type": "Parameter",
                "value": {
                    "type": "Property",
                    "value": "",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value_type": "float",
                    "binding_expression": ""
                },
                "description": "Power Factor Inductive",
                "displayName": "cos_phi_L"
            },
            "displayName": "Reactive PC and Corners to PQ"
        }
    }, "output": res.data.get_task_instance_data[0].out_jsonb });
      if (props?.getTaskNodeStatus?.task_instance_execution[0]?.task_instance_id !== parseInt(props.taskInstanceId)) {
        setExecutionStatus(res.data.get_task_instance_data[0].last_execution_status);
      } else {
        setExecutionStatus(props?.getTaskNodeStatus?.task_instance_execution[0]?.execution_status);
      }      
    } else {
      setModelData(initialData);
    }
  }

  useEffect(() => {
    if (props.node) {
      setDisplayPanel(true);
    } else {
      setDisplayPanel(false);
    }
  }, [props]);

  /**
   * 
   * @param {*} event 
   * Click event to handle expand collapse the config panel
   */
  const handleExpandPanel = (event) => {
    setPanelToggle(event);
  }

  /**
   * Click event to handle to start the calculating
   */
  const handleCalculate = () => {
    setCalutating(true);
    setTimeout(() => {
      setCalutating(false);
    }, 10000)
  }

  /**
   * Click event to handle cancel the calculate function
   */
  const handleCancelCalculate = () => {
    setCalutating(false);
  }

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

  const checkIsValid = () => {
    return false;
  }

  const handlePanelClose = () => {
    setDisplayPanel(false);
    setPanelToggle(false);
    props.setPanel(false);
    props.unSelectNode();
  }

  return {
    modelData, anchorEl, open, panelToggle, calutating, displayPanel, handlePanelClose, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave, handleCalculate, handleCancelCalculate, setInputData, setOutputData, loadingInOut, loadingOut, executionStatus,checkIsValid
  };
};

export default useComputingTaskControlPanel;
