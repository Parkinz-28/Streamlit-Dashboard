import { Arrester_Table_First_Step, GENERAL_INPUTS } from '@core/constants'
import React, { useState } from 'react';
import styles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { HvOverflowTooltip, HvTypography, theme } from '@hitachivantara/uikit-react-core';
import { defaultAppStyles } from '@core/themes/defaultAppStyles';
import { setData, setToggleTableArresterWindow, setInitArresterInputData } from '@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice';
import ArresterTable from '@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable';
import PropTypes from "prop-types";
import { AccessData, AccessType } from '@core/controlAccessIds';
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { Table } from '@hitachivantara/uikit-react-icons';

const ArresterTextboxDisplay = (props) => {
  const {groupKey, parameterKey, readOnly} = props;
  const appStyles = defaultAppStyles;
  const styling = styles;
  const dispatch = useDispatch();
  const [openArrester,setOpenArrester] = useState();
  const isArresterTask = useSelector((state) => !!state.workspaceStore.canvas.selectedNode.additional_configuration?.arresterConfiguration); 
  const inputParamDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb);
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
  const initParameterData = useSelector((store) => store.workspaceStore.canvas.selectedNode.Input.initInputValues);
  const handleArresterBtnClick = (page) => {
    if (page === Arrester_Table_First_Step) {
      dispatch(setInitArresterInputData(JSON.parse(JSON.stringify(initParameterData))));
      dispatch(setToggleTableArresterWindow(false));
    }
    dispatch(setData({ input: inputParamDetails, inputMetadata: inputMetaDataDetails?.aliases }));
    setOpenArrester(true);
  };

  const handleArresterTableDialogPopup = () => {
    setOpenArrester(false);
  };

  return (
    <div
      className={
        !isArresterTask
          ? styling.configTypeDropdownMCPCreep
          : styling.textboxDropdownArrester
      }
    >
      {isArresterTask &&
        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
          id={parameterKey + "-blueHighlightButton1"}
          variant="primaryGhost" 
          focusVisibleClassName={appStyles.bindingButtonShadowStyles}
          className={`${ !readOnly
            ? styling.tableIconStyle : styling.readOnlyMode 
        }
          }`}
          icon
          onClick={() => {
            handleArresterBtnClick(
                Arrester_Table_First_Step
              )
          }}
        >{
          groupKey === GENERAL_INPUTS &&
          isArresterTask && (
            <Table color={theme.colors.primary}/>
          )
        }</HvButtonWrapper>
    }
      <HvTypography
        id={parameterKey + "-dropdownArrester"}
        nowrap={"true"}
        className={styling.dropdownArresterStyle}
      >
      <HvOverflowTooltip
        data ={initParameterData[parameterKey]?.value}
      />
      </HvTypography>
      {openArrester && (
      <ArresterTable
        showArresterTable={openArrester}
        handleArresterTableDialogPopup={handleArresterTableDialogPopup}
      />
    )}
    </div>
  )
}

ArresterTextboxDisplay.propTypes = {
  readOnly : PropTypes.bool,
  groupKey : PropTypes.string,
  parameterKey : PropTypes.string
}

export default React.memo(ArresterTextboxDisplay);
