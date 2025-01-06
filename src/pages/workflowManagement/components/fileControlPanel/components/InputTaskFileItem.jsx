import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvCheckBox, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import { setControlPanelDirty } from "../../store/workspaceSlice";
import PropTypes from "prop-types";

const InputTaskFileItem = ({name, path, size, onSelection, isChecked, targetLabel, targetNodeId}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const [searchParams, setSearchParams] = useSearchParams();
  const { isCanvasLocked }= useCanvasLocked();
  const dispatch = useDispatch();
  const navIcon = "@";

  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isInputDisabled = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  /**
   * Method to handle the navigation to binded source node.
   */
  const handleNodeNavigation = () => {
    setSearchParams({
        expand: targetLabel?.toLowerCase(),
        id: targetNodeId
    });
    dispatch(setControlPanelDirty(false));
  };

  /**
   * Method to render the label with the node of html for a checkbox in a row
   * @returns 
   */
  const renderCheckboxLabel = () => {
    return (
        <HvTypography className={classes.inputItemLabel}>
            <HvButton className={classes.inputItemNavIcon} variant="secondaryGhost" onClick={handleNodeNavigation}>{navIcon}</HvButton>
            <img
                className={classes.inputDocIcon}
                src={ICONS.DOC_BLACK}
                alt="doc-icon"
            />
            <HvTypography className={classes.inputFileText} variant="caption1">
                <b>{`${name}`}</b> | {`${size}`}
            </HvTypography>
        </HvTypography>
    );
  };

  return (
    <HvListItem className={classes.listItem}>
      <HvCheckBox
        value={path}
        label={renderCheckboxLabel()}
        className={classes.inputItemCheckbox}
        onChange={(event) => onSelection(event)}
        checked={isChecked}
        disabled={isInputDisabled}
      />
    </HvListItem>
  );
};

InputTaskFileItem.propTypes = {
  name: PropTypes.string,
  path: PropTypes.string,
  size: PropTypes.string,
  onSelection: PropTypes.func,
  isChecked: PropTypes.bool,
  targetLabel: PropTypes.string,
  targetNodeId: PropTypes.number
};

export default InputTaskFileItem;
