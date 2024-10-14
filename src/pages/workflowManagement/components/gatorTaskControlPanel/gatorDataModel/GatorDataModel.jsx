import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useGatorDataModel from "./useGatorDataModel";
import { ICONS } from "@assets/icons/icons";
import {
  HvTypography,
  HvTooltip,
  HvLabel,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { useDispatch } from "react-redux";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { updatevalues, setAggregatorPanelDirty } from "../store/gatorSlice";
import {
  MIN_CHAR_INPUT_LIMIT_DMT,
  EMPTY_VAL,
  SOURCENODEID,
  AGGREGATOR,
  DELETE_COLUMN,
  ARROWDOWN,
  ARROWUP
} from "@core/constants";

import {
  Caution,
  DropRightXS
} from "@hitachivantara/uikit-react-icons";
import PropTypes from "prop-types";
import {
  isSourceNodeAvailable,
  resolveAliases,
} from "../../vectorGenerator/vectorGeneratorUtil";
import { taskNodeTypes, integratorStatus } from "@core/enums";
import FormulasWindow from "@components/formulaDialog/FormulasWindow";
import LargeViewModal from "../dialog/LargeViewModal/LargeViewModal";
import { getParsedValues } from "../../../../../core/utilities/dataModelUtilities";
import DeleteIcon from "./DeleteIcon";
import { HvDropDownMenuWrapper, HvInputWrapper, HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";

function GatorDataModel(props) {
  const {
    handleBinidngBtnClick,
    openDataBindingDialog,
    setOpenDataBindingDialog,
    setUnitValue,
    unitValue,
    setBindingItemData,
    bindingItemData,
    setSourceNodeName,
    sourceNodeName,
    availableNodesForBinding,
    selectedTaskNodeDetails,
    boundDataCallBack,
    gatorData,
    gatorDataValues,
    hasBinding,
    inputMetaDataDetails,
    setTempGatorDataValue,
    boundedPathValue,
    handleBindingRightClick,
    handleBindNavigation,
    boundedValue,
    anchorEl,
    setAnchorEl,
    onDeleteBindingHandler,
    onEditBindingHandler,
    currentParam,
    aggregatorPanelStatus,
    isPublished,
    hasFormulaValue,
    bindedFormulaValue,
    openFormulaDialog,
    setOpenFormulaDialog,
    openFormulaWindow,
    isViewerRole,
    openLargeView,
    setOpenLargeView,
    saveGatorTableData,
    setSaveGatorTableData,
    tempGatorDataValue,
    onColumnClick,
    rowColAutoScroll,
    onDeleteRowData,
    autoBindClickHandler,
    setSourceNodeId,
    sourceNodeId,
  } = useGatorDataModel(props);

  const dispatch = useDispatch();
  let { isReadyOnly, tabelStatus, isDisabled, pulledStatus, nodeType } = props;
  const isEdit =
    tabelStatus === aggregatorPanelStatus.Draft || isReadyOnly || isPublished;
  const useStyles = makeStyles((theme) => ({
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
        border: isEdit
          ? "none"
          : `1px solid ${theme.hv.palette.atmosphere.atom4}`,
        height: "31px !important",
        marginTop: "0px !important",
        width: isEdit ? "132px" : "133px",
        cursor: isEdit ? "none" : "",
      },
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
    tableRow: {
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
      padding: 0,
      width: '243px',
      transform: "scale(0.97)"
    },
    tableRowError: {
      border: `1px solid ${theme.hv.palette.semantic.sema4}`,
      padding: 0,
    },
    tableCell: {
      display: "flex",
      width: 241,
      justifyContent:"end"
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
    cellBorder: {
      border: `1px solid ${theme.hv.palette.atmosphere.atom4}`,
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
    firstColumn: {
      textAlign: "left",
      minWidth: "120px",
      fontSize: "14px",
      position: "sticky",
      top: 0,
      left: 0,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      zIndex: 2,
      paddingLeft: 7,
    },
    inputOutputContainer: {
      marginTop: "5px",
      overflowX: "auto",
      height: "calc(100% - 52px)",
    },
    gatorTable: {
      borderSpacing: "7px",
      marginTop: -7,
      marginLeft: "auto",
      marginRight: "auto",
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
      color:
        (pulledStatus !== integratorStatus.Latest &&
          pulledStatus === integratorStatus.Outdated &&
          !isPublished) ||
        pulledStatus === integratorStatus.NotAvailable
          ? theme.hv.palette.accent.acce1
          : "",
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
      color: !isPublished && theme.hv.palette.accent.acce1,
      background: !isPublished && theme.hv.palette.semantic.sema8,
    },
    tooltipStyle: {
      maxHeight: 220,
      overflow: "auto !important",
      maxWidth: 450,
    },
    bindingStyle: {
      textDecoration: "none",
      fontSize: "small",
      maxWidth: "195px",
      textAlign: "right",
      display: "flex",
      paddingTop: "1px",
      justifyContent: "right",
      color:
        (pulledStatus !== integratorStatus.Latest &&
          pulledStatus === integratorStatus.Outdated &&
          !isPublished) ||
        pulledStatus === integratorStatus.NotAvailable
          ? theme.hv.palette.accent.acce1
          : "",
    },
    bindingStyleWhenPublish: {
      textDecoration: "none",
      fontSize: "small",
      textAlign: "right",
      width: "175px",
      display: "flex",
      paddingTop: "1px",
      justifyContent: "right",
      color: !isPublished && theme.hv.palette.accent.acce1,
      background: !isPublished && theme.hv.palette.semantic.sema8,
    },
    fontItalicStyle: {
      fontWeight: "bold",
      color: theme.hv.palette.atmosphere.atmo5,
    },
    fontAggItalicStyle: {
      fontStyle: "italic",
      textAlign: "center",
      paddingRight: 0,
      paddingLeft: 56,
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
    spanSpace: {
      width: "32px",
      height: "32px",
    },
    parameterDisplayName: {
      flex: "auto",
      display: "flex",
      alignItems: "center",
      "& .HvTypography-normalText": {
        width: "225px",
        fontSize: "14px",
        fontWeight: 400,
        letterSpacing: "0.36px",
        textOverflow: "ellipsis",
        paddingLeft: "7px",
      },
    },
    columnDisplayName: {
      fontSize: "14px",
      fontWeight: 600,
      lineHeight: "21px",
      letterSpacing: "0.36px",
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
    headerStyle: {
      position: "sticky",
      left: 0,
      zIndex: 1,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
    },
    columnTr: {
      position: "sticky",
      top: 0,
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      zIndex: 1,
      overflow: "auto",
    },
    bindingStyleIntegrator: {
      width: "100%",
      background: "none",
      paddingTop: 0,
      height: 32,
      maxWidth: "none",
    },
    inputEditIconStyle: {
      opacity: 0,
      transition: "opacity 0.2s ease",
      cursor: "pointer",
      "&:hover": {
        opacity: 1,
      },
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
    OutdatedStyle: {
      background: theme.hv.palette.semantic.sema20,
    },
    notAvailableStyle: {
      background: theme.hv.palette.semantic.sema7,
    },
    ColumnStyle: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    },
    FontColStyle: {
      color: theme.hv.palette.accent.acce3,
    },
    deleteColStyle: {
      "& .HvListItem-gutters": {
        display: "flex",
        alignItems: "center",
      },
      "& .HvListItem-startAdornment": {
        padding: "0px",
      },
    },
    deleteIcon: {
      width: "11rem",
      "& .HvListItem-disabled": {
        color: theme.hv.palette.atmosphere.atmo5,
        "& .HvTypography-selectedNavText ": {
          color: theme.hv.palette.atmosphere.atmo5,
        },
      },
      "& .HvListItem-gutters": {
        display: "flex",
        alignItems: "center",
      },
      "& .HvListItem-startAdornment": {
        padding: "0px",
      },
    },
    typoText:{
      flex:1
    },
    rightContents: {
      display:'flex',
      alignItems:'center'
    },
    autoBindIcon: {
      cursor:'pointer'
    },
    bindingBtn: {
      minWidth:'32px',
      padding:'0px',
      "&:hover": {
        background: theme.hv.palette.accent.acce7
      },
    }
  }));
  const classes = useStyles();
  const { t } = useTranslation();

  const getPulledStatus = (pulledStatus, isPublished) => {
    if (
      (props?.nodeType === AGGREGATOR[0] &&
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
  const cellStyling = (nodeType) => {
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
  const gatorDataValueErros = (gatorDataValues, cellData) => {
    return gatorDataValues !== null &&
    gatorDataValues[cellData]?.errors &&
    gatorDataValues[cellData]?.errors?.length
      ? classes.warningErrorStyle
      : classes.modelInputStyle
  }

  const inputStyling = (nodeType, gatorDataValues, cellData) => {
    switch (nodeType) {
      case taskNodeTypes.aggregator:
        if (isPublished) {
          return `${classes.modelInputStylePublished}`;
        } else {
          return `${gatorDataValueErros(gatorDataValues, cellData)}`;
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
          return `${gatorDataValueErros(gatorDataValues, cellData)}`;
        }
    }
  };
  const update = (value, param, column) => {
    setTempGatorDataValue((prevState) => {
      let v = prevState[`${column?.key}.${param?.key}`];
      return { ...v, value: value };
    });
    dispatch(setAggregatorPanelDirty(true));
  };

  const getToolTip = (errorMessages) => {
    return (
      <div>
        <div className={classes.headerStyles}>
          <Caution />
          <HvTypography variant="xsTitle">{t("DataValidation")}</HvTypography>
        </div>
        {errorMessages.map((e) => (
          <div className={classes.bodyStyles}>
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

  const getBoundedGatorValues = (cellDataValue) => {
    if (cellDataValue === EMPTY_VAL || cellDataValue === null) {
      return classes.fontItalicStyle;
    }
    return "";
  };

  const getResolvedValue = (value) => {
    let resolvedValue = value;
    if (value === "null") {
      resolvedValue = "";
    }
    return resolvedValue;
  };

  const getGatorDataValues = (gatorDataValues, cellData) => {
    let resolvedValue;
    if (gatorDataValues !== null) {
      resolvedValue = gatorDataValues[cellData]?.value;
    } else {
      resolvedValue = "";
    }
    return resolvedValue;
  };

  const parameters = gatorData.parameters;
  const getGatorTable = () => {
    const handleKeyDown = (event, paramIndex, columnIndex) => {
      if (event.key === ARROWDOWN ) {
        event.preventDefault();
      const nextRow = document.querySelector(
      `#cell_${paramIndex + 1}_${columnIndex} input`
            );
      if (nextRow) {
              nextRow.focus();
            }
          } else if (event.key === ARROWUP) {
      const prevRow = document.querySelector(
      `#cell_${paramIndex - 1}_${columnIndex} input`
            );
      if (prevRow) {
              prevRow.focus();
            }
          }
        };

    return (
      <table className={classes.gatorTable}>
        <thead>
          <tr>
            <th className={classes.firstColumn} id="ParametersBtn">{t("Parameters")}</th>
            {gatorData.columns &&
              gatorData.columns.map((column, index) => (
                <th key={column.id} className={classes.columnTr}>
                  <div className={classes.ColumnStyle}>
                    <div className={classes.typoText}>
                    <HvTypography
                      className={classes.columnDisplayName}
                      id={`${column.key}${"_"}${"columnName"}`}
                    >
                      {column.sourceDisplayName}
                    </HvTypography>
                    </div>
                    <div className={classes.rightContents}>
                    {nodeType !== taskNodeTypes.integrator && tabelStatus !== aggregatorPanelStatus.Draft && !isDisabled && !isPublished &&  !isViewerRole && (
                        <HvButtonWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                          variant="ghost"
                          onClick={() => autoBindClickHandler(column)}
                          className={classes.bindingBtn}
                        >
                          <img
                            alt=""
                            src={ICONS.AUTOBIND}
                            className={classes.autoBindIcon}
                          />
                        </HvButtonWrapper>
                      )}
                    
                    {tabelStatus !== aggregatorPanelStatus.Draft &&
                      !isDisabled &&
                      nodeType !== taskNodeTypes.integrator &&
                      !isPublished && !isViewerRole && (
                        <HvDropDownMenuWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                          id="col_dropdown"
                          keepOpened={false}
                          dataList={[
                            {
                              id: "deleteCol",
                              label: (
                                <HvTypography
                                  variant="selectedNavText"
                                  className={classes.FontColStyle}
                                >
                                  {DELETE_COLUMN}
                                </HvTypography>
                              ),
                              icon: <DeleteIcon color={"#CC0000"} />,
                            },
                          ]}
                          classes={{
                            menuList: classes.deleteColStyle,
                          }}
                          onContainerCreation={() => {}}
                          onClick={(e, item) => {
                            onColumnClick(column, item);
                          }}
                          disabled ={gatorData?.columns?.length <=1}
                        />
                      )}
                      </div>
                  </div>
                </th>
              ))}
          </tr>
        </thead>
        <tbody>
          {parameters &&
            parameters.map((param, paramIndex) => (
              <tr key={paramIndex}>
                <td className={classes.headerStyle}>
                  <div className={classes.parameterDisplayName}>
                    <HvTooltip
                      title={
                        <HvTypography>
                          {nodeType === taskNodeTypes.integrator &&
                          param?.targetDescription
                            ? param?.targetDescription
                            : param?.sourceDescription}
                        </HvTypography>
                      }
                      placement="top-start"
                    >
                      <HvTypography id={`${param.key}${"_"}${"parameter"}`}>
                        {nodeType === taskNodeTypes.integrator &&
                        param?.targetDisplayName
                          ? param.targetDisplayName
                          : param.sourceDisplayName}
                      </HvTypography>
                    </HvTooltip>
                    {tabelStatus !== aggregatorPanelStatus.Draft && !isDisabled && nodeType !== taskNodeTypes.integrator && !isPublished && !isViewerRole && (
                      <HvDropDownMenuWrapper {...AccessData.inputPanelAccess} accessType={AccessType.visibility}
                        id="row_dropdown"
                        keepOpened={false}
                        dataList={[
                          {
                            id: "deleteRow",
                            label: (
                              <HvTypography
                                variant="selectedNavText"
                                className={classes.FontColStyle}
                              >
                                {t("DeleteParameter")}
                              </HvTypography>
                            ),
                            icon: <DeleteIcon color={"#CC0000"} />,
                          },
                        ]}
                        classes={{
                          menuList: classes.deleteIcon,
                          container: classes.dropDownMenu,
                        }}
                        onContainerCreation={() => {}}
                        onClick={(e, item) => {
                          onDeleteRowData(param);
                        }}
                        disabled ={gatorData?.parameters?.length <=1}
                      />
                    )}
                  </div>
                </td>
                {gatorData.columns.map((column, index) => {
                  let cellData = `${column.key}.${param.key}`;
                  let sourceNodeId =
                    gatorDataValues !== null
                      ? resolveAliases(
                          gatorDataValues[cellData]?.value,
                          inputMetaDataDetails,
                          SOURCENODEID
                        )
                      : undefined;
                  let isSourceNodeUndefined = isSourceNodeAvailable(
                    sourceNodeId,
                    availableNodesForBinding
                  );
                  let resolvedValue =
                    gatorDataValues !== null
                      ? resolveAlias(
                          gatorDataValues[cellData]?.value,
                          inputMetaDataDetails?.aliases,
                          true
                        )
                      : null;
                  return (
                    <td
                      className={
                        gatorDataValues !== null &&
                        gatorDataValues[cellData]?.errors &&
                        gatorDataValues[cellData]?.errors?.length
                          ? classes.tableRowError
                          : classes.tableRow
                      }
                      key={index}
                      id={`cell_${paramIndex}_${index}`} 
                      onKeyDown={(event) => handleKeyDown(event, paramIndex, index)}                     
                    >
                      <div className={cellStyling(nodeType)}>
                        {gatorDataValues !== null &&
                        hasFormulaValue(gatorDataValues[cellData]) ? (
                          <>
                            <HvTooltip
                              className={
                                isPublished
                                  ? classes.bindingBtnWhenPublish
                                  : `${
                                      classes.bindingBtnStyle
                                    } ${getPulledStatus(
                                      pulledStatus,
                                      isPublished
                                    )}`
                              }
                              title={
                                nodeType === taskNodeTypes.integrator ? (
                                  ""
                                ) : (
                                  <HvTypography>
                                    {
                                      bindedFormulaValue(cellData)
                                        ?.expressionFormula
                                    }
                                  </HvTypography>
                                )
                              }
                            >
                              <HvTypography
                                variant="link"
                                onClick={() => {
                                  if (nodeType !== taskNodeTypes.integrator) {
                                    openFormulaWindow();
                                  }
                                }}
                              >
                                {nodeType === taskNodeTypes.integrator ? (
                                  ""
                                ) : (
                                  <img
                                    alt="formulaIcon"
                                    src={ICONS.FORMULAICON}
                                  />
                                )}
                              </HvTypography>
                            </HvTooltip>
                            <HvTooltip
                              title={
                                bindedFormulaValue(
                                  cellData
                                )?.expressionValue?.toString()?.length >
                                MIN_CHAR_INPUT_LIMIT_DMT ? (
                                  <HvTypography
                                    className={classes.tooltipStyle}
                                  >
                                    {
                                      bindedFormulaValue(cellData)
                                        ?.expressionValue
                                    }
                                  </HvTypography>
                                ) : (
                                  ""
                                )
                              }
                            >
                              <HvTypography
                                className={`${
                                  isPublished
                                    ? classes.bindingStyleWhenPublish
                                    : `${
                                        classes.bindingStyle
                                      } ${getPulledStatus(
                                        pulledStatus,
                                        isPublished
                                      )}`
                                }
                                                                ${getBoundedGatorValues(
                                                                  bindedFormulaValue(
                                                                    cellData
                                                                  )
                                                                    ?.expressionValue
                                                                )}`}
                              >
                                <HvOverflowTooltip
                                  open={false}
                                  className={classes.overflowTool}
                                  data={
                                    bindedFormulaValue(cellData)
                                      ?.expressionValue === null ? EMPTY_VAL :
                                      bindedFormulaValue(cellData)
                                      ?.expressionValue
                                  }
                                />
                                <HvLabel
                                  className={classes.bindingParam}
                                  label={
                                    <HvOverflowTooltip
                                      data={param.guiunit}
                                      placement="top"
                                    />
                                  }
                                ></HvLabel>
                              </HvTypography>
                            </HvTooltip>
                          </>
                        ) : gatorDataValues !== null &&
                          hasBinding(gatorDataValues[cellData]) &&
                          !isSourceNodeUndefined ? (
                          <>
                            {nodeType !== taskNodeTypes.integrator && (
                              <HvTooltip
                                className={
                                  isPublished
                                    ? classes.bindingBtnWhenPublish
                                    : `${
                                        classes.bindingBtnStyle
                                      } ${getPulledStatus(
                                        pulledStatus,
                                        isPublished
                                      )}`
                                }
                                title={
                                  <HvTypography
                                    className={classes.tooltipStyle}
                                  >
                                    {boundedPathValue(
                                      gatorDataValues[cellData]
                                    )}
                                  </HvTypography>
                                }
                              >
                                <HvTypography
                                  onClick={(e) => {
                                    handleBindNavigation(
                                      e,
                                      gatorDataValues[cellData]
                                    );
                                  }}
                                  onContextMenu={(event) => {
                                    if (
                                      tabelStatus !==
                                        aggregatorPanelStatus.Draft &&
                                      !isDisabled
                                    ) {
                                      handleBindingRightClick(
                                        event,
                                        gatorDataValues[cellData],
                                        cellData,
                                        param
                                      );
                                    }
                                  }}
                                >
                                  <img alt="binded-value" src={ICONS.AMPERSAND} />
                                </HvTypography>
                              </HvTooltip>
                            )}
                            <HvTooltip
                              title={
                                boundedValue(
                                  gatorDataValues[cellData]
                                )?.toString()?.length >
                                MIN_CHAR_INPUT_LIMIT_DMT ? (
                                  <HvTypography
                                    className={classes.tooltipStyle}
                                  >
                                    {boundedValue(gatorDataValues[cellData])}
                                  </HvTypography>
                                ) : (
                                  ""
                                )
                              }
                            >
                              <HvTypography
                                variant={
                                  nodeType !== taskNodeTypes.integrator &&
                                  "link"
                                }
                                className={`${
                                  gatorDataValues[cellData]?.errors?.length ===
                                  true
                                    ? classes.inputLinkStyle
                                    : isPublished
                                    ? classes.bindingStyleWhenPublish
                                    : `${
                                        classes.bindingStyle
                                      } ${getPulledStatus(
                                        pulledStatus,
                                        isPublished
                                      )}`
                                }
                                                                ${getBoundedGatorValues(
                                                                  boundedValue(
                                                                    gatorDataValues[
                                                                      cellData
                                                                    ]
                                                                  )
                                                                )}
                                                                ${
                                                                  nodeType ===
                                                                    taskNodeTypes.integrator &&
                                                                  classes.bindingStyleIntegrator
                                                                }
                                                                `}
                              >
                                <HvOverflowTooltip
                                  open={false}
                                  className={classes.overflowTool}
                                  data={boundedValue(gatorDataValues[cellData])}
                                />
                                <HvLabel
                                  className={classes.bindingParam}
                                  label={
                                    <HvOverflowTooltip
                                      data={param.guiunit}
                                      placement="top"
                                      className={classes.guiunitTooltip}
                                    />
                                  }
                                ></HvLabel>
                              </HvTypography>
                            </HvTooltip>
                          </>
                        ) : (
                          <>
                            <HvButtonWrapper {...AccessData.inputPanelAccess}
                              className={
                                pulledStatus === integratorStatus.Available
                                  ? classes.bindingButton
                                  : isPublished ||
                                    tabelStatus === aggregatorPanelStatus.Draft
                                  ? classes.bindingBtnPublish
                                  : classes.bindingButtonStyle
                              }
                              category="ghost"
                              startIcon={
                                isEdit ? "" : <img alt="" src={ICONS.BIND} />
                              }
                              onClick={() => {
                                if (
                                  nodeType !== taskNodeTypes.integrator &&
                                  !isDisabled
                                ) {
                                  handleBinidngBtnClick(column, param);
                                }
                              }}
                              disabled={isViewerRole}
                              tabIndex={-1}
                              readOnly={isEdit}
                            ></HvButtonWrapper>
                            {gatorDataValues !== null &&
                            gatorDataValues[cellData]?.errors &&
                            gatorDataValues[cellData]?.errors?.length ? (
                              <HvTooltip
                                title={getToolTip(
                                  gatorDataValues[cellData]?.errors
                                )}
                              >
                                <img src={ICONS.WARNINGTRIANGLE} />
                              </HvTooltip>
                            ) : (
                              <span
                                className={
                                  gatorDataValues !== null &&
                                  gatorDataValues[cellData]?.errors &&
                                  gatorDataValues[cellData]?.errors?.length
                                    ? classes.spanSpace
                                    : ""
                                }
                              ></span>
                            )}
                            <HvTooltip
                              title={
                                gatorDataValues !== null &&
                                gatorDataValues[cellData]?.value?.toString()
                                  ?.length > MIN_CHAR_INPUT_LIMIT_DMT && (
                                  <HvTypography
                                    className={classes.tooltipStyle}
                                  >
                                    {gatorDataValues !== null &&
                                    hasBinding(gatorDataValues[cellData])
                                      ? getResolvedValue(resolvedValue)
                                      : getGatorDataValues(
                                          gatorDataValues,
                                          cellData
                                        )}
                                  </HvTypography>
                                )
                              }
                              >
                              <HvInputWrapper {...AccessData.inputPanelAccess} accessType={AccessType.readOnly}
                                andAccess={isDisabled || isEdit}
                                value={
                                  tempGatorDataValue !== null &&
                                  hasBinding(tempGatorDataValue[cellData])
                                    ? resolvedValue === "null"
                                      ? ""
                                      : resolvedValue
                                    : tempGatorDataValue !== null
                                    ? tempGatorDataValue[cellData]?.value
                                    : ""
                                }
                                className={inputStyling(
                                  nodeType,
                                  gatorDataValues,
                                  cellData
                                )}
                                disableClear={true}
                                inputProps={{ autoComplete: "off" }}
                                onChange={(e) => {
                                  if (
                                    tabelStatus !== aggregatorPanelStatus.Draft
                                  ) {
                                    const value = e.target.value;
                                    update(value, param, column);
                                  }
                                }}
                                onBlur={(e) => {
                                  if (
                                    tabelStatus !== aggregatorPanelStatus.Draft
                                  ) {
                                    let parsedValue = e.target.value;
                                    parsedValue = getParsedValues(parsedValue);
                                    dispatch(
                                      updatevalues({
                                        value: parsedValue,
                                        param: param,
                                        column
                                      })
                                    );
                                  }
                                }}
                              />
                            </HvTooltip>
                            <HvLabel
                              id="parameterLabel"
                              label={
                                <HvOverflowTooltip
                                  data={param.guiunit}
                                  placement="top"
                                  className={classes.guiunitTooltip}
                                />
                              }
                              className={classes.labelParameter}
                            />

                            <DropRightXS
                              className={classes.inputEditIconStyle}
                              onClick={() => {
                                setOpenLargeView(true);
                                setSaveGatorTableData({ param, column });
                              }}
                            />
                          </>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className={classes.inputOutputContainer} id="inputOutput" ref={rowColAutoScroll}>
      <style>
        {`
            #inputOutput::-webkit-scrollbar-track{
            margin-top: 1.9rem;
            margin-left: 14.5rem;
            }`}
      </style>
      {getGatorTable()}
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
      <EditDataBindingPopup
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        onEdit={onEditBindingHandler}
        onDelete={onDeleteBindingHandler}
      />
      {openFormulaDialog && (
        <FormulasWindow
          formulaWindowDisplay={openFormulaDialog}
          updateFormulaWindowDisplay={setOpenFormulaDialog}
          metaData={inputMetaDataDetails}
          tabelStatus={props.tabelStatus}
        ></FormulasWindow>
      )}
      {openLargeView && (
        <LargeViewModal
          openLargeView={openLargeView}
          setOpenLargeView={setOpenLargeView}
          saveGatorTableData={saveGatorTableData}
          value={tempGatorDataValue}
          tabelStatus={props.tabelStatus}
          nodeType={props.nodeType}
          inputMetaDataDetails={inputMetaDataDetails}
        />
      )}
    </div>
  );
}

GatorDataModel.propTypes = {
  isReadyOnly: PropTypes.bool,
  isDisabled: PropTypes.bool,
  tabelStatus: PropTypes.string,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
};
export default React.memo(GatorDataModel);
