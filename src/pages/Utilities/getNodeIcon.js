  import { ICONS } from "@assets/icons/icons";
  import { taskNodeTypes } from "@core/enums";

  /**
   * This is the method to get the node icon name for the control panel, Databinding & Autobinding
   * @returns string
  **/

  export const getNodeIcon = (nodeIcon, taskType) => {
    const iconMap = {
      "MERGERCUSTOM": ICONS.MERGERCUSTOM,
      "COLLECTORCUSTOM": ICONS.COLLECTORCUSTOM,
      "MMNTICON": ICONS.MMNTICON,
      "MATHATICON": ICONS.MATHATICON,
      "TSEICON": ICONS.TSEICON,
    };

    if (nodeIcon === "AGGREGATORTASK" || taskType === taskNodeTypes.aggregator) {
      return ICONS.AGGREGATORTASK;
    }

    if (nodeIcon === "INTEGRATERNODES" || taskType === taskNodeTypes.integrator) {
        return ICONS.INTEGRATERNODES;
    }
    
    return iconMap[nodeIcon] || ICONS.TASKNODE;
  };
