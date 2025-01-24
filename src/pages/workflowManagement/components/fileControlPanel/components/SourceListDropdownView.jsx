import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMutation } from "@apollo/client";
import { ICONS } from "@assets/icons/icons";
import { ID, NO_TAG } from "@core/constants";
import { CREATE_FILE_TASK_DATAMODEL } from "@core/services/dataService/studyManagement/tasks/mutations";
import { HvBaseDropdown, HvButton, HvCheckBox, HvContainer, HvDialogActions, HvListContainer, HvLoading, HvPanel, HvTypography } from "@hitachivantara/uikit-react-core";
import { updateTaskDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import NoSourcesSection from "./NoSourcesSection";
import addSourcesDropdownStyles from "../styles/AddSourcesDropdownStyles";
import PropTypes from "prop-types";

const SourceListDropdownView = ({ buttonHeader, isEdit }) => {
  // declared all predefined initial here
  const classes = addSourcesDropdownStyles;
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  // declared all state here
  const [dropdownExpanded, setDropdownExpanded] = useState(false);

  // declared all selector here
  const workSpaceId = useSelector((state) => state.workSpaceSaveInfo?.workSpaceId);
  const taskId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.taskId);

  const initiallySelectedSources = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb?.sources);
  const [selectedSourcesMap, setSelectedSourcesMap]= useState(() => Object.fromEntries((initiallySelectedSources || []).map(source => [source.node_id, true])));
  const possibleSources = useSelector((state) => state.workspaceStore.canvas.selectedNode.possibleSources);

  const [CreateFileTaskDataModal, { loading }] = useMutation(CREATE_FILE_TASK_DATAMODEL, {
    fetchPolicy: "no-cache",
    onCompleted: (data) => {
      const createDataModelRes = data?.fn_create_file_task_datamodel[0];
      dispatch(updateTaskDetails(JSON.parse(JSON.stringify(createDataModelRes))));
      toggleDropdown();
    }
  });

  //declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);

  const toggleDropdown = () => setDropdownExpanded((prevState) => !prevState);
  const isApplyButtonDisable = Object.keys(selectedSourcesMap).length === 0 || possibleSources?.length === 0;

  /**
   * Submit the form to call api to merge the selected files to create file task data-modal.
   * @param {*} event 
   */
  const onSubmit = (event) => {
    event.preventDefault();
    CreateFileTaskDataModal({
      variables: { 
        sourceNodeIds: `{${Object.keys(selectedSourcesMap).toString()}}`, 
        workspaceid: workSpaceId, 
        taskId,
        taskInstanceId,
        isEdit
      },
      fetchPolicy: 'network-only'
    });
  };

  /**
   * This method is used to select or unselect the possible sources to evaluate the file data-modal.
   */
  const onSourceCheckboxChange = (sourceNodeId) => {
    setSelectedSourcesMap((prevState) => {
      const newSelectionMap = { ...prevState };
      if (prevState[sourceNodeId]) {
        delete newSelectionMap[sourceNodeId];
      } else {
        newSelectionMap[sourceNodeId] = true;
      }
      return newSelectionMap;
    });

    // TO-DO why do we need this?? It's just a simple popup, don't need to keep track of dirty etc
    // Because of this "SaveDraft" is getting enabled on any checkbox click which is wrong
    // dispatch(setControlPanelDirty(true));
  };

  /**
   * To render the label of each checkboxe with node name and tagged station in dialog box.
   */
  const renderCheckboxLabel = (nodeDetails) => {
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
      { possibleSources?.length !== 0 ?
        possibleSources?.map(node => (
          <HvCheckBox
            label={renderCheckboxLabel(node)}
            className={classes.checkBoxStyle}
            key={node?.task_instance_id}
            onChange={() => onSourceCheckboxChange(node.task_instance_id)}
            checked={!!selectedSourcesMap[node.task_instance_id]}
            disabled={loading}
          />
        )) : <NoSourcesSection height="230px" />
      }
    </HvContainer>
  );

  /**
   * To render the dialog box bottom action bar that having apply and cancel button.
   */
  const renderDialogFooter = (
    <HvDialogActions className={classes.actionStyle} id="add-sources-dialog-action">
      <HvButton id="add-source-cancel-btn" variant="secondaryGhost" onClick={toggleDropdown}>
        {t("Buttons.Cancel")}
      </HvButton>
      <HvButton 
        id="add-source-submit-btn" 
        type="submit" 
        disabled={isApplyButtonDisable}
        startIcon={
          loading && (
            <HvLoading
              small
              color="base_light"
              className={classes.loaderDisplay}
            />
          )
        }
      >
        {/* TO-DO: this "dateApplyLabel" doesn't seem right, we should change this name to just Apply or something */}
        {t("Filters.DateApplyLabel")}
      </HvButton>
    </HvDialogActions>
  );

  return (
    <HvBaseDropdown
      component={buttonHeader}
      expanded={dropdownExpanded}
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
          {t("ControlPanel.SelectSources")}
        </HvTypography>
        <form onSubmit={onSubmit} autoComplete="off" >
          <HvListContainer className={classes.contentScrollStyle}>
            {renderCheckboxes}
          </HvListContainer>
          <div className={classes.actionStyleContainer}>
            {renderDialogFooter}
          </div>
        </form>
      </HvPanel>
    </HvBaseDropdown>
  );
};

SourceListDropdownView.propTypes = {
  buttonHeader : PropTypes.element,
  isEdit: PropTypes.bool
};

export default SourceListDropdownView;
