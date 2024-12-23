import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { HvAccordion, HvCheckBox, HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { setInJsonBValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import PropTypes from "prop-types";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import InputTaskFileItem from "./InputTaskFileItem";

/**
 * Layout to render the row for each selected source task node
 * @returns 
 */
const InputTaskFileGroup = ({source}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { displayErrorSnackBar } = useSnackBarService();
  const sourceFiles = source.all_files;

  const initInputValues = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues);
  const [selectedSourceFiles, setSelectedSourceFiles] = useState([]);

  const isSourceFilesNotAvailable = sourceFiles?.length === undefined || sourceFiles?.length === 0;

  useEffect(() => {
    const inFiles = initInputValues?.in_files;
    if(inFiles?.length === 0){
      displayErrorSnackBar(t("AtLeastOneFileSelected"));
    };
    const groupedFiles = sourceFiles?.filter(file => inFiles?.includes(file.path))?.map(file => file.path) || [];
    setSelectedSourceFiles([...groupedFiles]);
  }, [initInputValues]);

  /**
   * This method is used to select or unselect the individual file grouped into one accordian.
   * @param {*} event 
   */
  const onFileSelection = (event) => {
    const selectedValue = event.target.value;
    const files = [...initInputValues?.in_files];
    const index = files?.findIndex(file => file === selectedValue);
    if(index > -1) {
      files.splice(index, 1); 
    } else {
      files.push(selectedValue);
    };
    dispatch(setInJsonBValues({...initInputValues, in_files: [...files]}));
  };

  /**
   * This method is used to select or deselect all files grouped into one accordian.
   */
  const toggleSelectAll = () => {
    const files = sourceFiles?.map(file => file.path);
    let updatedFiles = [...initInputValues?.in_files];
    if (selectedSourceFiles?.length === 0) {
      updatedFiles.push.apply(updatedFiles, files);
    } else {
      updatedFiles = initInputValues?.in_files?.filter(file => !files.includes(file));
    };
    dispatch(setInJsonBValues({...initInputValues, in_files: [...updatedFiles]}));
  };

  console.log("sourceFiles: ", sourceFiles?.length)

  /**
   * To render the no file row inside the accordian(group)
   */
  const renderNoFile = (
    <HvListItem className={classes.listItem}>
      <HvTypography variant="body">{t("NoFiles")}</HvTypography>
    </HvListItem>
  );

  return (
    <HvAccordion
      className={classes.accordionStyle}
      label={
        <HvCheckBox
          label={source.node_name}
          onClick={(e) => e.stopPropagation()}
          classes={{
            label: classes.inputRowLabel
          }}
          indeterminate={sourceFiles?.length > selectedSourceFiles.length && selectedSourceFiles.length > 0}
          checked={sourceFiles?.length === selectedSourceFiles.length || isSourceFilesNotAvailable}
          onChange={toggleSelectAll}
          disabled={isSourceFilesNotAvailable}
        />
      }
    >
      <HvListContainer>
        {
          isSourceFilesNotAvailable ? renderNoFile : sourceFiles?.map(file => (
            <InputTaskFileItem
              name={file.name}
              path={file.path}
              size={file.size}
              onSelection={onFileSelection}
              isChecked={selectedSourceFiles?.includes(file.path)}
              targetLabel={source.node_name}
              targetNodeId={source.node_id}
            />
          ))
        }
      </HvListContainer>
    </HvAccordion>
  );
};

InputTaskFileGroup.propTypes = {
  source: PropTypes.object
};

export default InputTaskFileGroup;
