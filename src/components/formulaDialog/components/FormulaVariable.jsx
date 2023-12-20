import React from "react";
import {
  HvBadge,
  HvButton,
  HvInput,
  HvTooltip,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import useFormulaVariable from "./useFormulaVariable";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import { FLOAT } from "@core/constants";

function FormulaVariable(props) {
  const useStyles = makeStyles(() => ({
    bindingButton: {
      minWidth: 45,
      padding: 0,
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
    bindingButtonClickHandler,
    selectedTaskNodeDetails,
    availableNodesForBinding,
    workSpaceId,
    boundDataCallBack,
    removeVariableCLickHandler,
    updateVariableName,
    updateVariableValue,
  } = useFormulaVariable(props);

  return (
    <div style={{ display: "flex", padding: "8px 0px" }}>
      <HvInput
        disableClear={true}
        inputProps={{ autoComplete: "off" }}
        style={{ width: 140 }}
        onInput={(event) => updateVariableName(event)}
        value={props.variableDetails?.variableName}
      ></HvInput>
      {props.variableDetails?.isBinding ? (
        <></>
      ) : (
        <>
          <HvButton
            className={classes.bindingButton}
            category="ghost"
            startIcon={<img alt="bindingIcon" src={ICONS.BIND} />}
            onClick={bindingButtonClickHandler}
            tabIndex={-1}
          ></HvButton>
          <HvInput
            disableClear={true}
            inputProps={{ autoComplete: "off" }}
            style={{ width: 95 }}
            value={props.variableDetails?.variableValue}
            onInput={(event) => updateVariableValue(event)}
          />
        </>
      )}
      <HvButton
        icon
        aria-label="removeVariable"
        onClick={removeVariableCLickHandler}
      >
        <Close />
      </HvButton>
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
          isAggrigator={true}
          isMMT={false}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          targetTaskId={selectedTaskNodeDetails?.data?.tableId}
          boundDataCallBack={boundDataCallBack}
          title={props.variableDetails?.variableName}
          // parameterFilter={selectedParameterFilter}
          parameterSelectionRule={true}
          // aliasesData={aliasesData}
          valueType={FLOAT}
        ></DataBindingView>
      )}
    </div>
  );
}

export default React.memo(FormulaVariable);
