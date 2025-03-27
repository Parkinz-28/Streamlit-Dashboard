import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  handleErrors,
  updateErrorsWhileDeletion,
  getUpdatedAliases
} from "./gator.utils";
import { extractAliasName, hasBinding } from "@core/utilities/metaDataUtilities";
import {PARAMETER_DIMENSION } from "@core/constants";

const initialState = {
  gatorRenderData: null,
  gatorDataValues: null,
  InputMetadata: {
    aliases: {},
    formulas: {
      variables: [],
      parameters: [],
    }
  },
  IsAggreInputDirty: false,
  isInputsHasAnyValidationErrors: false,
  gatorPulledWorkspaceVersion: 0,
  releaseNotes: "",
  releaseStatus: "",
  addEditColumn:{
    isEdit:false,
    open:false,
    columnName:"",
    description: "",
  },
  isAddOrDeleteCol: false,
  autoScrollBar: "",
  additionalConfData: null,
  latestVersionAvailable: ""
};

// helper fn to avoid code duplication
// used by two reducers (one that first checks if binding exists already or not)
const removeBindingValue = (state, groupKey, bindingKey) => {
  state.gatorDataValues[groupKey].value = "";
  state.gatorDataValues[groupKey]["isBinding"] = false;
  state.gatorDataValues[groupKey]["isFormulaGenerated"] = false;
  delete state.InputMetadata.aliases[bindingKey];
  state.IsAggreInputDirty = true;
  delete state.gatorDataValues[groupKey]["errors"];
};

export const saveGatorData = createAsyncThunk(
  'gatorStore/saveGatorData',
  async (saveRequestWrapper, { getState, dispatch }) => {
    const state = getState().gatorStore;
    const isInputsHasAnyValidationErrors = state.isInputsHasAnyValidationErrors;
    const gatorDataValues = state.gatorDataValues;
    const InputMetadata = state.InputMetadata;
    const gatorRenderData = state.gatorRenderData;

    // don't do anything if there are validation errors as this must not be saved
    if (isInputsHasAnyValidationErrors) {
      throw new Error("Cannot save aggregator table data with validation errors" );
    }

    // the wrapper function must return promise
    await saveRequestWrapper({ gatorDataValues, InputMetadata, gatorRenderData });

    // after save we mark the form as not dirty
    // TO-DO: This is not fool-proof as what if user made some more changes while the save was happening?
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setIsAddOrDeleteCol(false));
  }
);

