import { validateVariableName } from "core/utilities/formulaDialogUtilitis";
import { ALIAS_START, ALIAS_END, SIPL, LIPL } from "core/constants";

export const handleAutoBinding = (state, action, suggestedName) => {
    const { Name, index } = action.payload;
    const sourceNode = state.suggestedVariables.find(
        (v) => v.variable?.toLowerCase() === Name.toLowerCase() && v.source_node_id !== null);
    validateAllVariables(state, suggestedName);
    if (sourceNode) {
        const aliasKey = getNewAlias(state.aliases);
        state.aliases = {
            ...state.aliases,
            [aliasKey]: {
                sourceNodeId: parseInt(sourceNode.source_node_id),
                path: sourceNode.path,
                sourceValue: sourceNode.source_value,
                origin: sourceNode.origin,
                sourceUnit: sourceNode.source_unit,
                bindingKey: true,
                selectedParameter: suggestedName
            }
        }
        state.variables[index].value = `${ALIAS_START}${aliasKey}${ALIAS_END}`;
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

const validateAllVariables = (state) => {
    if (state.variables.length) {
        state.variables.map((e, index) => {
            let errorMessage = validateVariableName(e.name, index, state.variables, state.suggestedVariables, state.masterVariables);
            state.variables[index].errors = errorMessage;
            if (errorMessage) {
                state.variables[index].value = '';
                state.variables[index].isBinding = false;
            }
        });
    }
};