import { getValidationRuleErrors } from "core/utilities/dataModelUtilities";
import { OBJECT, modelKeys } from 'core/constants';

export const updateAllParameterErrors = (NodeObj, isVectorValidationRequired) => {
    let hasAnyError = false;
    for (const key in NodeObj) {
        if (NodeObj[key]?.type === modelKeys.Group) {
            const groupObj = NodeObj[key];
            for (const pkey in groupObj) {
                const paramObj = groupObj[pkey];
                if (paramObj?.type === modelKeys.Parameter) {
                    for (const paramkey in paramObj) {
                        if (typeof paramObj[paramkey] === OBJECT && !Array.isArray(paramObj[paramkey])) {
                            if (
                                paramObj[paramkey]?.isEnabled &&
                                paramObj[paramkey].hasOwnProperty(modelKeys.ValidationRules)
                            ) {
                                const errors = getValidationRuleErrors(
                                    paramObj[paramkey],
                                    isVectorValidationRequired
                                );
                                if (errors?.length) {
                                    paramObj[modelKeys.Errors] = [...errors];
                                    if (!hasAnyError) {
                                        hasAnyError = true;
                                    }
                                } else {
                                    delete paramObj[modelKeys.Errors];
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    return hasAnyError;
};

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

export const setModelPathValue = (model, path, newValue) => {
    const [firstKey, ...remainingKeys] = path.split('.')
    return {
        ...model,
        [firstKey]: remainingKeys.length
            ? setModelPathValue(model[firstKey], remainingKeys.join('.'), newValue)
            : newValue
    }
}

export const DisableAllParameters = (obj) => {
    for (const key in obj) {
        if (obj[key]?.type === modelKeys.Group) {
            DisableAllParameters(obj[key]);
        }
        if (obj[key]?.type === modelKeys.Parameter) {
            for (const pkey in obj[key]) {
                if (
                    typeof obj[key][pkey] === OBJECT &&
                    !Array.isArray(obj[key][pkey])
                ) {
                    if (obj[key][pkey].hasOwnProperty(modelKeys.isEnabled)) {
                        obj[key][pkey][modelKeys.isEnabled] = false;
                    }
                }
            }
        }
    }
    return obj;
}; 