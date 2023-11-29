import { hasCommaOrSemiColon, getValidationRuleErrors, getValidationRuleErrorsForMMT } from "@core/utilities/dataModelUtilities";
import { OBJECT, modelKeys, FLOAT, COMPLEX, ERRORS_MESSAGES, ALIAS_START, AGGREGATOR, SOURCEVALUE, MMT_TASKID, VALUE } from '@core/constants';
import { isVectorSizeValid, resetRowsandColumns } from "@core/utilities/vectorValidation";
import { convertBindingValueToString, convertVectorArrayToString, hasAnEntry } from '@core/utilities/misc';
import { resolveAliases } from "../../vectorGenerator/vectorGeneratorUtil";

export const handleErrors = (value, param, column) => {
    let validatableObj = { value, value, validation_rules: param[1].validation_rules, value_type: param[1].value_type, ui_type: "Textbox" }
    let errors = getValidationRuleErrors(
        validatableObj,
        false,
        false
    );
    if (errors?.length) {
        return errors;
    }
}


export const anyParameterHasErrors = (NodeObj) => {
    for (const key in NodeObj) {
        if (NodeObj[key]?.type === modelKeys.Group) {
            const groupObj = NodeObj[key];
            for (const pkey in groupObj) {
                const paramObj = groupObj[pkey];
                if (paramObj?.type === modelKeys.Parameter) {
                    for (const vkey in paramObj) {
                        if (paramObj.hasOwnProperty(modelKeys.Errors)) {
                            return true;
                        }
                    }
                }
            }
        }
    }
    return false;
};