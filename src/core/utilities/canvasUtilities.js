import { ErrorMessagesOnSavingCanvas } from "./regex";


export const extractValues = (errorMessage, ...nodeKeys) => {
    const result = {};
    nodeKeys.forEach(nodeKey => {
        const startIndex = errorMessage.indexOf(nodeKey + ':[');
        if (startIndex === -1) {
            result[nodeKey] = [];
            return;
        }
        const endIndex = errorMessage.indexOf(']', startIndex);
        if (endIndex === -1) {
            result[nodeKey] = [];
            return;
        }
        const valuesString = errorMessage.slice(startIndex + nodeKey.length + 2, endIndex);
        const values = valuesString.split(',').map(value => {
            return value.trim().replace(ErrorMessagesOnSavingCanvas);
        });
        result[nodeKey] = values;
    });
    return result;
};

export const errorsOnSnackBar = (nodeIds, nodeNames, t) => {
    let errMessage;
    if (nodeNames?.length > 0 && nodeIds?.length > 0) {
        errMessage = t("MultipleTasksWithSameNameandId", { nodeNames, nodeIds })
    }
    else if (nodeNames?.length > 0) {
        errMessage = t("MultipleTasksWithSameName", { nodeNames })
    }
    else if (nodeIds?.length > 0) {
        errMessage = t("MultipleTasksWithSameId", { nodeIds })
    }
    return errMessage;
}