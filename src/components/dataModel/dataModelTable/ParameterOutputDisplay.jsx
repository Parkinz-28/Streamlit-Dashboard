import {
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { INTEGRATOR, MIN_CHAR_OUTPUT_LIMIT_DMT, OUTPUT, EMPTY_VAL, OBJECT } from "core/constants";
import React from "react";
import { useSelector } from "react-redux";
import EditTextModelPopUp from "./EditTextModelPopUp";
import useStyles from "./styles";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { useState } from "react";
import { convert2DArrayToString } from "core/utilities/misc";

function ParameterOutputDisplay(props) {
  const styling = useStyles();
  const { groupKey, parameterKey } = props;

  const [showTextModel, setShowTextModel] = useState(false)
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Output[groupKey][
        parameterKey
      ]
  );
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);

  const handleEditTextClick = () => {
    setShowTextModel(true);
  }

  const handleCancelDialog = () => {
    setShowTextModel(false);
  }

  const handleOutputValues = (input) => {
    if (Array.isArray(input)){
      if(input.some(Array.isArray)){
        return convert2DArrayToString(input)
      } else {
        return input.toString();
      }
    }
    else if (input === null)
      return EMPTY_VAL;
    else
      return input;
  };

  return (
    <>
        <HvGrid
          item
          md={12}
          lg={12}
          xl={12}
          spacing={0}
          className={styling.accordionSummaryStyle}
        >
          <div
            style={{
              flex: "auto",
              paddingLeft: 23,
              "& .HvTypography-normalText": {
                width: 170,
              },
            }}
          >
            <HvTooltip
              title={
                <HvTypography>{parameterDetails?.description}</HvTypography>
              }
              placement="top-start"
            >
              <HvTypography
                id={parameterKey}
                variant={props.outputToggle ? "disabledText" : ""}
                style={{width:'fit-content'}}
              >
                {parameterDetails?.displayName}
              </HvTypography>
            </HvTooltip>
          </div>

          <div>
            <HvTooltip
              title={
                parameterDetails?.value?.value?.toString()?.length >
                MIN_CHAR_OUTPUT_LIMIT_DMT ? (
                  <HvTypography>{handleOutputValues(parameterDetails?.value?.value)?.toString()}</HvTypography>
                ) : (
                  ""
                )
              }
            >
              <div>
                <HvInput
                  id={parameterKey + "-output"}
                  value={handleOutputValues(parameterDetails?.value?.value)}
                  className={
                    `${!("guiunit" in parameterDetails)
                      ? styling.singleOutTextbox
                      : styling.outputProperty} ${handleOutputValues(parameterDetails?.value?.value) === EMPTY_VAL ? styling.fontItalicStyle : ""}`
                  }
                  disableClear={true}
                  readOnly={true}
                  classes={
                    props.outputToggle
                      ? { input: styling.calculatedoutputStyle }
                      : { input: styling.outputStyle }
                  }
                  output-toggle={props.outputToggle}
                  endAdornment={(
                      <DropRightXS
                        className={styling.inputEditIconStyle}
                        onClick={() => {handleEditTextClick()}}
                      />
                    )
                  }
                ></HvInput>
              </div>
            </HvTooltip>
          </div>

          <div
            className={`${styling.textboxUnit} ${
              props.isIntregrator ? styling.textboxUnitAgg : ""
            }`}
          >
            <HvTooltip
              title={
                <HvTypography>{parameterDetails?.guiunit?.value}</HvTypography>
              }
            >
              <HvTypography
                id={parameterKey + "-guiunit"}
                className={styling.outputArea}
                nowrap={"true"}
                variant={`${!props.outputToggle ? "disabledText" : ""}`}
              >
                {parameterDetails?.guiunit?.value}
              </HvTypography>
            </HvTooltip>
          </div>
        </HvGrid>
      {showTextModel && (
        <EditTextModelPopUp
        showTextModel={showTextModel}
        setShowTextModel={setShowTextModel}
        setIsDirty={props.setIsDirty}
        isProjectArchived={props.isProjectArchived}
        executionStatus={props.executionStatus}
        type={OUTPUT}
        groupKey={groupKey}
        parameterKey={parameterKey}
        value={parameterDetails?.value?.value}
        displayName={parameterDetails?.displayName}
        isVectorGenerated={false}
        isEnabled={parameterDetails?.value?.isEnabled}
        />
      )}
    </>
  );
}

export default React.memo(ParameterOutputDisplay);
