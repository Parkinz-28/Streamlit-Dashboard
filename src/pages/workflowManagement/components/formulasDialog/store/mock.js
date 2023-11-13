export const predefinedVariablesResponseMock = {
    "data": {
      "predefined_variables": [
         
        {
          "variable": "Freq",
          "Predefined_variable_record": [
            {
              "task_id": 5,
              "origin": "input",
              "param_key": "freq",
              "path": "inputs.freq"
            },
            {
              "task_id": 6,
              "origin": "input",
              "param_key": "freq",
              "path": "inputs.freq"
            }
          ],
          "source_node_id": null,
          "source_value": "",
          "source_unit": "Hz",
          "origin": "input",
          "param_key": "freq",
          "path": "inputs.freq"
        },
        
        {
          "variable": "LIPL_A",
          "Predefined_variable_record": [
            {
              "task_id": 7,
              "origin": "output",
              "param_key": "output_LIPL",
              "path": "sipl_lipl_margins.output_LIPL"
            }
          ],
          "source_node_id": 5,
          "source_value": "8",
          "source_unit": "Kv",
          "origin": "output",
          "param_key": "output_LIPL",
          "path": "sipl_lipl_margins.output_LIPL"
        },
        {
          "variable": "SIPL_A",
          "Predefined_variable_record": [
            {
              "task_id": 7,
              "origin": "output",
              "param_key": "output_SIPL",
              "path": "sipl_lipl_margins.output_SIPL"
            }
          ],
          "source_node_id": null,
          "source_value": null,
          "source_unit": null,
          "origin": "output",
          "param_key": "output_SIPL",
          "path": "sipl_lipl_margins.output_SIPL"
        }        
      ],
      "master_list_variables": [
        {
          "variable": [
            "CCOV_EM",
            "SIPL_DB",
            "SIPL_Yp",
            "CCOV_EL",
            "SIPL_DR",
            "SIPL_EM",
            "LIPL_EM",
            "COV_R",
            "CCOV_CB",
            "Pmax",
            "LIPL_AUX",
            "CCOV_T",
            "LIPL_E",
            "Uvmax",
            "Uv2",
            "UCBpeakripple",
            "SIPL_DL",
            "SIPL_E",
            "SIPL_V",
            "Iv",
            "Ucmax",
            "LIPL_CB",
            "Lr",
            "CCOV_V",
            "Uacmax",
            "UDBpeakripple",
            "Unmax",
            "Ucpeak",
            "LIPL_DB",
            "Freq",
            "LIPL_V",
            "SIPL_T",
            "LIPL_DR",
            "SIPL_CB",
            "Ncell",
            "SIPL_R",
            "LIPL_DL",
            "LIPL_Yp",
            "LIPL_DC",
            "LIPL_A",
            "SIPL_DC",
            "CCOV_E",
            "SIPL_AUX",
            "Uvpeak",
            "SIPL_A",
            "UDCpeakripple",
            "COV_A",
            "LIPL_Ys",
            "fi",
            "LIPL_T",
            "COV_V",
            "COV_Ys",
            "SIPL_EL",
            "SIPL_Ys",
            "Udmax",
            "COV_T",
            "CCOV_DB",
            "LIPL_R",
            "fi_man",
            "LIPL_EL"
          ],
          "__typename": "predefined_variable"
        }
      ]
    }
  }