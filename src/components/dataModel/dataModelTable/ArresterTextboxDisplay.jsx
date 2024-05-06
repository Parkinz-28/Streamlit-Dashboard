import { AC_DC_ARRESTOR_GROUP_IDS, Arrester_Table_First_Step, GENERAL_INPUTS } from '@core/constants'
import React, { useState } from 'react';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { HvButton, HvOverflowTooltip, HvTypography } from '@hitachivantara/uikit-react-core';
import { ICONS } from '@assets/icons/icons';
import { defaultAppStyles } from '@core/themes/defaultAppStyles';
import { setData, setToggleTableArresterWindow, setInitArresterInputData } from '@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/store/arresterTableSlice';
import ArresterTable from '@pages/workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/TableSelector/ArresterTable';
import { useSearchParams } from 'react-router-dom';
import PropTypes from "prop-types";

const ArresterTextboxDisplay = (props) => {
  const {groupKey, parameterKey, readOnly} = props;
  const {t} = useTranslation();
  const appStyles = defaultAppStyles();
  const styling = useStyles();
  const dispatch = useDispatch();
  const [openArrester,setOpenArrester] = useState();
  
  const studyResourceGroupId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data ?.study_resource_group_id);
  const [searchParams, setSearchParams] = useSearchParams();
  const inputParamDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.Input_jsonb);
  const inputMetaDataDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.InputMetadata);
  const initParameterData = useSelector((store) => store.workspaceStore.canvas.selectedNode.Input.initInputValues);

  const handleArresterBtnClick = (page) => {
    if (page === t("Arrester_Table_First_Step")) {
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
        !AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId)
            ? styling.configTypeDropdownMCPCreep
            : styling.textboxDropdownArrester
      }
    >
      {AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) &&
        <HvButton
          id={parameterKey + "-blueHighlightButton1"}
          category="ghost" 
          focusVisibleClassName={appStyles.bindingButtonShadowStyles}
          className={`${ !readOnly
            ? styling.tableIconStyle : styling.readOnlyMode 
        }
          }`}
          onClick={() => {
            handleArresterBtnClick(
                Arrester_Table_First_Step
              )
          }}
          startIcon={
            groupKey === GENERAL_INPUTS &&
            AC_DC_ARRESTOR_GROUP_IDS.includes(studyResourceGroupId) && (
              <img alt="" src={ICONS.BLUEARRESTERTABLE}></img>
            )
          }
        ></HvButton>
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
        taskLabel={props?.taskLabel}
        setSearchParams={setSearchParams}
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
