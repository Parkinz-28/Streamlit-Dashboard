import React, { useEffect, useMemo, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Down } from "@hitachivantara/uikit-react-icons";
import { HvCheckBox, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID, EMPTY_VAL } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { updateControlPanelValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import InputTaskFileItem from "./InputTaskFileItem";
import ValidationErrorIcon from "./ValidationErrorIcon";
import PropTypes from "prop-types";

/**
 * Layout to render the row for each selected source task node
 * @returns 
 */
const InputTaskFileGroup = ({ source }) => {
  // declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { isCanvasLocked }= useCanvasLocked();
  const { displayErrorSnackBar } = useSnackBarService();
  const sourceFiles = (source.all_files && source.all_files !== EMPTY_VAL) && Array.isArray(source.all_files) ? source.all_files : [];

  const [accordianExpended, setAccordianExpended] = useState(true);

  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);

  // TO-DO this component does not need to listen to the whole infiles value from redux, 
  // it's better if we use create selector and filter out only the files of the group (or some other approach like parent sending prop?)
  // and instead of this component direclty updating the value in redux on selection, we should let the parent update the value maybe 
  // and this comopnent just receives as props "addFilesToSelection" "removeFilesFromSelection" callback functions
  const inFilesValue = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues?.in_files?.value || []);
  // we transform the value of infiles parameter to a map with keys being the file path, and values being the file object itself
  // this makes it easier / efficient for us to make changes to the value on selection / de-selection
  const inFilesMap = useMemo(() => Object.fromEntries(inFilesValue.map(fileObj => [fileObj.path, fileObj])), [inFilesValue]);
  const selectedSourceFiles = useMemo(() => sourceFiles?.filter(file => file.path in inFilesMap), [sourceFiles, inFilesMap]);

  // declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);
  const isSourceFilesNotAvailable = !sourceFiles?.length;
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);
  const deletedSourceIds = useSelector(state => state.workspaceStore.nodeDeletedSourcesMap[taskInstanceId]);
  const isSourceDeleted = useMemo(() => deletedSourceIds?.includes(source.node_id), [deletedSourceIds, source]);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isInputDisabled = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  useEffect(() => {
    if (!Object.keys(inFilesMap).length && isDirty){
      displayErrorSnackBar(t("SnackBar.AtLeastOneFileSelected"));
    };
  }, [inFilesMap, nodeStatus]);

  /**
   * This method is used to select or unselect the individual file grouped into one accordian.
   * @param {*} event 
   */
  const onFileSelection = useCallback((file) => {
    // based on whether the given file is already in the inFilesMap or not,
    // we add or remove the file to the map, just to have a convenient object to dispatch to redux store
    if (file.path in inFilesMap) {
      delete inFilesMap[file.path];
    } else {
      inFilesMap[file.path] = file;
    }

    // dispatch the modified value, which will cause the actual state to update
    dispatch(
      updateControlPanelValues({
        groupKey: "input",
        parameterKey: "in_files",
        valueKey: "value",
        value: Object.values(inFilesMap)
      })
    );
  }, [inFilesMap]);

  /**
   * This method is used to select or deselect all files grouped into one accordian.
   */
  const toggleSelectAll = () => {
    // if nothing of group selected, then new value of select should be true
    // and all group files must be added to the inFiles value
    if (!selectedSourceFiles?.length) {
      sourceFiles.forEach(file => {
        inFilesMap[file.path] = file;
      });
    // if any item of group is currently selected, then new value of selct all should be false
    // and all group files must be removed from inFiles value
    } else {
      sourceFiles.forEach(file => {
        delete inFilesMap[file.path];
      });
    }

    // dispatch the modified value, which will cause the actual state to update
    dispatch(
      updateControlPanelValues({
        groupKey: "input",
        parameterKey: "in_files",
        valueKey: "value",
        value: Object.values(inFilesMap)
      })
    );
  };

  const accordianCheckboxHandler = (e) => {
    e.target.type !== "checkbox" && setAccordianExpended((prevState) => !prevState);
  };

  const renderAccordionLabel = (
    <>
      <HvCheckBox
        label={source.node_name}
        onClick={(e) => accordianCheckboxHandler(e)}
        className={isSourceDeleted ? classes.inputRowLabelDeleted : classes.inputRowLabel}
        indeterminate={sourceFiles?.length > selectedSourceFiles.length && selectedSourceFiles.length > 0}
        checked={sourceFiles?.length === selectedSourceFiles.length || isSourceFilesNotAvailable}
        onChange={toggleSelectAll}
        disabled={isSourceFilesNotAvailable || isInputDisabled}
      />
      <ValidationErrorIcon isSourceDeleted={isSourceDeleted} />
    </>
  );

  const renderNoFiles = (
    <HvListItem className={classes.listItem}>
      <HvTypography variant="body">{t("ControlPanel.NoFiles")}</HvTypography>
    </HvListItem>
  );

  return (
    <Accordion
      className={classes.accordionHeader}
      classes={{ root: classes.accordionRoot }}
      defaultExpanded
      expanded={accordianExpended}
      data-error={isSourceDeleted} //this is for validation style
      key={source.node_id}
      onChange={(e) => accordianCheckboxHandler(e)}
    >
      <AccordionSummary
        expandIcon={<Down />}
        className={classes.accordionContainer}
        classes={{
          root: classes.accordionPadding
        }}
        data-error={isSourceDeleted} //this is for validation style
      >
        {renderAccordionLabel}
      </AccordionSummary>
      <AccordionDetails className={classes.dataAccordionTable}>
        {
          isSourceFilesNotAvailable
            ? renderNoFiles
            : sourceFiles?.map(file => (
              <InputTaskFileItem
                file={file}
                onSelection={onFileSelection}
                isChecked={file.path in inFilesMap}
                targetLabel={source.node_name}
                targetNodeId={source.node_id}
                isSourceDeleted={isSourceDeleted}
                key={file.path}
              />
            ))
        }
      </AccordionDetails>
    </Accordion>
  );
};

InputTaskFileGroup.propTypes = {
  source: PropTypes.object
};

export default InputTaskFileGroup;
