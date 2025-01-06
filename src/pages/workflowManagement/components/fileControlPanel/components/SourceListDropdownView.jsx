import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLazyQuery, useMutation } from "@apollo/client";
import { ICONS } from "@assets/icons/icons";
import { ID, NO_TAG } from "@core/constants";
import { CREATE_FILE_TASK_DATAMODEL } from "@core/services/dataService/studyManagement/tasks/mutations";
import { GET_SOURCE_NODE_IDS } from "@core/services/dataService/workSpace/queries";
import { HvBaseDropdown, HvButton, HvCheckBox, HvContainer, HvDialogActions, HvListContainer, HvLoading, HvPanel, HvTypography } from "@hitachivantara/uikit-react-core";
import { updateTaskDetails, setControlPanelDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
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
  const [applyBtnLoader, setApplyBtnLoader] = useState(false);

  //declared all selector here
  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const taskId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.taskId);
  const sourceNodeIds = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.sourceNodeIds);
  const fileSourceNodes = useSelector((state) => state.workspaceStore.canvas.selectedNode.possibleSources);

  const [selectedSources, setSelectedSources] = useState(sourceNodeIds || []);

  const [CreateFileTaskDataModal] = useMutation(CREATE_FILE_TASK_DATAMODEL, {
    fetchPolicy: "no-cache",
  });
  const [GetSourceNodeIds]  = useLazyQuery(GET_SOURCE_NODE_IDS, {
    fetchPolicy: "no-cache",
  });

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);

  const toggleDropdown = () => setDropdownExpend((prevState) => !prevState);

  /**
   * Submit the form to call api to merge the selected files to create file task data-modal.
   * @param {*} event 
   */
  const onSubmit = (event) => {
    event.preventDefault();
    setApplyBtnLoader(true);
    const variables = { 
      "sourceNodeIds": `{${selectedSources.toString()}}`, 
      "workspaceid": workSpaceId, 
      "taskId": taskId, 
      "taskInstanceId": taskInstanceId
    };
    CreateFileTaskDataModal({
      variables: variables
    },
      {
        fetchPolicy: 'network-only'
      }).then((res) => {
        const createDataModelRes = res?.data?.fn_create_file_task_datamodel[0];
        GetSourceNodeIds({variables: {"workspace_id": workSpaceId, "task_instance_id": taskInstanceId}}).then(res => {
          const updatedDataModal = {...createDataModelRes, task_instance: {node: {sourcenodeids: res?.data?.view_node_data[0]?.sourcenodeids}}};
          dispatch(updateTaskDetails(JSON.parse(JSON.stringify(updatedDataModal))));
        });
        setApplyBtnLoader(false);
        toggleDropdown();
      });
  };

  /**
   * This method is used to select or unselect the possible sources to evaluate the file data-modal.
   */
  const onSourceSelect = (e) => {
    const selectedValue = parseInt(e.target.value);
    if (selectedSources.includes(selectedValue)) {
      const index = selectedSources.indexOf(selectedValue);
      if (index > -1) { // only splice array when item is found
        const addedSources = [...selectedSources];
        addedSources.splice(index, 1); // 2nd parameter means remove one item only
        setSelectedSources(addedSources);
      }
    } else {
      setSelectedSources(prevState => [...prevState, selectedValue]);
    };
    dispatch(setControlPanelDirty(true));
  };

  /**
   * To render the label of each checkboxe with node name and tagged station in dialog box.
   */
  const renderLabel = (nodeDetails) => {
    const taggedStation = nodeDetails?.node?.station;
    return (
      <div>
        { taggedStation && taggedStation !== NO_TAG &&
          <HvTypography variant="xxsStation" className={classes.nodeStationTag}>
            <span className={classes.stationTextStyles}>{taggedStation}</span>
          </HvTypography>
        }
        <span className={classes.checkboxLabelStyle}>{nodeDetails?.node?.label}</span>
      </div>
    );
  };

  /**
   * To render the list of checkboxes in dialog box.
   */
  const renderCheckboxes = (
    <HvContainer className={classes.checkBoxListContainer}>
      {
        fileSourceNodes?.map(node => (
          <HvCheckBox
            label={renderLabel(node)}
            className={classes.checkBoxStyle}
            key={node?.task_instance_id}
            value={node?.task_instance_id}
            onChange={(e) => onSourceSelect(e)}
            checked={selectedSources?.includes(node?.task_instance_id)}
            disabled={applyBtnLoader}
          />
        ))
      }
    </HvContainer>
  );

  /**
   * To render the dialog box bottom action bar that having apply and cancel button.
   */
  const renderDialogAction = (
    <HvDialogActions className={classes.actionStyle} id="add-sources-dialog-action">
      <HvButton id="add-source-cancel-btn" variant="secondaryGhost" onClick={toggleDropdown}>
        {t("Cancel")}
      </HvButton>
      <HvButton id="add-source-submit-btn" type="submit" disabled={selectedSources?.length === 0}
        startIcon={
          applyBtnLoader && (
            <HvLoading
              small
              color="white"
              className={classes.loaderDisplay}
            ></HvLoading>
          )
        }
      >
        {t("DateApplyLabel")}
      </HvButton>
    </HvDialogActions>
  );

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
            {renderCheckboxes}
          </HvListContainer>
          <div className={classes.actionStyleContainer}>
            {renderDialogAction}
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
