import React, { useState } from "react";
import {
  HvCheckBox,
  HvGrid,
  HvInput,
  HvTooltip,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { OUTPUT, EMPTY_VAL, MODEL_KEYS, CONTROL_PANEL_ID, MIN_CHAR_OUTPUT_LIMIT_DMT, VALUE } from "@core/constants";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";

import EditTextModelPopUp from "./EditTextModelPopUp";
import styles from "./styles";
import { DropRightXS } from "@hitachivantara/uikit-react-icons";
import { handleOutputValues } from "@core/utilities/misc";

const ParameterOutputDisplay = (props) => {
  const styling = styles;
  const { groupKey, parameterKey,parameterDetails, initOutputValue, outputToggle, isIntregrator } = props;
  const [showTextModalForProperty, setShowTextModalForProperty] = useState(null);
  const unitColumnNotRequired = useSelector((state) => state.workspaceStore.canvas.selectedNode.additional_configuration)?.unitColumnNotRequiredForOutputs;

  // This function is used to display values in modal
  const handleEditTextClick = (propertyKey) => {
    setShowTextModalForProperty(propertyKey);
  };

  // Here: taking the parameter object and removing the non-property data and guiUnit data
  // because gui-unit is displaying depend on unitColumnNotRequired flag.
  // sorting object key by order value
  const propertiesWithoutGUnit = Object.keys(parameterDetails).filter((item) => parameterDetails[item]?.type === MODEL_KEYS.Property && item !== 'guiunit').sort((a, b) =>  parameterDetails[a].order -  parameterDetails[b].order);

  const renderTooltipContent = (content) => <HvTypography>{content}</HvTypography>;

  const renderHvTypography = (id, variant, styleClass, content) => (
    <HvTypography id={id} variant={variant} className={styleClass}>
      {content}
    </HvTypography>
  );

  /* Render output input box with value */
  // propertyKey : it is a key of property object and using it to display the value fron in jsonb object
  const renderHvOutputData = (propertyKey) => {
    const value = handleOutputValues(initOutputValue?.[parameterKey]?.[propertyKey]);
    const inputClasses = `${ styling.outputProperty} ${value === EMPTY_VAL ? styling.fontItalicStyle : ""} ${propertyKey !== VALUE ? styling.defaultInputBoxWidth : ""}`;
    const output = (
      value?.length > MIN_CHAR_OUTPUT_LIMIT_DMT ? (
        <HvTypography className={styling.tooltipStyle}>
          {value}
        </HvTypography>
      ) : ""
    );

    return (
      <HvTooltip
        title={output}
        key={propertyKey}
      >
        <HvInput
          key={propertyKey}
          id={`${parameterKey}-output`}
          value={value}
          className={inputClasses}
          disableClear
          readOnly
          classes={{ input: outputToggle ? styling.calculatedoutputStyle : styling.outputStyle }}
          output-toggle={outputToggle}
          endAdornment={<DropRightXS className={styling.inputEditIconStyle}  onClick={() => handleEditTextClick(propertyKey)} />}
          disableInjectingGlobalStyles
        />
      </HvTooltip>
    );
  };

  /* render checkbox control */
  const renderOutputCheckboxControl = (propertyKey) => {
    return (
      <div className={styling.outputProperty} key={propertyKey}>
        <HvCheckBox
          className={styling.outputSectionCheckbox}
          id={`${parameterKey}-output`}
          checked={initOutputValue?.[parameterKey]?.[propertyKey]}
          disabled={true}
        />
      </div>
    );
  }

  /* Render unit data */
  const renderGuiUnit = ()=>{
    return (
      <div className={`${styling.textboxUnit} ${isIntregrator ? styling.textboxUnitAgg : ''}`}>
          <HvTooltip title={renderTooltipContent(initOutputValue?.[parameterKey]?.guiunit)}>
            {renderHvTypography(`${parameterKey}-guiunit`, !outputToggle ? 'disabledText' : '', styling.outputArea, (initOutputValue?.[parameterKey]?.value !== '') ? initOutputValue?.[parameterKey]?.guiunit : '')}
          </HvTooltip>
      </div>
    )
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
        <div className={styling.outputAreaLabelWrapper}>
          <HvTooltip
            title={renderTooltipContent(parameterDetails?.description)}
            placement="top-start"
            containerId={CONTROL_PANEL_ID}
          >
            {renderHvTypography(
              `${parameterKey}_OUTPUT`,
              outputToggle ? "disabledText" : "",
              styling.outputAreaToolTip,
              parameterDetails?.displayName
            )}
          </HvTooltip>
        </div>
        {
          // rendering the output controls by using the property array
          propertiesWithoutGUnit.map((propertyKey) => {
            if (parameterDetails?.value?.ui_type === "Checkbox") {
              return renderOutputCheckboxControl(propertyKey);
            } else {
              return renderHvOutputData(propertyKey);
            }
          })
        }


        { // displaying gui-unit if unitColumnNotRequired is not true
          // unitColumnNotRequired is getting from additional config and now added only for MMnT V3 node
          !unitColumnNotRequired && renderGuiUnit()
        }

      </HvGrid>

      {showTextModalForProperty && (
        <EditTextModelPopUp
          showTextModel={!!showTextModalForProperty}
          setShowTextModel={setShowTextModalForProperty}
          type={OUTPUT}
          groupKey={groupKey}
          parameterKey={parameterKey}
          value={initOutputValue?.[parameterKey][showTextModalForProperty]}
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
  parameterDetails: PropTypes.object,
  initOutputValue: PropTypes.object.isRequired,
  outputToggle: PropTypes.bool,
  isIntregrator: PropTypes.bool,
};

export default React.memo(ParameterOutputDisplay);
