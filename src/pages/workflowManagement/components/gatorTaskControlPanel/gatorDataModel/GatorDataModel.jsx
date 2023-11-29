import React, { useState } from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useGatorDataModel from "./useGatorDataModel";
import { ICONS } from "@assets/icons/icons";
import {
    HvTypography,
    HvButton,
    HvContainer,
    HvPanel,
    HvTooltip,
    HvInput,
    HvLabel,
    HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import DataBindingView from "@components/dataModel/dataBinding/DataBindingView";
import EditDataBindingPopup from "@components/dataModel/dataBinding/EditDataBindingPopup";
import { useDispatch, useSelector } from "react-redux";
import { resolveAlias } from "@pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { updatevalues, setGatorValuesData } from "../store/gatorSlice";
import {
    AMPERSAND,
    MIN_CHAR_INPUT_LIMIT_DMT,
    EMPTY_VAL,
    AGGREGATOR,
    INTEGRATOR,
} from "@core/constants";

import { replaceNulltoItalic } from "@core/utilities/dataModelUtilities";
import { Caution } from "@hitachivantara/uikit-react-icons";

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
        workSpaceId,
        selectedTaskNodeDetails,
        boundDataCallBack,
        gatorData,
        gatorDataValues,
        hasBinding,
        tempText,
        inputMetaDataDetails,
        setTempText,
        boundedPathValue,
        handleBindingRightClick,
        handleBindNavigation,
        boundedValue,
        anchorEl, setAnchorEl,
        onDeleteBindingHandler,
        onEditBindingHandler
    } = useGatorDataModel(props);

    const dispatch = useDispatch();

    const useStyles = makeStyles((theme) => ({
        modelInputStyle: {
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
                height: "5px",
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
            // "&:hover ": {
            //     "& $inputEditIconStyle": {
            //         visibility: "visible",
            //     },
            // },
            "& .HvBaseInput-readOnly": {
                "& .HvBaseInput-inputRootFocused": {
                    boxShadow: "none",
                    outline: "none",
                },
            },
        },
        bindingButton: {
            minWidth: "45px"
        },
        tableRow: {
            border: "1px solid #CCCED0",
            padding: 0
        },
        tableCell: {
            display: "flex",
        },
        cellBorder: {
            border: "1px solid #CCCED0",
        },
        labelParameter: {
            margin: "8px 15px"
        },
        firstColumn: {
            textAlign: "left",
            minWidth: "120px"
        },
        inputOutputContainer: {
            marginTop: "5px"
        },
        gatorTable: {
            borderSpacing: "7px"
        },
        bindingBtnStyle: {
            textDecoration: "none",
            height: 32,
            display: "flex",
            alignContent: "center",
            flexWrap: "wrap",
            paddingLeft: 11,
            fontSize: "small",
            flex: "auto",
            paddingRight: 23,
            color: "#414141",
            background: theme.hv.palette.semantic.sema8,
        },
        tooltipStyle: {
            maxHeight: 220,
            overflow: "auto !important",
            maxWidth: 450
        },
        bindingStyle: {
            textDecoration: "none",
            paddingRight: 35,
            fontSize: "small",
            textAlign: "right",
            width: 150,
            color: "#414141",
            background: theme.hv.palette.semantic.sema8,
        },
        fontItalicStyle: {
            fontStyle: "italic"
        },
        fontAggItalicStyle: {
            fontStyle: "italic",
            textAlign: "center",
            paddingRight: 0,
            paddingLeft: 56
        },
        overflowTool: {
            marginTop: "7px"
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
    }));
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();

    const update = (value, param, column) => {
        setTempText((prevState) => {
            let v = prevState[`${column}-${param}`];
            return { ...v, value: value };
        });
    }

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
                            style={{ color: "#CC0000" }}
                            className={classes.bodyTextStyles}
                        >
                            {e}
                        </HvTypography>
                    </div>
                ))}
            </div>
        );
    };

    const parameters = Object.entries(gatorData.parameters);
    const getGatorTable = () => {
        return (
            <table className={classes.gatorTable}>
                <thead>
                    <tr>
                        <th className={classes.firstColumn}>{"Parameters"}</th>
                        {gatorData.columns.map((column, index) => (
                            <th key={index}>{column.displayName}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {parameters.map((param, paramIndex) => (
                        <tr key={paramIndex}>
                            <td >{param[0]}</td>
                            {
                                gatorData.columns.map((column, index) => {
                                    let cellData = `${column.key}-${param[0]}`;
                                    return (
                                        <td className={classes.tableRow} key={index}>
                                            <div className={classes.tableCell}>
                                                {gatorDataValues[cellData]?.errors && gatorDataValues[cellData]?.errors?.length &&
                                                    <HvTooltip title={getToolTip(gatorDataValues[cellData]?.errors)}>
                                                        <img src={ICONS.WARNINGTRIANGLE} />
                                                    </HvTooltip>}

                                                {hasBinding(gatorDataValues[cellData]) ?
                                                    <>
                                                        <HvTooltip
                                                            className={`${classes.bindingBtnStyle}`}
                                                            title={

                                                                <HvTypography className={classes.tooltipStyle}  >{boundedPathValue(gatorDataValues[cellData])}</HvTypography>
                                                            }
                                                        >
                                                            <HvTypography
                                                                variant="link"
                                                                onClick={(e) => {
                                                                    
                                                                    handleBindNavigation(e, gatorDataValues[cellData]);
                                                                }}
                                                                onContextMenu={(event) => {
                                                                    if (true) {
                                                                        handleBindingRightClick(event, gatorDataValues[cellData]);
                                                                    }
                                                                }}
                                                            >
                                                                {AMPERSAND}
                                                            </HvTypography>
                                                        </HvTooltip>
                                                        <HvTooltip
                                                            title={
                                                                boundedValue(gatorDataValues[cellData])?.toString()?.length >
                                                                    MIN_CHAR_INPUT_LIMIT_DMT ? (
                                                                    <HvTypography className={classes.tooltipStyle}>
                                                                        {boundedValue(gatorDataValues[cellData])}
                                                                    </HvTypography>
                                                                ) : (
                                                                    ""
                                                                )
                                                            }
                                                        >
                                                            <HvTypography
                                                                variant="link"
                                                                className={`${(gatorDataValues[cellData]?.errors?.length) === true ? classes.inputLinkStyle : classes.bindingStyle}
                                                            ${selectedTaskNodeDetails?.type === INTEGRATOR[0] ? classes.bindingStyleInt : ""}
                                                            ${boundedValue(gatorDataValues[cellData]) === EMPTY_VAL && !selectedTaskNodeDetails?.type === AGGREGATOR[0] ? classes.fontItalicStyle : boundedValue(gatorDataValues[cellData]) === EMPTY_VAL && selectedTaskNodeDetails?.type === AGGREGATOR[0] ? classes.fontAggItalicStyle : boundedValue(gatorDataValues[cellData]) === EMPTY_VAL ? classes.fontItalicStyle : ""}`}
                                                            >
                                                                <HvOverflowTooltip
                                                                    open={false}
                                                                    className={classes.overflowTool}
                                                                    data={boundedValue(gatorDataValues[cellData])}
                                                                />
                                                            </HvTypography>
                                                        </HvTooltip>
                                                    </>
                                                    : (
                                                        <>
                                                            <HvButton
                                                                className={classes.bindingButton}
                                                                style={{ padding: 0 }}
                                                                category="ghost"
                                                                startIcon={<img alt="" src={ICONS.BIND} />}
                                                                onClick={() => {
                                                                    handleBinidngBtnClick(column, param[0]);
                                                                }}
                                                                readOnly={props.isReadyOnly}
                                                            ></HvButton>
                                                            <HvInput
                                                                value={hasBinding(gatorDataValues[cellData]) ? resolveAlias(gatorDataValues[cellData]?.value,
                                                                    inputMetaDataDetails?.aliases,
                                                                    true) : tempText[cellData]?.value}
                                                                className={classes.modelInputStyle}
                                                                disableClear={true}
                                                                onChange={(e) => {
                                                                    const value = e.target.value;
                                                                    update(value, param[0], column);
                                                                }}
                                                                readOnly={props.isReadyOnly}
                                                                onBlur={(e) => {
                                                                    const value = e.target.value;
                                                                    dispatch(updatevalues({ value, param: param, column }));
                                                                }}
                                                            />
                                                            <HvLabel
                                                                 readOnly={props.isReadyOnly}
                                                                id="parameterLabel"
                                                                label={gatorDataValues[cellData]?.guiunit}
                                                                className={classes.labelParameter}
                                                            />
                                                        </>)}

                                            </div>
                                        </td>
                                    )
                                })
                            }
                        </tr>
                    ))}
                </tbody>
            </table >
        )
    }


    return (
        <div className={classes.inputOutputContainer}>
            {getGatorTable()}
            {openDataBindingDialog && (
                <DataBindingView
                    openDataBindingDialog={openDataBindingDialog}
                    setOpenDataBindingDialog={setOpenDataBindingDialog}
                    unitValue={unitValue}
                    setUnitValue={setUnitValue}
                    bindingItemData={bindingItemData}
                    setBindingItemData={setBindingItemData}
                    sourceNodeName={sourceNodeName}
                    setSourceNodeName={setSourceNodeName}
                    nodes={availableNodesForBinding}
                    workspaceId={workSpaceId}
                    dataBindingNodes={availableNodesForBinding}
                    // title={parameterDetails?.displayName}
                    isAggrigator={false}
                    isMMT={false}
                    taskLabel={selectedTaskNodeDetails?.data?.label}
                    targetTaskId={selectedTaskNodeDetails?.data?.taskId}
                    boundDataCallBack={boundDataCallBack}
                ></DataBindingView>
            )}
            <EditDataBindingPopup
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                id="popper"
                bindingItemData={bindingItemData}
                setOpenDataBindingDialog={setOpenDataBindingDialog}
                modelData={props.modelData}
                inputMetaData={props.inputMetaData}
                setUnitValue={setUnitValue}
                onEdit={onEditBindingHandler}
                onDelete={onDeleteBindingHandler}
                taskLabel={selectedTaskNodeDetails?.data?.label}
            />
        </div>
    );
}

export default React.memo(GatorDataModel);
