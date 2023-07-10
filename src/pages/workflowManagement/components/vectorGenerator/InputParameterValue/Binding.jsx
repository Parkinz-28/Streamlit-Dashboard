import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { AMPERSAND, PATH, FLOAT } from "core/constants";
import { ICONS } from "assets/icons/icons";
import DataBindingView from "components/dataModel/dataBinding/DataBindingView";
import useBinding from "./useBinding";
import EditDataBindingPopup from "components/dataModel/dataBinding/EditDataBindingPopup";
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";
import SnackBarView from "components/snackBar/SnackBarView";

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
    height: "34px",
  },
  bindingIconButtonStyles: {
    paddingLeft: 15,
    minWidth: 30,
  },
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
    showError,
    setShowError,
    handleSnackClose,
  } = useBinding(props);

  return (
    <>
      {hasBinding ? (
        <HvTooltip
          className={classes.bindingStyle}
          title={
            <HvTypography>{boundedVectorValue(parameterValue)}</HvTypography>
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
              handleBindingRightClick(
                event,
                parameterName,
                index,
                parameterValue
              );
            }}
          >
            {AMPERSAND}
          </HvTypography>
        </HvTooltip>
      ) : (
        <HvButton
          id="ampersand-btn"
          category="ghost"
          startIcon={<img src={ICONS.BIND} />}
          onClick={(evt) => {
            if (paramterType == FLOAT) {
              onDataBindingIconClick(evt, parameterName, index);
            } else {
              setShowError(true);
            }
          }}
          className={classes.bindingIconButtonStyles}
        ></HvButton>
      )}
      {dataBindingPopup && (
        <DataBindingView
          isVectorBinding={true}
          setOpenDataBindingDialog={setDataBindingPopup}
          openDataBindingDialog={dataBindingPopup}
          title={selectedParameterName}
          nodes={props.nodes}
          workspaceId={props.workspaceId}
          unitValue={unitValue}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          dataBindingNodes={props.nodes}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          boundDataCallBack={boundDataCallBack}
          inputMetaData={inputMetaData}
          index={selectedIndex}
          parameterName={parameterName}
        />
      )}
      <EditDataBindingPopup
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
      />
      {openConfirmationDialog && (
        <ConfirmationDialogView
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setOpenConfirmationDialog}
          onConfirmation={() => {
            closingBindingPopup(parameterValue);
          }}
          messageId={t("WorkspaceDirtyWarningMsg")}
        />
      )}
      {showError && (
        <SnackBarView
          openSnack={showError}
          handleSnackClose={handleSnackClose}
          snackMessage={t("NotSupportedDataBinding")}
          variant={"error"}
        />
      )}
    </>
  );
};

export default Binding;
