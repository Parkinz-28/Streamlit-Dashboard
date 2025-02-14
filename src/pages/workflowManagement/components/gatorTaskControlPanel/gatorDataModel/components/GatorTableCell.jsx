import React, { useState } from 'react';
import { useTranslation} from 'react-i18next';
import { taskNodeTypes, integratorStatus } from "@core/enums";
import { useSelector, useDispatch } from 'react-redux';
import {
  EMPTY_VAL,
  SOURCENODEID,
  AGGREGATOR,
  FLOAT,
  PARAMETER_DIMENSION
} from "@core/constants";
import { isSourceNodeAvailable } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import {
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import FormulaCellRender from "./FormulaCellRender";
import InputCellRender from "./InputCellRender";
import { css } from '@emotion/css';
import { updatedBindingValuesinAggIntTable, removeBindingValueInControlPanel } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { isDimensionsAllowed, getMetaDataKey } from "@core/utilities/dataModelUtilities";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import BindingCellRender from './BindingCellRender';
import { extractAliasName, wrapAlias } from '@core/utilities/metaDataUtilities';
import metaDataService from "@core/utilities/metaDataService";
import clsx from "clsx";
import { sourceNodeDetails } from '@core/utilities/misc';

const styles = {
  tableCell: css({
    display: "flex",
    width: 241,
  }),
  tableCellFreeWidth: css({
    display: "flex",
    width: "100%",
  }),
  tableColumnCell: css({
    width: "100%"
  }),
  tableCellPublished: css({
    display: "flex",
    color: theme.colors.acce1,
    background: theme.colors.positive_20,
    "& .HvButton-ghostDisabled": {
      color: theme.colors.acce1,
      pointerEvents: "none",
    },
  }),
  tableCellOutdated:css( {
    display: "flex",
    color: theme.colors.acce1,
    background: theme.colors.warning_20,
  }),
  bindingBtnStyle: css({
    textDecoration: "none",
    height: 33,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    paddingLeft: 11,
    fontSize: "large",
    flex: "auto",
    paddingRight: 23,
  }),
  bindingBtnWhenPublish: css({
    textDecoration: "none",
    height: 32,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    paddingLeft: 11,
    fontSize: "small",
    flex: "auto",
    paddingRight: 23,
  }),
  bindingStyle: css({
    textDecoration: "none",
    fontSize: "small",
    maxWidth: "195px",
    textAlign: "-webkit-right",
    display: "flex",
    paddingTop: "1px",
    justifyContent: "right",
  }),
  bindingStyleWhenPublish: css({
    textDecoration: "none",
    fontSize: "small",
    textAlign: "-webkit-right",
    width: "175px",
    display: "flex",
    paddingTop: "1px",
    justifyContent: "right",
  }),
  neutralTextColor: css({
    color: theme.colors.acce1
  }),
  fontItalicStyle: css({
    fontWeight: "bold",
    color: theme.colors.secondary_60,
  }),
  notAvailableStyle: css({
    background: theme.colors.neutral_20,
  }),
  OutdatedStyle: css({
    background: theme.colors.warning_20,
  }),
};

function GatorTableCell({ 
  param,
  column,
  cellKey, 
  paramIndex, 
  columnIndex, 
  nodeType, 
  pulledStatus,
  readOnly,
  freeWidth,
}) {

  const { t } = useTranslation();

  const classes = styles;
  const dispatch = useDispatch();

  const [sourceNodeName, setSourceNodeName] = useState(""); 
  const [sourceNodeId, setSourceNodeId] = useState("");
  const [bindingItemData, setBindingItemData] = useState({});
  const [currentParam, setCurrentParam] = useState();
  const [colAndRow, setColAndRow] = useState("");
  const [openDataBindingDialog, setOpenDataBindingDialog] = useState(false);
  const [unitValue, setUnitValue] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);

  const additionalConfData = useSelector((state) => state.gatorStore.additionalConfData);
  let isVectorValidationRequired = isDimensionsAllowed(additionalConfData);
  const { displayErrorSnackBar } = useSnackBarService();

  const boundFormulaValue = useSelector((state) => 
    state.gatorStore?.InputMetadata?.formulas?.parameters?.find((parameter) => parameter?.expressionPath === cellKey)?.expressionFormula
  );
  const data = useSelector((state) => state.gatorStore.gatorDataValues ? state.gatorStore.gatorDataValues[cellKey] : null);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);

  const { resolve  } = metaDataService(inputMetaDataDetails);
  const srcNodeId = resolve(data?.value, { resolveKey: SOURCENODEID });
  const isSourceNodeUndefined = isSourceNodeAvailable(srcNodeId, availableNodesForBinding);
    
    // Funtion to handle binding click
  const handleBinidngBtnClick = (column, param) => {
    setSourceNodeId("");
    setSourceNodeName("");
    setBindingItemData({});
    setCurrentParam(param);
    setColAndRow(`${column.key}.${param.key}`);
    setOpenDataBindingDialog(true);
    setUnitValue((prevValue) => [
        ...prevValue,
        { id: 0, label: param?.guiunit ? param?.guiunit :"", selected: true },
    ]);
  }

  //handle binding right click
  const handleBindingRightClick = (event, item, cellData, param) => {
      setColAndRow(cellData, item);
      setCurrentParam(param);
      event.preventDefault();
      const selectedUnitVal = param.guiunit ?? "";
      setUnitValue((prevValue) => [
          ...prevValue,
          { id: 0, label: selectedUnitVal, selected: true },
      ]);
      setAnchorEl(event.target.parentElement);
      let result = sourceNodeDetails(item, workSpaceNodes, inputMetaDataDetails);
      setSourceNodeName(result?.data?.label);
      setSourceNodeId(result?.data?.id);
      setBindingItemData({ "value": { ...item } });
  };

  const onDeleteBindingHandler = () => {
    dispatch(
        removeBindingValueInControlPanel({
            groupKey: colAndRow,
            valueToBeDeleted: extractAliasName(bindingItemData?.value.value),
        })
    );
    setBindingItemData({});
    setSourceNodeId("");
    setSourceNodeName("");
    setUnitValue([]);
  };

  const aliasesSourceValue = (sourceParamValue)=>{
    if(sourceParamValue === EMPTY_VAL || sourceParamValue === null) {
        return null;
    } else if ((sourceParamValue.includes(",") || sourceParamValue.includes(";")) || isNaN(sourceParamValue)) {
        return sourceParamValue;
    }else {
        return parseFloat(sourceParamValue);
    }
  }


  const boundDataCallBack = (
    boundpath,
    sourceParamValue,
    sourceParamUnitValue,
    sourceNodeId,
    origin,
    setButtonLoader,
    name
  ) => {
    if (!isVectorValidationRequired) {
      isVectorValidationRequired =  currentParam?.InputParameterDimensionType===PARAMETER_DIMENSION.OneDimension || currentParam?.InputParameterDimensionType===PARAMETER_DIMENSION.TwoDimension;
    }
    const isInvalidValue = isNaN(sourceParamValue) && sourceParamValue !== EMPTY_VAL && !isVectorValidationRequired && currentParam?.value_type === FLOAT 
    if (isInvalidValue) {
      displayErrorSnackBar(t("SnackBar.BindingDataTypeErrorMsg"));
      setButtonLoader(false);
    }
    else {
      let allBindingKeys = Object.keys(inputMetaDataDetails?.aliases)
      const editBindingKey = extractAliasName(bindingItemData?.value?.value)

      let metaDataKey = getMetaDataKey(inputMetaDataDetails);

      if (allBindingKeys && editBindingKey) {
        allBindingKeys.forEach((data) => {
          if (data === editBindingKey) {
            metaDataKey = data
          }
        })
      }

      const aliasesData = {
        name: name,
        sourceNodeId: parseInt(sourceNodeId),
        path: boundpath,
        sourceValue: aliasesSourceValue(sourceParamValue),
        origin: origin,
        sourceUnit: sourceParamUnitValue,
        valueType: currentParam?.value_type
      };

      const newValue = {
        value: wrapAlias(metaDataKey)
      };
      setButtonLoader(false);
      dispatch(
        updatedBindingValuesinAggIntTable([{
          groupKey: colAndRow,
          param: currentParam,
          value: newValue,
          metaDataKey: metaDataKey,
          aliasesData: aliasesData,
          isVectorValidationRequired: isVectorValidationRequired,
        }])
      );
      setOpenDataBindingDialog(false);
      setUnitValue([]);
    }
  };

  /*
  * helper fn to assign the correct styling to the cell based on the node type
  */
  const cellStyling = () => {
    switch (nodeType) {
      case taskNodeTypes.aggregator:
        if (isPublished) {
          return `${classes.tableCellPublished}`;
        } else {
          return (freeWidth ? `${classes.tableCellFreeWidth}` : `${classes.tableCell}`);
        }
      case taskNodeTypes.integrator:
        if (
          pulledStatus === integratorStatus.Available ||
          pulledStatus === integratorStatus.Outdated
        ) {
          return `${classes.tableCellOutdated}`;
        } else if (pulledStatus === integratorStatus.Latest) {
          return `${classes.tableCellPublished}`;
        } else {
          return (freeWidth ? `${classes.tableCellFreeWidth}` : `${classes.tableCell}`);
        }  
    }
  };


  const getEmptyBoundedValueStyle = (value) => {
    return (value === EMPTY_VAL || value === null) ? classes.fontItalicStyle : '';
  };


  const getPulledStatus = () => {
    if (
      (nodeType === AGGREGATOR[0] &&
        pulledStatus !== integratorStatus.Latest &&
        pulledStatus === integratorStatus.Outdated &&
        !isPublished) ||
      pulledStatus === integratorStatus.NotAvailable
    ) {
      return `${classes.notAvailableStyle}`;
    } else if (
      pulledStatus === integratorStatus.Outdated ||
      pulledStatus === integratorStatus.Available
    ) {
      return `${classes.OutdatedStyle}`;
    } else {
      return "";
    }
  };

  const getBindingButtonStyle = () => {
    if (isPublished) {
      return `${classes.bindingBtnWhenPublish}`;
    } else {
      const neutralText = (pulledStatus !== integratorStatus.Latest && pulledStatus === integratorStatus.Outdated) ||
        pulledStatus === integratorStatus.NotAvailable;
      return `${classes.bindingBtnStyle} ${getPulledStatus()} ${neutralText ? classes.neutralTextColor : ''}`;
    }
  }

  const getBindingStyle = () => {
    if (isPublished) {
      return `${classes.bindingStyleWhenPublish}`;
    } else {
      const neutralText = (pulledStatus !== integratorStatus.Latest && pulledStatus === integratorStatus.Outdated) ||
        pulledStatus === integratorStatus.NotAvailable;
      return `${classes.bindingStyle} ${getPulledStatus()} ${neutralText ? classes.neutralTextColor : ''}`;
    }
  }

  const getBindingButtonTooltipTitle = () => {
    return nodeType === taskNodeTypes.integrator 
      ? null
      : <HvTypography>{boundFormulaValue}</HvTypography>

  }


  const renderCell = () => {
    if (data?.isFormulaGenerated) { 
      return (
        <FormulaCellRender 
          nodeType={nodeType}
          param={param}
          readOnly={readOnly}
          cellKey={cellKey}
          getBindingButtonStyle={getBindingButtonStyle}
          getBindingButtonTooltipTitle={getBindingButtonTooltipTitle}
          getBindingStyle={getBindingStyle}
          getEmptyBoundedValueStyle={getEmptyBoundedValueStyle}
        />
      ) 
    }
    if (data?.isBinding && !isSourceNodeUndefined) { 
      return (
        <BindingCellRender 
          param={param}
          cellKey={cellKey}
          displayEdit={true}
          nodeType={nodeType}
          readOnly={readOnly}
          getBindingButtonStyle={getBindingButtonStyle}
          getBindingStyle={getBindingStyle}
          getEmptyBoundedValueStyle={getEmptyBoundedValueStyle}
          handleBindingRightClick={handleBindingRightClick}
          anchorEl={anchorEl}
          setAnchorEl={setAnchorEl}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          onDeleteBindingHandler={onDeleteBindingHandler}
        />
      )
    }
    return (
      <InputCellRender
        readOnly={readOnly}
        param={param}
        column={column}
        cellKey={cellKey}
        paramIndex={paramIndex}
        columnIndex={columnIndex}
        nodeType={nodeType}
        pulledStatus={pulledStatus}
        handleBinidngBtnClick={handleBinidngBtnClick} 
        freeWidth={freeWidth}
      />
    );
  }

  return (
    // Using `clsx` to conditionally apply CSS classes so that `styles.tableColumnCell` is always applied.
    // If `data.errors` exists, `tableColumnCellError` is applied via the parent `GatorDataModel` using the `:has` pseudo-class.
    <div className={clsx(styles.tableColumnCell, data?.errors?.length ? "tableColumnCellError" : "")}>
      <div className={cellStyling()}>
        {renderCell()}
      </div>
      {openDataBindingDialog && (
        <DataBindingView
          setSourceNodeId={setSourceNodeId}
          sourceNodeId={sourceNodeId}
          openDataBindingDialog={openDataBindingDialog}
          setOpenDataBindingDialog={setOpenDataBindingDialog}
          unitValue={unitValue}
          setUnitValue={setUnitValue}
          bindingItemData={bindingItemData}
          setBindingItemData={setBindingItemData}
          sourceNodeName={sourceNodeName}
          setSourceNodeName={setSourceNodeName}
          title={currentParam?.sourceDisplayName}
          isAggregator={false}
          taskLabel={selectedTaskNodeDetails?.data?.label}
          boundDataCallBack={boundDataCallBack}
          valueType={currentParam?.value_type}
          aliasesData={inputMetaDataDetails}
          isVector={true}
        ></DataBindingView>
      )}
    </div>
  )
}

export default React.memo(GatorTableCell);

GatorTableCell.propTypes = {
  param: PropTypes.object,
  column: PropTypes.object,
  cellKey: PropTypes.string,
  paramIndex: PropTypes.number,
  columnIndex: PropTypes.number,
  nodeType: PropTypes.string,
  pulledStatus: PropTypes.string,
  readOnly: PropTypes.bool,
  freeWidth: PropTypes.bool
};