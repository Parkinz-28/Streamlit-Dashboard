import React from "react";
import {
  HvButton,
  HvEmptyState,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Close, Fail } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { makeStyles, useTheme } from "@mui/styles";
import useFormulaVariable from "./useFormulaVariable";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import { FLOAT, AMPERSAND } from "@core/constants";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { aggregatorPanelStatus } from "@core/enums";

function FormulaVariable(props) {
  const theme = useTheme();
  const isNew = props.tabelStatus !== aggregatorPanelStatus.Draft;
  const useStyles = makeStyles((theme) => ({
    bindingButton: {
      minWidth: 45,
      padding: 0,
    },
    hasErrorStyle: {
      height: "20px",
      justifyContent: "flex-start",
      "& .HvEmptyState-messageContainer": {
        color: theme.hv.palette.accent.acce3,
      },
      // "& .HvEmptyState-containerMessageOnly": {
      //   paddingTop: 5,
      // },
    },
    bindedBtnStyle: {
      textDecoration: "none",
      display: "flex",
      height: 32,
      color: theme.hv.palette.accent.acce1,
      background: theme.hv.palette.semantic.sema7,
      flexWrap: "wrap",
      alignContent: "center",
      paddingLeft: 13,
      width: 45,
    },
    bindedTextStyle: {
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      background: theme.hv.palette.semantic.sema7,
      padding: "8px 10px 0px 0px",
      width: 95,
      marginRight: 10,
    },
    variableNameStyles: {
      border: isNew
        ? `1px solid ${
            props.variableDetails?.error
              ? theme.hv.palette.accent.acce3
              : theme.hv.palette.atmosphere.atmo3
          }`
        : "",
      width: 160,
      marginRight: 10,
    },
    variableValueSectionStyles: {
      border: isNew ? `1px solid ${theme.hv.palette.atmosphere.atmo3}` : "",
      width: 140,
      display: "flex",
      marginRight: 10,
      "& .HvBaseInput-input": {
        textAlign: "right",
      },
    },
    variableValueStyles: {
      width: 90,
    },
    inputDefaultStyles: {
      height: 32,
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
        backgroundColor: "none",
      },
      "& .HvBaseInput-input": {
        height: "6px",
        marginLeft: 5,
        marginRight: 5,
      },
      "& .HvBaseInput-root": {
        "& .HvBaseInput-inputRoot": {
          height: 29,
          marginTop: 1,
        },
      },
      "& .HvBaseInput-readOnly": {
        "& .HvBaseInput-inputRootFocused": {
          boxShadow: "none",
          outline: "none",
        },
      },
    },
    overallSectionStyles: {
      display: "flex",
      padding: "4px 0px",
    },
  }));
  const classes = useStyles();

  const {
    openDataBindingDialog,
    setOpenDataBindingDialog,
    unitValue,
    setUnitValue,
    bindingItemData,
    setBindingItemData,
    sourceNodeName,
    setSourceNodeName,
    bindingPopupVisibility,
    selectedTaskNodeDetails,
    availableNodesForBinding,
    workSpaceId,
    boundDataCallBack,
    removeVariableCLickHandler,
    updateVariableName,
    updateVariableValue,
    validateAllVariables,
    handleBindingRightClick,
    anchorEl,
    setAnchorEl,
    onEditBindingHandler,
    onDeleteBindingHandler,
  } = useFormulaVariable(props);

  return (
    <>
      <div className={classes.overallSectionStyles}>
        <HvInput
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          className={`${classes.inputDefaultStyles} ${classes.variableNameStyles}`}
          onInput={(event) => updateVariableName(event)}
          onBlur={validateAllVariables}
          value={props.variableDetails?.variableName ?? ""}
          readOnly={!isNew}
        ></HvInput>
        {props.variableDetails?.isBinding ? (
          <>
            <HvTooltip
              className={classes.bindedBtnStyle}
              title={
                <HvTypography>
                  {props.variableDetails?.variableValue}
                </HvTypography>
              }
            >
              <HvTypography
                variant="link"
                // onClick={(e) => {
                //     handleBindNavigation(e, gatorDataValues[cellData]);
                // }}
                onContextMenu={(event) => {
                  if (isNew) {
                    handleBindingRightClick(event);
                  }
                }}
              >
                {AMPERSAND}
              </HvTypography>
            </HvTooltip>
            <HvTooltip
            // title={
            //     boundedValue(gatorDataValues[cellData])?.toString()?.length >
            //         MIN_CHAR_INPUT_LIMIT_DMT ? (
            //         <HvTypography className={classes.tooltipStyle}>
            //             {boundedValue(gatorDataValues[cellData])}
            //         </HvTypography>
            //     ) : (
            //         ""
            //     )
            // }
            >
              <HvTypography
                variant="link"
                className={classes.bindedTextStyle}
                // className={`${(gatorDataValues[cellData]?.errors?.length) === true ? classes.inputLinkStyle : isPublished ? classes.bindingStyleWhenPublish : classes.bindingStyle}
                // ${getBoundedGatorValues(cellData)}`}
              >
                <HvOverflowTooltip
                  data={props.variableDetails?.variableValue}
                />
              </HvTypography>
            </HvTooltip>
          </>
        ) : (
          <div className={classes.variableValueSectionStyles}>
            <HvButton
              className={classes.bindingButton}
              category="ghost"
              startIcon={<img alt="bindingIcon" src={ICONS.BIND} />}
              onClick={() => bindingPopupVisibility(true)}
              tabIndex={-1}
            ></HvButton>
            <HvInput
              disableClear={true}
              inputProps={{ autoComplete: "off" }}
              className={`${classes.inputDefaultStyles} ${classes.variableValueStyles}`}
              value={props.variableDetails?.variableValue ?? ""}
              onInput={(event) => updateVariableValue(event)}
              readOnly={!isNew}
            />
          </div>
        )}
        {isNew && (
          <HvButton
            icon
            aria-label="removeVariable"
            onClick={removeVariableCLickHandler}
            id="removeVariable"
          >
            <Close />
          </HvButton>
        )}
      </div>
      {isNew && props.variableDetails?.error && (
        <HvEmptyState
          className={classes.hasErrorStyle}
          message={props.variableDetails?.error}
          icon={<Fail color={theme.hv.palette.accent.acce3} />}
        />
      )}
      {openDataBindingDialog && (
        <DataBindingView
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          nodes={availableNodesForBinding}
          workspaceId={workSpaceId}
          dataBindingNodes={availableNodesForBinding}
          isMMT={false}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          targetTaskId={selectedTaskNodeDetails?.data?.tableId}
          boundDataCallBack={boundDataCallBack}
          title={props.variableDetails?.variableName ?? ""}
          valueType={FLOAT}
        ></DataBindingView>
      )}
      <EditDataBindingPopup
        displayEdit={true}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        id="popper"
        bindingItemData={bindingItemData}
        setOpenDataBindingDialog={setOpenDataBindingDialog}
        // path={boundedPath}
        // modelData={props.modelData}
        // handleIsDirty={() => { }}
        // inputMetaData={props.inputMetaData}
        inputMetaData={{}}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
        // targetTaskId={selectedTaskNodeDetails?.data.taskId}
      />
    </>
  );
}

export default React.memo(FormulaVariable);
