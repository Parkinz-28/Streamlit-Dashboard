import React, { useState } from "react";
import {
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { MIN_CHAR_OUTPUT_LIMIT_DMT, OUTPUT, EMPTY_VAL } from "@core/constants";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";

import EditTextModelPopUp from "./EditTextModelPopUp";
import useStyles from "./styles";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { handleOutputValues } from "@core/utilities/misc";

const ParameterOutputDisplay = (props) => {
  const styling = useStyles();
  const { groupKey, parameterKey, initOutputValue, outputToggle, isIntregrator, setIsDirty, isProjectArchived, executionStatus } = props;

  const [showTextModel, setShowTextModel] = useState(false);

  const parameterDetails = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode?.Output[groupKey]?.[parameterKey]
  );

  const handleEditTextClick = () => {
    setShowTextModel(true);
  };

  const renderTooltipContent = (content) => <HvTypography>{content}</HvTypography>;

  const renderHvTypography = (id, variant, styleClass, content) => (
    <HvTypography id={id} variant={variant} className={styleClass}>
      {content}
    </HvTypography>
  );

  const renderHvInput = () => {
    const value = handleOutputValues(initOutputValue?.[parameterKey]?.value);
    const inputClasses = `${!("guiunit" in parameterDetails) ? styling.singleOutTextbox : styling.outputProperty} ${value === EMPTY_VAL ? styling.fontItalicStyle : ""}`;

    return (
      <HvInput
        id={`${parameterKey}-output`}
        value={value}
        className={inputClasses}
        disableClear
        readOnly
        classes={{ input: outputToggle ? styling.calculatedoutputStyle : styling.outputStyle }}
        output-toggle={outputToggle}
        endAdornment={<DropRightXS className={styling.inputEditIconStyle} onClick={handleEditTextClick} />}
      />
    );
  };

  return (
    <>
      <HvGrid item md={12} lg={12} xl={12} spacing={0} className={styling.accordionSummaryStyle}>
        <div className={styling.outputAreaLabelWrapper}>
          <HvTooltip title={renderTooltipContent(parameterDetails?.description)} placement="top-start">
            {renderHvTypography(`${parameterKey}_OUTPUT`, outputToggle ? 'disabledText' : '', styling.outputAreaToolTip, parameterDetails?.displayName)}
          </HvTooltip>
        </div>

        <div>
          <HvTooltip
            placement="right-start"
            title={
              initOutputValue?.[parameterKey]?.value?.toString()?.length > MIN_CHAR_OUTPUT_LIMIT_DMT
                ? renderTooltipContent(handleOutputValues(initOutputValue?.[parameterKey]?.value)?.toString())
                : ""
            }
          >
            <div>
              {parameterDetails && renderHvInput()}
            </div>
          </HvTooltip>
        </div>

        <div className={`${styling.textboxUnit} ${isIntregrator ? styling.textboxUnitAgg : ''}`}>
          <HvTooltip title={renderTooltipContent(initOutputValue?.[parameterKey]?.guiunit)}>
            {renderHvTypography(`${parameterKey}-guiunit`, !outputToggle ? 'disabledText' : '', styling.outputArea, (initOutputValue?.[parameterKey]?.value !== '') ? initOutputValue?.[parameterKey]?.guiunit : '')}
          </HvTooltip>
        </div>
      </HvGrid>

      {showTextModel && (
        <EditTextModelPopUp
          showTextModel={showTextModel}
          setShowTextModel={setShowTextModel}
          setIsDirty={setIsDirty}
          isProjectArchived={isProjectArchived}
          executionStatus={executionStatus}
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
};

ParameterOutputDisplay.propTypes = {
  groupKey: PropTypes.string.isRequired,
  parameterKey: PropTypes.string.isRequired,
  initOutputValue: PropTypes.object.isRequired,
  outputToggle: PropTypes.bool,
  isIntregrator: PropTypes.bool,
  setIsDirty: PropTypes.func,
  isProjectArchived: PropTypes.bool,
  executionStatus: PropTypes.string,
};

export default React.memo(ParameterOutputDisplay);
