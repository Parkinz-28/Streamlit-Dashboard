import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Down } from "@hitachivantara/uikit-react-icons";
import { HvCheckBox, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { setInFileValue } from "@pages/workflowManagement/components/store/workspaceSlice";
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
  const sourceFiles = source.all_files;

  const [selectedSourceFiles, setSelectedSourceFiles] = useState([]);

  const initInputValues = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const deletedSources = useSelector((state) => state.workspaceStore.canvas.selectedNode?.deletedSources);
  
  const isSourceDeleted = useMemo(() => {
    return deletedSources?.some((node) => node?.source_node_id === source.node_id);
  }, [source]); 

  // declared all dependent initial here
  const taskInstanceId = searchParams?.get(ID);
  const isSourceFilesNotAvailable = !sourceFiles?.length;
  const inFilesValue = initInputValues?.in_files?.value || [];
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isInputDisabled = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  useEffect(() => {   
    if(inFilesValue?.length === 0 && isDirty){
      displayErrorSnackBar(t("SnackBar.AtLeastOneFileSelected"));
    };
    const groupedFiles = sourceFiles?.filter(file => inFilesValue?.includes(file.path))?.map(file => file.path) || [];
    setSelectedSourceFiles([...groupedFiles]);
  }, [initInputValues]);

  /**
   * This method is used to select or unselect the individual file grouped into one accordian.
   * @param {*} event 
   */
  const onFileSelection = (event) => {
    const selectedValue = event.target.value;
    const files = [...inFilesValue];
    const index = files?.findIndex(file => file === selectedValue);
    if(index > -1) {
      files.splice(index, 1); 
    } else {
      files.push(selectedValue);
    };
    const inFiles = {...initInputValues?.in_files, value: [...files]};
    dispatch(setInFileValue({...initInputValues, in_files: inFiles}));
  };

  /**
   * This method is used to select or deselect all files grouped into one accordian.
   */
  const toggleSelectAll = () => {
    const files = sourceFiles?.map(file => file.path);
    let updatedFiles = [...inFilesValue];
    if (selectedSourceFiles?.length === 0) {
      updatedFiles = [...updatedFiles, ...files];
    } else {
      updatedFiles = inFilesValue?.filter(file => !files.includes(file));
    };
    const inFiles = {...initInputValues?.in_files, value: [...updatedFiles]};
    dispatch(setInFileValue({...initInputValues, in_files: inFiles}));
  };

  /**
   * To render the no file row inside the accordian(group)
   */
  const renderNoFile = (
    <HvListItem className={classes.listItem}>
      <HvTypography variant="body">{t("ControlPanel.NoFiles")}</HvTypography>
    </HvListItem>
  );

  const renderAccordionLabel = (
    <>
      <HvCheckBox
        label={source.node_name}
        onClick={(e) => e.stopPropagation()}
        className={classes.inputRowLabel}
        indeterminate={sourceFiles?.length > selectedSourceFiles.length && selectedSourceFiles.length > 0}
        checked={sourceFiles?.length === selectedSourceFiles.length || isSourceFilesNotAvailable}
        onChange={toggleSelectAll}
        disabled={isSourceFilesNotAvailable || isInputDisabled}
      />
      <ValidationErrorIcon isSourceDeleted={isSourceDeleted} />
    </>
  );

  return (
    <Accordion
      className={classes.accordionHeader}
      classes={{ root: classes.accordionRoot }}
      defaultExpanded
      data-error={isSourceDeleted} //this is for validation style
      key={source.node_id}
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
          isSourceFilesNotAvailable ? renderNoFile : sourceFiles?.map(file => (
            <InputTaskFileItem
              file={file}
              onSelection={onFileSelection}
              isChecked={selectedSourceFiles?.includes(file.path)}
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
