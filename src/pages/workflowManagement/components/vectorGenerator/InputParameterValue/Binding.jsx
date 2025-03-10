import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  theme,
} from "@hitachivantara/uikit-react-core";

import { FLOAT, COMPLEX } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import useBinding from "./useBinding";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { css } from "@emotion/css";
import BoundIcon from "@components/boundIcon/BoundIcon";

const styles = {
  bindedBackgroundStyle: css({
    textDecoration: "none",
    backgroundColor: theme.colors.neutral_20,
  }),
  bindingIconStyles:css({
    minWidth: 30,
    height: "32px",
    marginRight: "-2px",
    marginLeft: "-4px",
  }),
  publishedStyle:css({
    minWidth: 30,
    height: 32,
    marginLeft: "-6px",
    marginRight: "3px",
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
    displayErrorToast,
    displayEdit,
    label,
    sourceNodeId,
    setSourceNodeId
  } = useBinding(props);
  const isEditable = !props.executionStatusFlag && !props.isCanvasLocked;
  return (
    <>
      {hasBinding ? (
        <HvButton
          icon
          data-automation-tag={"binded-ampersand"}
          variant="primaryGhost"
          className={`${classes.bindingIconStyles} ${classes.bindedBackgroundStyle}`}
          onClick={(e) => {
            handleBindNavigation(e, parameterValue, index);
          }}
          onContextMenu={(event) => {
            if (!props.executionStatusFlag && !props.isCanvasLocked) {
              handleBindingRightClick(
                event,
                parameterName,
                index,
                parameterValue
              );
            }
          }}
        >
          <BoundIcon value={parameterValue} inputMetadata={inputMetaData} />
        </HvButton>
      ) : (
       <HvButton
          id="ampersand-btn"
          variant="secondaryGhost"
          startIcon={!isEditable ?"":<img alt="ampersand-btn" src={ICONS.BIND} />}
          onClick={(evt) => {
            if (paramterType == FLOAT || paramterType == COMPLEX) {
              onDataBindingIconClick(evt, parameterName, index);
            } else {
              displayErrorToast(t("SnackBar.NotSupportedDataBinding"))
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
          setOpenDataBindingDialog={setDataBindingPopup}
          openDataBindingDialog={dataBindingPopup}
          title={selectedParameterName}
          unitValue={unitValue}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          boundDataCallBack={boundDataCallBack}
          aliasesData={inputMetaData}
          taskLabel={label}
          isVector={true}
          valueType={paramterType}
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
  isCanvasLocked: PropTypes.bool,
};

export default React.memo(Binding);
