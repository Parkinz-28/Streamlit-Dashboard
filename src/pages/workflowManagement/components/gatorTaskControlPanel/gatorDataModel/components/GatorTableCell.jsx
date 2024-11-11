import React, { useCallback, useState } from 'react';
import { useTranslation} from 'react-i18next';
import { makeStyles } from '@mui/styles';
import { taskNodeTypes, integratorStatus } from "@core/enums";
import { useSelector, useDispatch } from 'react-redux';
import { ICONS } from "@assets/icons/icons";
import {
  MIN_CHAR_INPUT_LIMIT_DMT,
  EMPTY_VAL,
  SOURCENODEID,
  AGGREGATOR,
  ARROWDOWN,
  ARROWUP
} from "@core/constants";
import { resolveAlias, isSourceNodeAvailable, resolveAliases } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { updatevalues } from "../../store/gatorSlice";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import {
  Caution,
  DropRightXS
} from "@hitachivantara/uikit-react-icons";
import { HvButtonWrapper, HvInputWrapper } from "@core/controls/Wrappers";
import {
  HvTypography,
  HvTooltip,
  HvLabel,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import { AccessData, AccessType } from "@core/controlAccessIds";
import LargeViewModal from "../../dialog/LargeViewModal/LargeViewModal";
import PropTypes from "prop-types";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import { getAliasesData } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { convertBindingValueToString } from "@core/utilities/misc";
import useSelectorRef from "@core/utilities/useSelectorRef";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { useSearchParams } from 'react-router-dom';
import { setSelectedNodeDetails,setControlPanelDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
import { setAggregatorPanelDirty } from "@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice";

const useStyles = makeStyles((theme) => ({
  tableRow: {
    border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
    padding: 0,
    width: '243px'
  },
  tableRowError: {
    border: `1px solid ${theme.hv.palette.semantic.sema4}`,
    padding: 0,
  },
  tableCell: {
    display: "flex",
    width: 241,
    justifyContent: "end"
  },
  tableCellPublished: {
    display: "flex",
    color: theme.hv.palette.accent.acce1,
    background: theme.hv.palette.semantic.sema8,
    "& .HvButton-ghostDisabled": {
      color: theme.hv.palette.accent.acce1,
      pointerEvents: "none",
    },
  },
  tableCellOutdated: {
    display: "flex",
    color: theme.hv.palette.accent.acce1,
    background: theme.hv.palette.semantic.sema20,
  },
  warningErrorStyle: {
    width: 101,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "& .HvBaseInput-inputRoot:hover": {
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      height: "31px !important",
      marginTop: "0px !important",
      width: 100,
    },
  },
  modelInputStyle: {
    width: 134,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "& .HvBaseInput-inputRootFocused": {
        boxShadow: `0 0 0 1px ${theme.hv.viz.palette.categorical.cviz16}, 0 0 0 2px rgba(29,155,209,.3)`,
      },
    "& .HvBaseInput-inputRoot:hover": {
      border: "none",
      height: "31px !important",
      marginTop: "0px !important",
      width: "132px",
      cursor: "default",
    },
    "&.editable .HvBaseInput-inputRoot:hover": {
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      width: "133px",
      cursor: "auto"
    }
  },
  modelInputStylePublished: {
    width: 150,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
      "-webkit-text-fill-color": theme.hv.palette.accent.acce1,
      background: theme.hv.palette.semantic.sema8,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        backgroundColor: theme.hv.palette.semantic.sema8,
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  },
  modelInputStyleOutdatedDataInt: {
    width: 150,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
      "-webkit-text-fill-color": theme.hv.palette.accent.acce1,
      background: theme.hv.palette.semantic.sema20,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        backgroundColor: theme.hv.palette.semantic.sema20,
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  },
  bindingBtnStyle: {
    textDecoration: "none",
    height: 33,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    paddingLeft: 11,
    fontSize: "large",
    flex: "auto",
    paddingRight: 23,
  },
  bindingBtnWhenPublish: {
    textDecoration: "none",
    height: 32,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    paddingLeft: 11,
    fontSize: "small",
    flex: "auto",
    paddingRight: 23,
  },
  bindingStyle: {
    textDecoration: "none",
    fontSize: "small",
    maxWidth: "195px",
    textAlign: "right",
    display: "flex",
    paddingTop: "1px",
    justifyContent: "right",
  },
  bindingStyleWhenPublish: {
    textDecoration: "none",
    fontSize: "small",
    textAlign: "right",
    width: "175px",
    display: "flex",
    paddingTop: "1px",
    justifyContent: "right",
  },
  neutralTextColor: {
    color: theme.hv.palette.accent.acce1
  },
  overflowTool: {
    marginTop: "7px",
    width: 100,
    marginRight: 5,
    marginLeft: 5,
    fontSize: "12px",
    lineHeight: "16px",
    fontWeight: "bolder",
  },
  bindingParam: {
    alignItems: "center",
    fontWeight: 400,
    display: "flex",
    fontStyle: "normal",
    width: "max-content",
    minWidth: 57,
    marginRight: "5px",
    /*
    The below number is calculated by assuming 0.6em as average character width * 4 characters.
    4 characters is a good number to make most of the gui units to display in a nice way.
    */
    maxWidth: "2.4em",
    justifyContent: "left",
    overflow: "hidden",
    textOverflow: "ellipsis",
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    flex: "auto",
    alignSelf: "stretch",
  },
  tooltipStyle: {
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450,
  },
  headerStyles: {
    display: "flex",
    alignItems: "center",
    paddingBottom: "10px",
  },
  bodyStyles: {
    border: `1px solid ${theme.hv.palette.accent.acce3}`,
    display: "flex",
    marginBottom: "5px",
  },
  bodyTextStyles: {
    color: theme.hv.palette.accent.acce3,
    padding: "5px",
  },
  bindingButton: {
    minWidth: "45px",
    " &.HvButton-ghost": {
      color: theme.hv.palette.atmosphere.atom4,
      backgroundColor: theme.hv.palette.semantic.sema20,
    },
  },
  bindingButtonStyle: {
    minWidth: "45px",
  },
  bindingBtnPublish: {
    minWidth: "45px",
    pointerEvents: "none",
  },
  labelParameter: {
    fontSize: "12px",
    fontWeight: 400,
    width: "max-content",
    /*
    The below number is calculated by assuming 0.6em as average character width * 4 characters.
    4 characters is a good number to make most of the gui units to display in a nice way.
    */
    maxWidth: "2.4em",
    overflow: "hidden",
    textOverflow: "ellipsis",
    justifyContent: "left",
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    alignItems: "center",
    display: "flex",
    flex: "auto",
  },
  guiunitTooltip: {
    textAlign: "center"
  },
  inputEditIconStyle: {
    opacity: 0,
    transition: "opacity 0.2s ease",
    cursor: "pointer",
    "&:hover": {
      opacity: 1,
    },
  },
  fontItalicStyle: {
    fontWeight: "bold",
    color: theme.hv.palette.atmosphere.atmo5,
  },
  notAvailableStyle: {
    background: theme.hv.palette.semantic.sema7,
  },
  bindingStyleIntegrator: {
    width: "100%",
    background: "none",
    paddingTop: 0,
    height: 32,
    maxWidth: "none",
  },
  OutdatedStyle: {
    background: theme.hv.palette.semantic.sema20,
  },
}));

function GatorTableCell({ 
  param,
  column,
  cellKey, 
  paramIndex, 
  columnIndex, 
  nodeType, 
  pulledStatus,
  handleBindingRightClick,
  readOnly,
  handleBinidngBtnClick,
}) {

  const { t } = useTranslation();

  const classes = useStyles();
  const dispatch = useDispatch();
  const { displayDefaultConfirmation } = useConfirmationService();
  const [openLargeView, setOpenLargeView] = useState(false);
  const [openFormulaDialog, setOpenFormulaDialog] = useState(false);
  const [, setSearchParams] = useSearchParams();


  const boundFormulaValue = useSelector((state) => 
    state.gatorStore?.InputMetadata?.formulas?.parameters?.find((parameter) => parameter?.expressionPath === cellKey)?.expressionValue
  );
  const data = useSelector((state) => state.gatorStore.gatorDataValues ? state.gatorStore.gatorDataValues[cellKey] : null);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode.nodeDetails);
  const workSpaceNodes = useSelector((state) => state.workspaceStore.canvas.workSpace.Nodes);
  const availableNodesForBinding = workSpaceNodes?.filter((e) => e?.id !== selectedTaskNodeDetails?.id);

  const isAggregatorPanelDirtyRef = useSelectorRef((state) => state.gatorStore.IsAggreInputDirty);

  const sourceNodeId = resolveAliases(data?.value, inputMetaDataDetails, SOURCENODEID);
  const isSourceNodeUndefined = isSourceNodeAvailable(sourceNodeId, availableNodesForBinding);
  const resolvedValue = resolveAlias(data?.value, inputMetaDataDetails?.aliases, true);

    //get source node path 
  const sourceNodeDetails = (item) => {
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    const result = workSpaceNodes?.find((data) => {
        return data?.id == aliaseData?.sourceNodeId;
    });
    return result;
  };

  //get the completed bounded path
  const boundedPath = (item) => {
    const result = sourceNodeDetails(item);
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);

    const value = convertBindingValueToString(aliaseData?.sourceValue);
    const hasValue = value === EMPTY_VAL ? "" : aliaseData?.sourceUnit
    const displayName = aliaseData?.name || 
    (aliaseData?.columnSourceDisplayName !== NULL && aliaseData?.columnSourceDisplayName ? aliaseData.columnSourceDisplayName : '') + 
    (aliaseData?.sourceParamDisplayName ? (aliaseData?.columnSourceDisplayName !== NULL ? `.${aliaseData.sourceParamDisplayName}` : aliaseData.sourceParamDisplayName) : '');
    return `${result?.data?.label}.${displayName}(${value} ${hasValue})`;
  };

  //get bounded values
  const boundedValue = (item) => {
    if (item?.isVectorGenerated) {
        return item?.value;
    }
    let outPut;
    const aliaseData = getAliasesData(item?.value, inputMetaDataDetails);
    outPut = convertBindingValueToString(aliaseData?.sourceValue);
    return outPut;
  };

  const handleBindButtonNavigation = (selectedNodeData) => {
    setSearchParams({
        expand: selectedNodeData?.data?.label?.toLowerCase(),
        id: selectedNodeData?.data?.id
    });
    dispatch(setSelectedNodeDetails(selectedNodeData));
    dispatch(setAggregatorPanelDirty(false));
    dispatch(setControlPanelDirty(false));
  };

  const handleBindValueNavigation = (e, item) => {
      const selectedNodeData = sourceNodeDetails(item);

      if (isAggregatorPanelDirtyRef.current) {
          displayDefaultConfirmation({
              message: "AggregatorDirtyWarningMsg",
              onSubmitCallBackFn: () => handleBindButtonNavigation(selectedNodeData)
          });
      } else {
        handleBindButtonNavigation(selectedNodeData);
      }
  };

  /*
  * handle keydown event, change focus to input field of prev / next row
  */
  const handleKeyDown = useCallback((event) => {
    if (event.key === ARROWDOWN ) {
      event.preventDefault();
      const nextRow = document.querySelector(`#cell_${paramIndex + 1}_${columnIndex} input`);
      if (nextRow) {
        nextRow.focus();
      }
    } else if (event.key === ARROWUP) {
      event.preventDefault();
      const prevRow = document.querySelector(`#cell_${paramIndex - 1}_${columnIndex} input`);
      if (prevRow) {
        prevRow.focus();
      }
    }
  });

  /*
  * helper fn to assign the correct styling to the cell based on the node type
  */
  const cellStyling = () => {
    switch (nodeType) {
      case taskNodeTypes.aggregator:
        if (isPublished) {
          return `${classes.tableCellPublished}`;
        } else {
          return `${classes.tableCell}`;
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
          return `${classes.tableCell}`;
        }
    }
  };

  /*
  * helper fn to assign the correct styling to the cell based on the node type
  */
  const inputStyling = () => {
    switch (nodeType) {
      case taskNodeTypes.aggregator:
        if (isPublished) {
          return `${classes.modelInputStylePublished}`;
        } else {
          return `${gatorDataValueErrorsStyle()}`;
        }
      case taskNodeTypes.integrator:
        if (
          pulledStatus === integratorStatus.Available ||
          pulledStatus === integratorStatus.Outdated
        ) {
          return `${classes.modelInputStyleOutdatedDataInt}`;
        } else if (pulledStatus === integratorStatus.Latest) {
          return `${classes.modelInputStylePublished}`;
        } else {
          return `${gatorDataValueErrorsStyle()}`;
        }
    }
  };

  const getEmptyBoundedValueStyle = (value) => {
    return (value === EMPTY_VAL || value === null) ? classes.fontItalicStyle : '';
  };

  const gatorDataValueErrorsStyle = () => {
    return data?.errors?.length ? classes.warningErrorStyle : `${classes.modelInputStyle} ${!readOnly && 'editable'}`;
  }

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

  const getBindingButtonForInputStyle = () => {
    if (pulledStatus === integratorStatus.Available) { return classes.bindingButton; }
    return readOnly ? classes.bindingBtnPublish : classes.bindingButtonStyle;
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

  const getErrorsTooltip = (errorMessages) => {
    return (
      <div>
        <div className={classes.headerStyles}>
          <Caution />
          <HvTypography variant="xsTitle">{t("DataValidation")}</HvTypography>
        </div>
        {errorMessages.map((e) => (
          <div key={e} className={classes.bodyStyles}>
            <HvTypography
              className= {classes.bodyTextStyles}
            >
              {e}
            </HvTypography>
          </div>
        ))}
      </div>
    );
  };

  const getResolvedValue = (value) => {
    if (value === 'null') {
      return '';
    }
    return value;
  };

  const renderFormulaCell = () => (
    <>
      <HvTooltip
        className={getBindingButtonStyle()}
        title={getBindingButtonTooltipTitle()}
      >
        <HvTypography
          variant="link"
          onClick={() => {
            if (nodeType !== taskNodeTypes.integrator) {
              setOpenFormulaDialog(true);
            }
          }}
        >
          {nodeType === taskNodeTypes.integrator ? "" : (
            <img alt="formulaIcon" src={ICONS.FORMULAICON} />
          )}
        </HvTypography>
      </HvTooltip>
      <HvTooltip
        title={
          boundFormulaValue?.toString().length >
          MIN_CHAR_INPUT_LIMIT_DMT ? (
            <HvTypography className={classes.tooltipStyle}>
              {boundFormulaValue}
            </HvTypography>
          ) : ""
        }
      >
        <HvTypography className={`${getBindingStyle()} ${getEmptyBoundedValueStyle(boundFormulaValue)}`}>
          <HvOverflowTooltip
            open={false}
            className={classes.overflowTool}
            data={boundFormulaValue === null ? EMPTY_VAL : boundFormulaValue}
          />
          <HvLabel
            className={classes.bindingParam}
            label={
              <HvOverflowTooltip data={param.guiunit} placement="top" />
            }
          />
        </HvTypography>
      </HvTooltip>
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={inputMetaDataDetails}
          readOnly={readOnly}
        ></FormulasWindow>
      )}
    </>
  );

  const renderBindingCell = () => (
    <>
      {nodeType !== taskNodeTypes.integrator && (
        <HvTooltip
          className={getBindingButtonStyle()}
          title={
            <HvTypography className={classes.tooltipStyle}>
              {boundedPath(data)}
            </HvTypography>
          }
        >
          <HvTypography
            onClick={(e) => handleBindValueNavigation(e, data)}
            onContextMenu={(event) => {
              if (!readOnly) {
                handleBindingRightClick(event, data, cellKey, param);
              }
            }}
          >
            <img alt="binded-value" src={ICONS.AMPERSAND} />
          </HvTypography>
        </HvTooltip>
      )}
      <HvTooltip
        title={
          boundedValue(data)?.toString().length >
          MIN_CHAR_INPUT_LIMIT_DMT ? (
            <HvTypography className={classes.tooltipStyle}>
              {boundedValue(data)}
            </HvTypography>
          ) : ""
        }
      >
        <HvTypography
          variant={nodeType !== taskNodeTypes.integrator && "link"}
          className={`
            ${getBindingStyle()}
            ${getEmptyBoundedValueStyle(boundedValue(data))}
            ${nodeType === taskNodeTypes.integrator && classes.bindingStyleIntegrator}
          `}
        >
          <HvOverflowTooltip
            open={false}
            className={classes.overflowTool}
            data={boundedValue(data)}
          />
          <HvLabel
            className={classes.bindingParam}
            label={
              <HvOverflowTooltip data={param.guiunit} placement="top" className={classes.guiunitTooltip}/>
            }
          ></HvLabel>
        </HvTypography>
      </HvTooltip>
    </>
  );

  const renderInputCell = () => (
    <>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        className={getBindingButtonForInputStyle()}
        category="ghost"
        startIcon={readOnly ? "" : <img alt="" src={ICONS.BIND} />}
        onClick={() => handleBinidngBtnClick(column, param)}
        disabled={readOnly}
        tabIndex={-1}
      />
      {data?.errors?.length && (
        <HvTooltip title={getErrorsTooltip(data.errors)}>
          <img alt="warning" src={ICONS.WARNINGTRIANGLE} />
        </HvTooltip>
      )}
      <HvTooltip
        title={
          data?.value?.toString()?.length > MIN_CHAR_INPUT_LIMIT_DMT && (
            <HvTypography className={classes.tooltipStyle}>
              {data?.isBinding
                ? getResolvedValue(resolvedValue)
                : (data?.value || '')
              }
            </HvTypography>
          )
        }
      >
        <HvInputWrapper 
          {...AccessData.inputPanelAccess} 
          accessType={AccessType.readOnly}
          andAccess={readOnly}
          value={data?.isBinding ? getResolvedValue(resolvedValue) : data?.value}
          className={inputStyling()}
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          onChange={(e) => {
            dispatch(updatevalues({value: e.target.value, param, column, skipValidation: true}));
          }}
          onBlur={(e) => {
            const parsedValue = getParsedValues(e.target.value);
            dispatch(updatevalues({value: parsedValue, param, column}));
          }}
          readOnly={readOnly}
          onKeyDown={handleKeyDown}
        />
      </HvTooltip>
      <HvLabel
        id="parameterLabel"
        label={
          <HvOverflowTooltip data={param.guiunit} placement="top" className={classes.guiunitTooltip}/>
        }
        className={classes.labelParameter}
      />

      <DropRightXS
        className={classes.inputEditIconStyle}
        onClick={() => setOpenLargeView(true)}
      />
    </>
  );

  const renderCell = () => {
    if (data?.isFormulaGenerated) { return renderFormulaCell(); }
    if (data?.isBinding && !isSourceNodeUndefined) { return renderBindingCell(); }
    return renderInputCell();
  }

  return (
    <td
      className={data?.errors?.length ? classes.tableRowError : classes.tableRow}
      id={`cell_${paramIndex}_${columnIndex}`}
    >
      <div className={cellStyling()}>
        {renderCell()}
      </div>
      {openLargeView && (
        <LargeViewModal
          openLargeView={openLargeView}
          setOpenLargeView={setOpenLargeView}
          saveGatorTableData={{ param, column }}
          readOnly={readOnly}
        />
      )}
    </td>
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
  isPublished: PropTypes.bool,
  pulledStatus: PropTypes.string,
  setOpenFormulaDialog: PropTypes.func,
  boundedPath: PropTypes.func,
  handleBindValueNavigation: PropTypes.func,
  handleBindingRightClick: PropTypes.func,
  boundedValue: PropTypes.func,
  readOnly: PropTypes.bool,
  handleBinidngBtnClick: PropTypes.func,
  availableNodesForBinding: PropTypes.array
};