export const gatorSlice = createSlice({
  name: "gatorStore",
  initialState,
  reducers: {
    setAdditionalConfData:(state, action) => {
      state.additionalConfData = action.payload;
    },
    setGatorRenderData: (state, action) => {
      state.gatorRenderData = action.payload;
    },
    setGatorValuesData: (state, action) => {
      state.gatorDataValues = action.payload;
    },
    setAggregatorMetaData: (state, action) => {
      state.InputMetadata = action.payload;
    },
    updatevalues: (state, action) => {
      const { value, param, column, skipValidation } = action.payload;
      let groupKey = `${column.key}.${param.key}`;
      state.gatorDataValues[groupKey].value = value;
      if (value !== "") {
        state.IsAggreInputDirty = true;
      }
      let errors = handleErrors(false, value, param, false, null, state.additionalConfData);
      // if skipValidation is true, don't add new errors for this cell
      // (i.e. skipValidation is set to true while the user is still typing, so we give them time to type everything they want before showing any errors)
      if (errors && !skipValidation) {
        state.gatorDataValues[groupKey]["errors"] = errors;
      }
      // even if skipValidation is true, we can remove errors from the cell if new input is now valid
      if (!errors && state.gatorDataValues[groupKey]["errors"]) {
        delete state.gatorDataValues[groupKey]["errors"];
      }
      const hasAnyError = updateErrorsWhileDeletion(state.gatorDataValues);
      state.isInputsHasAnyValidationErrors = hasAnyError;
    },
    updatedBindingValuesinAggIntTable: (state, action) => {
      // expects an array of of new bindings
      // this way (instead of handling a single binding at a time) we can handle the the multi-binding updates efficiently
      // without the components needing to re-render after each binding in a list is applied
      const bindings = action.payload;

      // iteratate over each given binding and update the store appropriately
      bindings.forEach((binding) => {
        const {
          isVectorValidationRequired,
          groupKey,
          param,
          value,
          metaDataKey,
          aliasesData,
        } = binding;

        // check if a previously applied binding exists at this cell
        // if so, we must first delete that old binding properly
        // TO-DO: do we even need this check? It seems like all the relevant values in state will be overwritten properly anyway
        const currentValue = state.gatorDataValues[groupKey].value;
        const doesBindingAlreadyExist = hasBinding(currentValue);
        if (doesBindingAlreadyExist) {
          const currentBindingKey = extractAliasName(currentValue);
          removeBindingValue(state, groupKey, currentBindingKey);
        }

        // apply the new binding
        state.gatorDataValues[groupKey].value = value.value;
        state.gatorDataValues[groupKey]["isBinding"] = true;
        state.gatorDataValues[groupKey]["isFormulaGenerated"] = false;
        state.InputMetadata.aliases[metaDataKey] = aliasesData;
        state.IsAggreInputDirty = true;
        let errors = handleErrors(
          isVectorValidationRequired,
          value,
          param,
          true,
          aliasesData.sourceValue
        );
        if (errors) {
          state.gatorDataValues[groupKey]["errors"] = errors;
        } else {
          delete state.gatorDataValues[groupKey]["errors"];
          const hasAnyError = updateErrorsWhileDeletion(state.gatorDataValues);
          state.isInputsHasAnyValidationErrors = hasAnyError;
        }
      });
    },
    removeBindingValueInControlPanel: (state, action) => {
      const { groupKey, valueToBeDeleted } = action.payload;
      removeBindingValue(state, groupKey, valueToBeDeleted);
    },
    updateFormulaValuesInControlPanel: (state, action) => {
      const {
        formulaUpdateControlPanel,
        aliasesList,
        keysToUpdate,
        variablesList,
        expressionList
      } = action.payload;

      let updatedAliasesData = getUpdatedAliases(state.gatorDataValues, keysToUpdate, aliasesList);
      state.InputMetadata.aliases = updatedAliasesData;
      state.InputMetadata.formulas.variables = variablesList;
      state.InputMetadata.formulas.parameters = expressionList;
      state.gatorDataValues = formulaUpdateControlPanel;
      state.IsAggreInputDirty = true;
    },
    setAggregatorPanelDirty: (state, action) => {
      state.IsAggreInputDirty = action.payload;
    },
    resetAggregatorErrors: (state, action) => {
      state.isInputsHasAnyValidationErrors = false;
    },
    setReleaseNotesAndVersion: (state, action) => {
      let { version, releaseNotes, releaseStatus } = action.payload;
      state.gatorPulledWorkspaceVersion = version;
      state.releaseNotes = releaseNotes;
      state.releaseStatus = releaseStatus;
    },
    setIsLatestVersionAvailable: (state,action) => {
      state.latestVersionAvailable = action.payload
    },
    openAddEditColumn: (state, action) => {
      const { sourceName, description } = action.payload;
      state.addEditColumn.open = true;
      state.addEditColumn.columnName = sourceName;
      state.addEditColumn.description = description;
      state.addEditColumn.isEdit = action.payload !== "";
      state.isAddOrDeleteCol = false;
    },

    closeAddEditColumn: (state, action) => {
      state.addEditColumn.open = false;
      state.addEditColumn.columnName = "";
      state.addEditColumn.description = "";
    },
    editColumn: (state, action) => {
      const getColumn = (oldKey) =>
        state.gatorRenderData?.columns?.find(
          (col) => col.sourceDisplayName === oldKey
        );
      const { columnKey, columnName, description } = action.payload;
      state.addEditColumn.open = false;
      state.addEditColumn.columnName = "";
      state.addEditColumn.description = "";
      const newParameterColumnName = columnName
        .toString()
        ?.trim()
        ?.replace(" ", "_");
      const oldColumnData = getColumn(columnKey);
      state.gatorRenderData.columns.push({
        key: newParameterColumnName,
        sourceDisplayName: columnName,
        description: description,
      });
      state.gatorRenderData.parameters.forEach((parameter) => {
        const { key } = parameter;
        state.gatorDataValues = {
          ...state.gatorDataValues,
          [`${newParameterColumnName}.${key}`]: {
            value: state.gatorDataValues[`${oldColumnData.key}.${key}`].value,
            guiunit:
              state.gatorDataValues[`${oldColumnData.key}.${key}`].guiunit,
            param_id: key,
            column_id: newParameterColumnName,
          },
        };
        state.gatorRenderData.columns = state.gatorRenderData.columns.filter(
          (col) => col.sourceDisplayName !== columnKey
        );
        delete state.gatorDataValues[`${oldColumnData.key}.${key}`];
      });
    },
    createColumn: (state, action) => {
      const { columnKey, columnName, description } = action.payload;
      state.addEditColumn.open = false;
      state.addEditColumn.columnName = "";
      if (columnKey === null) {
        const length = state.gatorRenderData.columns?.length;
        const val = state.gatorRenderData.columns[length - 1]?.key;
        const lastIndex = val?.lastIndexOf("_");
        let data = val?.slice(lastIndex + 1);
        let newParameterColumnName;
        if (!isNaN(data)) {
          data = +data + 1;
          newParameterColumnName = `col_${data}`;
        } else {
          newParameterColumnName = `col_1`;
        }
        state.gatorRenderData.columns.push({
          description: description,
          key: newParameterColumnName,
          sourceDisplayName: columnName,
        });
        state.gatorRenderData.parameters.forEach((parameter) => {
          const { key, guiunit } = parameter;
          state.gatorDataValues = {
            ...state.gatorDataValues,
            [`${newParameterColumnName}.${key}`]: {
              value: "",
              guiunit: guiunit,
              param_id: key,
              column_id: newParameterColumnName,
            },
          };
        });
      }
      state.IsAggreInputDirty = true;
      state.isAddOrDeleteCol = true;
      state.autoScrollBar = "horizontal";
    },
    deleteColumn: (state, action) => {
      const { columnKey } = action.payload;
      const checkIsBinding = [];
      const index = state?.gatorRenderData?.columns?.findIndex(
        (obj) => obj?.key === columnKey
      );
      if (index !== -1) {
        state?.gatorRenderData?.columns?.splice(index, 1);
      }
      // delete column data from gatorDataValues json
      for (let key in state?.gatorDataValues) {
        if (
          state?.gatorDataValues.hasOwnProperty(key) &&
          state?.gatorDataValues[key].column_id === columnKey
        ) {
          if (
            state?.gatorDataValues[key].hasOwnProperty("isBinding") &&
            state?.gatorDataValues[key].isBinding === true
          ) {
            checkIsBinding.push(
              state?.gatorDataValues[key]?.value?.slice(2, -2)
            );
          }
          delete state?.gatorDataValues[key];
        }
      }

      //remove respective formulas expression on deleting the columns
      const updatedExpressionList = state?.InputMetadata?.formulas?.parameters?.filter((parameter) => parameter.expressionPath.split(".")[0] !== columnKey);
      state.InputMetadata.formulas.parameters = [...updatedExpressionList];

      // remove binding data from inputmetadata json
      checkIsBinding?.forEach((key) => {
        if (state?.InputMetadata?.aliases.hasOwnProperty(key)) {
          delete state?.InputMetadata?.aliases[key];
        }
      });
      state.IsAggreInputDirty = true;
      state.isAddOrDeleteCol = true;
      const hasAnyError = updateErrorsWhileDeletion(state?.gatorDataValues);
      state.isInputsHasAnyValidationErrors = hasAnyError;
    },
    setIsAddOrDeleteCol: (state, action) => {
      state.isAddOrDeleteCol = action.payload;
    },
    setAutoScrollBar: (state, action) => {
      state.autoScrollBar = action.payload;
    },
    ///////////////////Adding Row changes////////////////
    createRow: (state, action) => {
     
      const { rowKey, rowName, rowDescription, rowDataType, rowUnit, isVector } = action.payload;
      if (rowKey === null) {
        const length = state.gatorRenderData.parameters.length;
        const val = state.gatorRenderData.parameters[length - 1]?.key;
        const lastIndex = val?.lastIndexOf("_");
        let dataTypeFormat = rowDataType.charAt(0).toLowerCase() + rowDataType.slice(1);
        let data = val?.slice(lastIndex + 1);
        let newParameterRowName;
        if (!isNaN(data)) {
          data = +data + 1;
          newParameterRowName = `row_${data}`;
        } else {
          newParameterRowName = `row_1`;
        }
        state.gatorRenderData.parameters.push({
          guiunit: rowUnit,
          key: newParameterRowName,
          sourceDescription: rowDescription,
          sourceDisplayName: rowName,        
          targetDescription: rowDescription,
          targetDisplayName: rowName,

          validation_rules: [
            {
              condition: { type: dataTypeFormat },
              messageKey: "InvalidInput",
              type: "InputCheck",
            },
          ],
          value_type: dataTypeFormat,
          InputParameterDimensionType: isVector ? PARAMETER_DIMENSION.TwoDimension : PARAMETER_DIMENSION.Scalar,
        });
        state.gatorRenderData.columns.forEach((column) => {
          const { key } = column;
          state.gatorDataValues = {
            ...state.gatorDataValues,
            [`${key}.${newParameterRowName}`]: {
              value: "",
              guiunit: rowUnit,
              param_id: newParameterRowName,
              column_id: key,
            },
          };
        });
      }
      state.autoScrollBar = "vertical";
      state.isAddOrDeleteCol = true;
      state.IsAggreInputDirty = true;
    },

    deleteRow: (state, action) => {
      const rowKey = action.payload;
      const checkIsBinding = [];
      const index = state?.gatorRenderData?.parameters?.findIndex((obj) => obj?.key === rowKey);
      if (index !== -1) {
        state?.gatorRenderData?.parameters?.splice(index, 1);
      }
      for (let key in state?.gatorDataValues) {
        if (
          state?.gatorDataValues.hasOwnProperty(key) &&
          state?.gatorDataValues[key].param_id === rowKey
        ) {
          if (
            state?.gatorDataValues[key].hasOwnProperty("isBinding") &&
            state?.gatorDataValues[key].isBinding === true
          ) {
            checkIsBinding.push(
              state?.gatorDataValues[key]?.value?.slice(2, -2)
            );
          }
          delete state?.gatorDataValues[key];
        }
      }

      //remove respective formulas expression on deleting the rows
      const updatedExpressionList = state?.InputMetadata?.formulas?.parameters?.filter((parameter) => parameter.expressionPath.split(".")[1] !== rowKey);
      state.InputMetadata.formulas.parameters = [...updatedExpressionList];

      // remove binding data from inputmetadata json
      checkIsBinding?.forEach((key) => {
        if (state?.InputMetadata?.aliases.hasOwnProperty(key)) {
          delete state?.InputMetadata?.aliases[key];
        }
      });
      state.IsAggreInputDirty = true;
      state.isAddOrDeleteCol = true;
      const hasAnyError = updateErrorsWhileDeletion(state?.gatorDataValues);
      state.isInputsHasAnyValidationErrors = hasAnyError;
    },

    resetGatorState: () => {
      return initialState;
    }
  },
});

export const {
  setAdditionalConfData,
  setGatorRenderData,
  setGatorValuesData,
  updatevalues,
  updatedBindingValuesinAggIntTable,
  removeBindingValueIfExists,
  removeBindingValueInControlPanel,
  setAggregatorPanelDirty,
  setAggregatorMetaData,
  resetAggregatorErrors,
  setReleaseNotesAndVersion,
  updateFormulaValuesInControlPanel,
  openAddEditColumn,
  closeAddEditColumn,
  createColumn,
  editColumn,
  deleteColumn,
  setIsAddOrDeleteCol,
  setAutoScrollBar,
  createRow,
  deleteRow,
  setIsLatestVersionAvailable,
  resetGatorState
} = gatorSlice.actions;


export default gatorSlice.reducer;