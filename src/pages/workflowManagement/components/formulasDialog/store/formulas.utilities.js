import { validateVariableName } from "@core/utilities/formulaDialogUtilitis";
import { SIPL, LIPL, EMPTY_VALUE } from "@core/constants";
import { extractAliasName, wrapAlias } from "@core/utilities/metaDataUtilities";

export const handleAutoBinding = (state, action, suggestedName) => {
    const { Name, index } = action.payload;
    const sourceNode = state.suggestedVariables.find(
        (v) => v.variable?.toLowerCase() === Name.toLowerCase() && v.source_node_id !== null);
    validateAllVariables(state);
    if (sourceNode && state.variables[index].value === EMPTY_VALUE) {
        const aliasKey = getNewAlias(state.aliases);
        state.aliases = {
            ...state.aliases,
            [aliasKey]: {
                sourceNodeId: parseInt(sourceNode.source_node_id),
                path: sourceNode.path,
                sourceValue: sourceNode.source_value === null ? 'null' : sourceNode.source_value,
                origin: sourceNode.origin,
                sourceUnit: sourceNode.source_unit === null ? EMPTY_VALUE : sourceNode.source_unit,
                bindingKey: true,
                selectedParameter: suggestedName
            }
        }
        state.variables[index].value =  wrapAlias(aliasKey);
        state.variables[index].isBinding = true;
        state.expressions[SIPL].value = null;
        state.expressions[LIPL].value = null;
        state.displayIcon = false;
        state.isFromulaFormDirty = true;
    }

}

const getNewAlias = (aliases) => {
    let newKey = 'V1';
    if (Object.keys(aliases).length > 0) {
        newKey = `V${+Object?.keys(aliases)?.pop()?.replace("V", "") + 1}`
    }
    return newKey;
}

const removeBinding = (state, aliasName) => {
    const name = extractAliasName(aliasName);
    delete state.aliases[name];
}

export const validateAllVariables = (state) => {
    if (state.variables.length) {
        state.variables.map((e, index) => {
            let errorMessage = validateVariableName(e.name, index, state.variables, state.suggestedVariables.map(v => v.variable), state.masterVariables);
            if(errorMessage.length){
               if (state.variables[index].isBinding) {
                   removeBinding(state, state.variables[index].value);
                   state.variables[index].isBinding = false;
                }
                state.variables[index] = {
                    ...state.variables[index],
                    errors: errorMessage,
                    value: ''
                }
            }
            else{
                state.variables[index] = {
                    ...state.variables[index],
                    errors: '',
                }
            }
        });
    }
};