import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvTooltip,
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";

import { FLOAT } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import useBinding from "./useBinding";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import {replaceNulltoItalic} from "@core/utilities/dataModelUtilities";
import { css } from "@emotion/css";

const styles = {
  bindingStyle: css({
    textDecoration: "none",
    backgroundColor: theme.colors.neutral_20,
  }),
  bindingIconStyles:css({
    minWidth: 30,
    alignItems: "center",
    display: "flex",
    justifyContent: "center",
    backgroundColor: theme.colors.neutral_20,
    textDecoration: "none",
    height: "32px",
  }),
  publishedStyle:css({
    minWidth: 30,
    height: 32,
    "& .HvButton-startIcon": {
      marginLeft: 0,
      minWidth: 30,
    }
  }),
};

const Binding = (props) => {
  const { t } = useTranslation();
  const classes = styles;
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
    onEditBindingHandler,
    onDeleteBindingHandler,
    boundedVectorValue,
    displayErrorToast,
    availableNodesForBinding,
    displayEdit,
    isViewerRole,
    label,
    taskId,
    sourceNodeId,
    setSourceNodeId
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
            <img alt="binded-value" src={ICONS.AMPERSAND} />
          </HvTypography>
        </HvTooltip>
      ) : (
       <HvButton
          id="ampersand-btn"
          variant="secondaryGhost"
          startIcon={!isEditable ?"":<img alt="ampersand-btn" src={ICONS.BIND} />}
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
          sourceNodeId={sourceNodeId}
          setSourceNodeId={setSourceNodeId}
          isVectorBinding={true}
          setOpenDataBindingDialog={setDataBindingPopup}
          openDataBindingDialog={dataBindingPopup}
          title={selectedParameterName}
          unitValue={unitValue}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          dataBindingNodes={availableNodesForBinding}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          boundDataCallBack={boundDataCallBack}
          aliasesData={inputMetaData}
          taskLabel={label}
          targetTaskId={taskId}
          isVector={true}
          valueType={FLOAT}
        />
      )}
      <EditDataBindingPopup
        displayEdit={displayEdit}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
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
