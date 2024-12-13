import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { useMutation } from "@apollo/client";
import { ICONS } from "@assets/icons/icons";
import { ID } from "@core/constants";
import { CREATE_FILE_TASK_DATAMODEL } from "@core/services/dataService/studyManagement/tasks/mutations";
import { HvBaseDropdown, HvButton, HvCheckBox, HvContainer, HvDialogActions, HvListContainer, HvPanel, HvTypography } from "@hitachivantara/uikit-react-core";
import { updateTaskDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import PropTypes from "prop-types";
import addSourcesDropdownStyles from "../styles/AddSourcesDropdownStyles";

const SourceListDropdownView = ({ buttonHeader }) => {
  //declared all predefined initial here
  const classes = addSourcesDropdownStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  //declared all state here
  const [dropdownExpend, setDropdownExpend] = useState(false);
  const [selectedSources, setSelectedSources] = useState([]);

  //declared all selector here
  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const taskId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.taskId);
  const fileSourceNodes = useSelector((state) => state.workspaceStore.canvas.selectedNode.possibleSources);

  const [CreateFileTaskDataModal] = useMutation(CREATE_FILE_TASK_DATAMODEL, {
    fetchPolicy: "no-cache",
  });

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);

  const onSubmit = (event) => {
    event.preventDefault();
    CreateFileTaskDataModal({
      variables: { 
        "sourceNodeIds": `{${selectedSources.toString()}}`, 
        "workspaceid": workSpaceId, 
        "taskId": taskId, 
        "taskInstanceId": taskInstanceId
      }
    },
      {
        fetchPolicy: 'network-only'
      }).then((res) => {
        dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res?.data?.fn_create_file_task_datamodel[0]))));
        toggleDropdown();
        console.log("response: ", res)
      });
  };

  const renderLabel = (nodeDetails) => {
    return (
      <div>
        <HvTypography variant="xxsStation" className={classes.nodeStationTag}>
          <span className={classes.stationTextStyles}>{nodeDetails?.node?.station}</span>
        </HvTypography>
        <span className={classes.checkboxLabelStyle}>{nodeDetails?.node?.label}</span>
      </div>
    );
  };

  const selectedCheck = (e) => {
    const selectedValue = parseInt(e.target.value);
    if(selectedSources.includes(selectedValue)){
      const index = selectedSources.indexOf(selectedValue);
      if (index > -1) { // only splice array when item is found
        const addedSources = [...selectedSources];
        addedSources.splice(index, 1); // 2nd parameter means remove one item only
        setSelectedSources(addedSources);
      }
    }else{
      setSelectedSources(prevState => [...prevState, selectedValue]);
    }
  };

  const renderCheckboxes = () => {
    return (
      <HvContainer className={classes.checkBoxListContainer}>
        {
          fileSourceNodes?.map(node => (
            <HvCheckBox
              label={renderLabel(node)}
              className={classes.checkBoxStyle}
              key={node?.task_instance_id}
              value={node?.task_instance_id}
              onChange={(e) => selectedCheck(e)} />
          ))
        }
      </HvContainer>
    );
  };

  const renderDialogAction = () => {
    return (
      <HvDialogActions className={classes.actionStyle} id="add-sources-dialog-action">
        <HvButton id="add-source-cancel-btn" variant="secondaryGhost" onClick={toggleDropdown}>
          {t("Cancel")}
        </HvButton>
        <HvButton id="add-source-submit-btn" type="submit" disabled={selectedSources?.length === 0} >
          {t("DateApplyLabel")}
        </HvButton>
      </HvDialogActions>
    );
  };

  const toggleDropdown = () => setDropdownExpend((prevState) => !prevState);


  return (
    <HvBaseDropdown
      component={buttonHeader}
      expanded={dropdownExpend}
      onToggle={toggleDropdown}
      placement={"right"}
      classes={{
        inputExtensionOpenShadow: classes.inputExtensionOpenShadow
      }}
      variableWidth
    >
      <HvPanel className={classes.dropdownContainer} id="add-edit-source-drp-panel">
        <HvTypography id="add-fileSources-title" className={classes.dialogTitle}>
          <img
            className={classes.dialogTitleImage}
            src={ICONS.NOPARAMETERS}
            alt="tasknode"
          />
          {t("SelectSources")}
        </HvTypography>
        <form onSubmit={onSubmit} autoComplete="off" >
          <HvListContainer className={classes.contentScrollStyle}>
            {renderCheckboxes()}
          </HvListContainer>
          <div className={classes.actionStyleContainer}>
            {renderDialogAction()}
          </div>
        </form>
      </HvPanel>
    </HvBaseDropdown>
  );
};

SourceListDropdownView.propTypes = {
  buttonHeader : PropTypes.element
};

export default SourceListDropdownView;
