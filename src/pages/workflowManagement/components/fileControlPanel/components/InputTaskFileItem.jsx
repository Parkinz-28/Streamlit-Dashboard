import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvCheckBox, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useConfirmationService from "@core/utilities/useConfirmationService";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import { setControlPanelDirty } from "../../store/workspaceSlice";
import ValidationErrorIcon from "./ValidationErrorIcon";
import PropTypes from "prop-types";

const InputTaskFileItem = ({file, onSelection, isChecked, targetLabel, targetNodeId, isSourceDeleted}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const [searchParams, setSearchParams] = useSearchParams();
  const { isCanvasLocked }= useCanvasLocked();
  const { displayErrorSnackBar } = useSnackBarService();
  const { displayDefaultConfirmation } = useConfirmationService();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navIcon = "@";

  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isInputDisabled = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  const navigateToSource = () => {
    if (isSourceDeleted) {
      displayErrorSnackBar(t("ControlPanel.SourceNotFound"));
    } else {
      setSearchParams({
        expand: targetLabel?.toLowerCase(),
        id: targetNodeId
      });
      dispatch(setControlPanelDirty(false));
    }
  };


  /**
   * Method to handle the navigation to binded source node.
   */
  const handleNodeNavigation = () => {
    if (isDirty) {
      displayDefaultConfirmation({ message: t("Global.DirtyWarningMsg"), onSubmitCallBackFn: () => { navigateToSource(); } });
    } else {
      navigateToSource();
    };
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
                <b>{`${file.name}`}</b> | {`${file.size}`}
            </HvTypography>
        </HvTypography>
    );
  };

  return (
    <HvListItem className={classes.listItem}>
      <HvCheckBox
        value={file.path}
        label={renderCheckboxLabel()}
        className={classes.inputItemCheckbox}
        onChange={(event) => onSelection(event)}
        checked={isChecked}
        disabled={isInputDisabled}
        classes={{
          label: classes.labelPadding
        }}
      />
      <ValidationErrorIcon isSourceDeleted={isSourceDeleted} />
    </HvListItem>
  );
};

InputTaskFileItem.propTypes = {
  file: PropTypes.object,
  onSelection: PropTypes.func,
  isChecked: PropTypes.bool,
  targetLabel: PropTypes.string,
  targetNodeId: PropTypes.number,
  isSourceDeleted: PropTypes.bool
};

export default InputTaskFileItem;
