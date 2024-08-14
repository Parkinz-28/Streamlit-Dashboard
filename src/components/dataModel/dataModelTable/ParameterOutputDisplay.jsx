
import {
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { MIN_CHAR_OUTPUT_LIMIT_DMT, OUTPUT, EMPTY_VAL } from "@core/constants";
import React from "react";
import { useSelector } from "react-redux";
import EditTextModelPopUp from "./EditTextModelPopUp";
import useStyles from "./styles";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { useState } from "react";
import { handleOutputValues } from "@core/utilities/misc";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

function ParameterOutputDisplay(props) {
  const styling = useStyles();
  const { t } = useTranslation();
  const { groupKey, parameterKey,initOutputValue } = props;

  const [showTextModel, setShowTextModel] = useState(false)
  const parameterDetails = useSelector(
    (state) =>
      state.workspaceStore.canvas.selectedNode.Output[groupKey][
        parameterKey
      ]
  );

  const handleEditTextClick = () => {
    setShowTextModel(true);
  }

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
                id={`${parameterKey}${"_"}${t("OUTPUT")}`}
                variant={props.outputToggle ? "disabledText" : ""}
                style={{width:'fit-content'}}
              >
                {parameterDetails?.displayName}
              </HvTypography>
            </HvTooltip>
          </div>

          <div>
            <HvTooltip
              placement="right-start"
              title={
                initOutputValue?.[parameterKey]?.value?.toString()?.length >
                MIN_CHAR_OUTPUT_LIMIT_DMT ? (
                  <HvTypography>{handleOutputValues(initOutputValue?.[parameterKey]?.value)?.toString()}</HvTypography>
                ) : (
                  ""
                )
              }
            >
              <div>
                <HvInput
                  id={parameterKey + "-output"}
                  inputProps={{ autoComplete: "off" }}
                  value={handleOutputValues(initOutputValue?.[parameterKey]?.value)}
                  className={
                    `${!("guiunit" in parameterDetails)
                      ? styling.singleOutTextbox
                      : styling.outputProperty} ${handleOutputValues(initOutputValue?.[parameterKey]?.value) === EMPTY_VAL ? styling.fontItalicStyle : ""}`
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
                <HvTypography>{initOutputValue?.[parameterKey]?.guiunit}</HvTypography>
              }
            >
              
              <HvTypography
                id={parameterKey + "-guiunit"}
                className={styling.outputArea}
                nowrap={"true"}
                variant={`${!props.outputToggle ? "disabledText" : ""}`}
              >
                {initOutputValue?.[parameterKey]?.value ? initOutputValue?.[parameterKey]?.guiunit : ''}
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
        value={initOutputValue?.[parameterKey]?.value}
        displayName={parameterDetails?.displayName}
        isVectorGenerated={false}
        isEnabled={parameterDetails?.value?.isEnabled}
        />
      )}
    </>
  );
}

ParameterOutputDisplay.propTypes = {
  groupKey: PropTypes.string,
  parameterKey: PropTypes.string,
  initOutputValue: PropTypes.object
};

export default ParameterOutputDisplay;
