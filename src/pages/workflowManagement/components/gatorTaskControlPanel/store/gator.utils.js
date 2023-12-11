import { getValidationRuleErrors } from "@core/utilities/dataModelUtilities";
import { convertBindingValueToString } from '@core/utilities/misc';

export const handleErrors = (value, param, hasBinding, bindingValue) => {
    let validatableObj;
    if (hasBinding) {
        let value = convertBindingValueToString(bindingValue);
        validatableObj = {value, value, validation_rules: param.validation_rules, value_type: param.value_type, ui_type: "Textbox" };
    }
    else{
        validatableObj = { value, value, validation_rules: param.validation_rules, value_type: param.value_type, ui_type: "Textbox" };
    }
    let errors = getValidationRuleErrors(
        validatableObj,
        false,
        false
    );
    if (errors?.length) {
        return errors;
    }
}

export const updateErrorsWhileDeletion = (data) => {
    let hasAnyError = false;
    Object.entries(data).forEach(element => {
        const [key, value] = element;
        if (value?.errors && value?.errors.length > 0) {
            hasAnyError = true;
        }
    }
    )
    return hasAnyError;
};


