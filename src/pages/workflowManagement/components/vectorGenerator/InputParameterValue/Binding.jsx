import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";

import { AMPERSAND, FLOAT } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import useBinding from "./useBinding";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import {replaceNulltoItalic} from "@core/utilities/dataModelUtilities";

const useStyles = makeStyles((theme) => ({
  bindingStyle: {
    textDecoration: "none",
    backgroundColor: theme.hv.palette.semantic.sema7,
  },
  bindingIconStyles: {
    minWidth: 30,
    alignItems: "center",
    display: "flex",
    justifyContent: "center",
    backgroundColor: theme.hv.palette.semantic.sema7,
    textDecoration: "none",
    height: "32px",
  },
  bindingIconButtonStyles: {
    paddingLeft: 15,
    minWidth: 30,
  },
  publishedStyle:{
    minWidth: 30,
    height: 32,
    "& .HvButton-startIcon": {
      marginLeft: 0,
    },
  }
}));

const Binding = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const hasBinding = props.hasBinding;
  const parameterValue = props.parameterValue;
  const inputMetaData = props.inputMetaData;
  const parameterName = props.parameterName;
  const paramterType = props.paramterType;
  const index = props.index;
  const {
    dataBindingPopup,
    selectedParameterName,
    unitValue,
    sourceNodeName,
    bindingItemData,
    anchorEl,
    setAnchorEl,
    onDataBindingIconClick,
    setDataBindingPopup,
    setSourceNodeName,
    setUnitValue,
    setBindingItemData,
    boundDataCallBack,
    handleBindNavigation,
    handleBindingRightClick,
    selectedIndex,
    boundedPath,
    onEditBindingHandler,
    onDeleteBindingHandler,
    openConfirmationDialog,
    setOpenConfirmationDialog,
    closingBindingPopup,
    boundedVectorValue,
    displayErrorToast,
    availableNodesForBinding,
    selectedTaskNodeDetails,
    displayEdit,
    isViewerRole 
  } = useBinding(props);
  const isEditable = !props.executionStatusFlag && !props.isProjectArchived &&  !props.isPublished && !isViewerRole;
  return (
    <>
      {hasBinding ? (
        <HvTooltip
          className={`${classes.bindingStyle} `}
          title={
            <HvTypography dangerouslySetInnerHTML={{__html: (replaceNulltoItalic(boundedVectorValue(parameterValue)))}}/>
          }
        >
          <HvTypography
            id="binded-ampersand"
            variant="link"
            className={classes.bindingIconStyles}
            onClick={(e) => {
              handleBindNavigation(e, parameterValue, index);
            }}
            onContextMenu={(event) => {
              if (!isViewerRole && !props.executionStatusFlag && !props.isProjectArchived) {
                handleBindingRightClick(
                  event,
                  parameterName,
                  index,
                  parameterValue
                );
              }
            }}
          >
            {AMPERSAND}
          </HvTypography>
        </HvTooltip>
      ) : (
       <HvButton
          id="ampersand-btn"
          category="ghost"
          startIcon={!isEditable ?"":<img alt="" src={ICONS.BIND} />}
          onClick={(evt) => {
            if (paramterType == FLOAT) {
              onDataBindingIconClick(evt, parameterName, index);
            } else {
              displayErrorToast(t("NotSupportedDataBinding"))
            }
          }}
          className={isEditable ? classes.publishedStyle: classes.bindingIconStyles}
          disabled={!isEditable}
        ></HvButton>
      )}
      {dataBindingPopup && (
        <DataBindingView
          isVectorBinding={true}
          setOpenDataBindingDialog={setDataBindingPopup}
          openDataBindingDialog={dataBindingPopup}
          title={selectedParameterName}
          nodes={availableNodesForBinding}
          workspaceId={props.workspaceId}
          unitValue={unitValue}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          dataBindingNodes={availableNodesForBinding}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          boundDataCallBack={boundDataCallBack}
          aliasesData={inputMetaData}
          index={selectedIndex}
          parameterName={parameterName}
          taskLabel={props?.taskLabel}
          targetTaskId={selectedTaskNodeDetails?.data.taskId}
          isVector={true}
          valueType={FLOAT}
        />
      )}
      <EditDataBindingPopup
        displayEdit={displayEdit}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setDataBindingPopup}
        path={boundedPath}
        modelData={props.modelData}
        handleIsDirty={() => {}}
        inputMetaData={props.inputMetaData}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        taskLabel={props?.taskLabel}
        targetTaskId={selectedTaskNodeDetails?.data.taskId}
      />
      {openConfirmationDialog && (
        <ConfirmationDialogView
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setOpenConfirmationDialog}
          onConfirmation={() => {
            closingBindingPopup(parameterValue);
          }}
          messageId={t("WorkspaceDirtyWarningMsg")}
          isVector={true}
        />
      )}
    </>
  );
};
Binding.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
};

Binding.defaultProps = {
  executionStatusFlag: false,
  isProjectArchived: false,
};
export default React.memo(Binding);
