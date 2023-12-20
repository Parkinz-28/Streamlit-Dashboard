import React from "react";
import { HvButton, HvDropdown, HvInput } from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import useFormulaExpression from "./useFormulaExpression";

function FormulaExpression(props) {
  const {
    inputMetaDataDetails,
    gatorData,
    dropDownOptions,
    updateDropDownValue
   } = useFormulaExpression(props);
   console.log(inputMetaDataDetails, gatorData, dropDownOptions)
  return (
    <div style={{ display: "flex" }}>
      <HvDropdown
      values={dropDownOptions}
      showSearch
      hasTooltips={true}
      value={props.expressionDetails?.expressionName}
      onChange={updateDropDownValue}
      disabled={!props.isLastParameter}>
      </HvDropdown>
      <HvInput></HvInput>
      <HvButton icon aria-label="removeVariable">
        <Close />
      </HvButton>
    </div>
  );
}

export default React.memo(FormulaExpression);
