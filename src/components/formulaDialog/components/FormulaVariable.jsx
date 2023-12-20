import React from "react";
import {
  HvBadge,
  HvButton,
  HvInput,
  HvOverflowTooltip,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import useFormulaVariable from "./useFormulaVariable";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import { FLOAT, AMPERSAND } from "@core/constants";

function FormulaVariable(props) {
  const useStyles = makeStyles((theme) => ({
    bindingButton: {
      minWidth: 45,
      padding: 0,
    },
    bindedBtnStyle: {
      textDecoration: "none",
      display: "flex",
      height: 32,
      color: theme.hv.palette.accent.acce1,
    }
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
                                                            <>
                                                            <HvTooltip
                                                                className={classes.bindedBtnStyle}
                                                                title={
                                                                    <HvTypography>{props.variableDetails?.variableValue}</HvTypography>
                                                                }
                                                            >
                                                                <HvTypography
                                                                    variant="link"
                                                                    // onClick={(e) => {
                                                                    //     handleBindNavigation(e, gatorDataValues[cellData]);
                                                                    // }}
                                                                    // onContextMenu={(event) => {
                                                                    //     if(props.tabelStatus !== aggregatorPanelStatus.Draft && !props?.isDisabled) {
                                                                    //         handleBindingRightClick(event, gatorDataValues[cellData], cellData, param);
                                                                    //     }
                                                                    // }}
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
                                                                    // className={`${(gatorDataValues[cellData]?.errors?.length) === true ? classes.inputLinkStyle : isPublished ? classes.bindingStyleWhenPublish : classes.bindingStyle}
                                                                    // ${getBoundedGatorValues(cellData)}`}
                                                                >
                                                                    <HvOverflowTooltip
                                                                        // className={classes.overflowTool}
                                                                        // data={boundedValue(gatorDataValues[cellData])}
                                                                    />
                                                                </HvTypography>
                                                            </HvTooltip>
                                                        </>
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
