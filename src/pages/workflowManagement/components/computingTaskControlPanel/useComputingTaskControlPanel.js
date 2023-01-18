import { useEffect, useState } from "react";

const useComputingTaskControlPanel = (props) => {

  const [displayPanel, setDisplayPanel] = useState(false);
  const [panelToggle, setPanelToggle] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [open, setOpen] = useState(false);
  const [calutating, setCalutating] = useState(false);

  const _modelData = {
    input: {
      general: {
        "type": "Group",
        "displayName": "General",
        "calculation_settings": {
            "type": "Group",
            "displayName": "Calculation Settings",
            "calc_typedat": {
                "type": "Parameter",
                "displayName": "Calculation Type",
                "description": "Calculation Type",
                "calc_typedat": {
                    "type": "Property",
                    "ui_type": "Dropdown",
                    "value": "PQ capability",
                    "options": [
                        "PQ pairs",
                        "PQ capability"
                    ]
                }
            }
        },
        "basic_data": {
            "type": "Group",
            "displayName": "Basic data",
            "stationname": {
                "type": "Parameter",
                "displayName": "Station Name",
                "description": "Station Name",
                "value": {
                    "type": "Property",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value": "SwedenA",
                    "value_type": "string"
                }
            },
            "freq": {
                "type": "Parameter",
                "displayName": "freq",
                "description": "Actual System Frequency",
                "guiunit": {
                    "type": "Property",
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "value": "Hz",
                    "options": [
                        "Hz"
                    ]
                },
                "value": {
                    "type": "Property",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value": [],
                    "value_type": "Array"
                }
            },
            "udref": {
                "type": "Parameter",
                "displayName": "udref",
                "description": "DC Voltage Reference",
                "udrefdat": {
                    "type": "Property",
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "value": "Ud=UdmaxrefN",
                    "options": [
                        "Ud=UdmaxrefN",
                        "Ud=UdrefN",
                        "Ud=UdrefN(oths)"
                    ]
                },
                "guiunit": {
                    "type": "Property",
                    "ui_type": "Dropdown",
                    "isEnabled": true,
                    "value": "pu UdN",
                    "options": [
                        "pu UdN"
                    ]
                },
                "value": {
                    "type": "Property",
                    "ui_type": "Textbox",
                    "isEnabled": true,
                    "value": [],
                    "value_type": "Array"
                }
            }
        }
    },
      pcc_and_ac: {
        type: 'Group',
        displayName: 'PCC and AC',
        angle_ipcc: {
          type: 'Parameter',
          displayName: 'angle_ipcc',
          description: 'PCC Current Angle (With Respec to Upcc)',
          angle_ipccdat: {
            type: 'Property',
            ui_type: 'Dropdown',
            isEnabled: true,
            value: 'Default range',
            options: ['Default range', 'User defined operation', 'PQ pairs'],
            rules: [
              {
                condition: {
                  if: [
                    {
                      '==': [
                        {
                          var: 'value',
                        },
                        'User defined operation',
                      ],
                    },
                    true,
                    false,
                  ],
                },
                target: [
                  'pcc_and_ac.angle_ipcc.value.isEnabled',
                  'pcc_and_ac.angle_ipcc.guiunit.isEnabled',
                ],
              },
            ],
          },
          guiunit: {
            type: 'Property',
            ui_type: 'Dropdown',
            isEnabled: false,
            value: 'deg',
            options: ['deg'],
          },
          value: {
            type: 'Property',
            ui_type: 'Textbox',
            isEnabled: false,
            value: [],
            value_type: 'Array',
          },
        },
      },
      filters: {},
      transformer: {},
      converter: {},
      control: {},
      constraints: {},
      calculation: {},
    },
    output:{
      general: {
        type: 'Group',
        displayName: 'General',
        calculation_settings: {
          type: 'Group',
          displayName: 'Calculation Settings',
          calc_typedat: {
            type: 'Parameter',
            displayName: 'Calculation Type',
            description: 'Calculation Type',
            calc_typedat: {
              type: 'Property',
              ui_type: 'Dropdown',
              value: 'PQ capability',
              options: ['PQ pairs', 'PQ capability'],
            },
          },
        },
        basic_data: {
          type: 'Group',
          displayName: 'Basic data',
          stationname: {
            type: 'Parameter',
            displayName: 'Station Name',
            description: 'Station Name',
            value: {
              type: 'Property',
              ui_type: 'Textbox',
              isEnabled: true,
              value: 'SwedenA',
              value_type: 'string',
            },
          },
          freq: {
            type: 'Parameter',
            displayName: 'freq',
            description: 'Actual System Frequency',
            guiunit: {
              type: 'Property',
              ui_type: 'Dropdown',
              isEnabled: true,
              value: 'Hz',
              options: ['Hz'],
            },
            value: {
              type: 'Property',
              ui_type: 'Textbox',
              isEnabled: true,
              value: [],
              value_type: 'Array',
            },
          },
          udref: {
            type: 'Parameter',
            displayName: 'udref',
            description: 'DC Voltage Reference',
            udrefdat: {
              type: 'Property',
              ui_type: 'Dropdown',
              isEnabled: true,
              value: 'Ud=UdmaxrefN',
              options: ['Ud=UdmaxrefN', 'Ud=UdrefN', 'Ud=UdrefN(oths)'],
            },
            guiunit: {
              type: 'Property',
              ui_type: 'Dropdown',
              isEnabled: true,
              value: 'pu UdN',
              options: ['pu UdN'],
            },
            value: {
              type: 'Property',
              ui_type: 'Textbox',
              isEnabled: true,
              value: [],
              value_type: 'Array',
            },
          },
        },
      },
      pcc_and_ac: {},
      filters: {},
      transformer: {},
      converter: {},
      control: {},
      constraints: {},
      calculation: {},
    }
    
  };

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

  return {
   _modelData, anchorEl, open, panelToggle, calutating, displayPanel, setDisplayPanel, setPanelToggle, handleExpandPanel, handleClickInfoEnter, handleClickInfoLeave, handleCalculate, handleCancelCalculate
  };
};

export default useComputingTaskControlPanel;
