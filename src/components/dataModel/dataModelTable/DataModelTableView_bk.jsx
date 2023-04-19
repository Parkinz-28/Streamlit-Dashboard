import React from "react";
import { HvTable, HvTableBody, HvTableCell, useHvData, HvTableRow, useHvTableSticky } from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import PropTypes from "prop-types";
import useDataModelTable from "./useDataModelTable";
import DataBindingView from "../dataBinding/DataBindingView";
import SnackBarView from "../../snackBar/SnackBarView";
import EditDataBindingPopup from "../dataBinding/EditDataBindingPopup";

const useStyles = makeStyles((theme) => ({
    rightBase: { display: "flex", justifyContent: 'flex-end', height: "32px", alignItems: 'center' },
    tableRowStyles: {
        "& .HvTableCell-variantCheckbox": {
            borderRight: "none",
        },
        "&:hover": {
            "& $actionsDropdown": {
                visibility: "visible",
            },
        },
        "&[data-error='true']": {
            background: theme.hv.palette.semantic.sema9,
            "& .HvBaseDropdown-header": {
                backgroundColor: theme.hv.palette.semantic.sema9,
            },
            "& .HvBaseInput-inputRoot": {
                backgroundColor: theme.hv.palette.semantic.sema9,
            }
        }
    },
    singleDropDown:{
        width: 221,
        "& .HvBaseDropdown-header": {
            border: "none",
            height: "32px",
            borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
        },
    },
    singleTextbox:{
        width: 150,
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        marginLeft:0,
        height: "32px",
        paddingRight:"1.5px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
        "& .HvBaseInput-input": {
            textAlign:"right",
            marginLeft: 5,
            marginRight: 5
        }
    },
    outputStyle: {
        textAlign: 'right'
    },
    vectoroutputStyle:{
        "& .HvBaseInput-inputRoot":{
            backgroundColor: theme.hv.palette.semantic.sema7,
        }
    },
    singleOutTextbox:{
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        width: 200,
        marginLeft: 0,
        marginRight: 100,
        height: "32px",
        paddingRight:"1.5px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
    },
    outText:{
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        marginRight: 99,
    },
    tableBodyStyles: {
        "& .tr.HvTableRow-root: before": {
            content: "",
            borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            position: "absolute",
            left: "-15px",
            height: "33px",
            width: "32px",
            background: theme.hv.palette.atmosphere.atmo4,
        },
        "& .tr.HvTableRow-root: first-child: before": {
            borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            height: "34px",
            top: "-1px",
        },
    },
    tableCellStyles: {
        "&.HvTableCell-root": {
            padding: "0",
        },
        "&:hover": {
            cursor: "pointer"
        }
    },
    dataAccordionTable: {
        paddingLeft: "45px",
    },
    accordionHeader: {
        margin: "0"
    },
    dragBase: {
        visibility: "hidden",
        "&:hover": {
            visibility: "visible",
        },
    },
    inputInlineEdit: {
        display: "flex",
        "& .HvBaseInput-readOnly":{
            "& .HvBaseInput-inputRootFocused":{
                boxShadow:"none",
                outline:"none"
            },
        },
        "& .HvButton-ghostDisabled":{
            borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        }
    },
    outputProperty:{
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        width: "200px",
        marginLeft:0,
        height: "32px",
        paddingRight:"1.5px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
    },
    inputProperty: {
        width: 150,
        marginLeft: 0,
        height: "32px",
        paddingRight:"2px",
        textAlign: 'right',
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
        "& .HvBaseInput-input": {
            textAlign: 'right',
            marginLeft: 5,
            marginRight: 5
        }
    },
    inputBindingProperty: {
        width: "290px",
        height: "32px",
        paddingLeft: "22px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
        "& .HvBaseInput-input": {
            textAlign: "right",
            marginRight: "-8px"
        }
    },
    inputBindingPro: {
        width: "120px",
        height: "34px",
        paddingRight: "22px",
        paddingTop: 8,
        paddingLeft: "20px",
        fontWeight: "bold",
        backgroundColor: `${theme.hv.palette.semantic.sema7}`,
        textAlign: 'right'
    },
    inputEditIconStyle: {
        cursor: 'pointer',
        visibility: 'hidden',
        "&:hover": {
            visibility: "visible",
        }
    },
    vectorinputEditIconStyle: {
        backgroundColor: theme.hv.palette.semantic.sema7,
        cursor: 'pointer',
        visibility: 'hidden',
        "&:hover": {
            visibility: "visible",
        }
    }, 
    vectoriconStyle:{
        width:'70px',
        paddingLeft:'15px'
    },
    modelInputStyle: {
        "&:hover": {
            "& $inputEditIconStyle": {
                visibility: "visible",
            },
        }
    },
    vectormodelInputStyle: {
        backgroundColor:theme.hv.palette.semantic.sema7,
        "&:hover": {
            "& $inputEditIconStyle": {
                visibility: "visible",
            },
        }
    },
    checkBox:{
        marginRight:220,
        position: "relative",
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
    },
    descriptionTooltip:{
        width:170
    },
    checkBoxProperty: {
        marginLeft: "5px",
        position: "relative",
    },
    unitSpace:{
        width:99
    },
    dropdownProperty: {
        marginLeft: "0px",
        width: 100,
        "& .HvBaseDropdown-header": {
            border: "none",
            height: "32px",
            borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        },
    },
    outputArea: {
        overflow:"hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        marginLeft: 5
    },
    actionsDropdown: {
        visibility: "hidden",
    },
    dropdownListContainerInner: {
        minWidth: 100,
        "& .HvDropdownList-listContainer": {
            padding: 5
        }
    },
    headerStyles: {
        display: "flex",
        alignItems: "center",
        paddingBottom: "10px"
    },
    bodyStyles: {
        border: `1px solid ${theme.hv.palette.accent.acce3}`,
        display: "flex",
        marginBottom: "5px"
    },
    bodyTextStyles: {
        color: theme.hv.palette.accent.acce3,
        padding: "5px",
    },
    bindingStyle:{
        textDecoration: "none",
        paddingTop: 8,
        paddingLeft: 22,
        marginRight: 35,
        fontSize: "small",
        textAlign: "right"
    },
    bindingBtnStyle:{
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    inputInlineBinding: {
        display: "flex",
        background: theme.hv.palette.semantic.sema7,
        "& .HvBaseInput-readOnly":{
            "& .HvBaseInput-inputRootFocused":{
                boxShadow:"none",
                outline:"none"
            }
        }
    },
    opacityClass: {
      opacity: "0.5"
    },
}));


function DataModelTableView(props) {
    const theme = useTheme();
    const classes = useStyles();
    const { data, columns, handleEditTextClick, setOpenDataBindingDialog,
        openDataBindingDialog, unitValue, setUnitValue, title, boundDataCallBack,
        handleSnackClose, openSnack, variant, snackMessage,anchorEl, setAnchorEl, 
        bindingItemData, sourceNodeName, setBindingItemData, setSourceNodeName, boundedPath, handleIsDirty } = useDataModelTable(props, classes);

    const { getTableProps, getTableBodyProps, rows, prepareRow } =
        useHvData(
            {
                handleEditTextClick,
                columns,
                data,
                stickyHeader: true,
                defaultColumn: {
                    Cell: ({ value }) => value ?? "—",
                },
            },
            useHvTableSticky,
        );

    return (
        <div>
            <HvTable id="accordion-table" {...getTableProps()}>
                <HvTableBody {...getTableBodyProps()} className={classes.tableBodyStyles}>
                    {rows.map((row) => {
                        prepareRow(row);
                        return (
                            <HvTableRow {...row.getRowProps()} className={classes.tableRowStyles} data-error={ (row.original.isErrorMessages && row.original.isErrorMessages.length)? true : false}>
                                {row.cells.map((cell) => (
                                    <HvTableCell className={classes.tableCellStyles} {...cell.getCellProps()}>{cell.render("Cell")}</HvTableCell>
                                ))}
                            </HvTableRow>
                        );
                    })}
                </HvTableBody>
            </HvTable>
            {openDataBindingDialog && <DataBindingView nodes={props.nodes} setOpenDataBindingDialog={setOpenDataBindingDialog} workspaceId={props.workspaceId} dataBindingNodes= {props.dataBindingNodes}
                openDataBindingDialog={openDataBindingDialog} unitValue={unitValue} setUnitValue={setUnitValue} title={title} boundDataCallBack={boundDataCallBack} 
                bindingItemData= {bindingItemData} sourceNodeName={sourceNodeName} setBindingItemData = {setBindingItemData} setSourceNodeName = {setSourceNodeName}></DataBindingView>}
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
            />
             <EditDataBindingPopup
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                id = "popper"
                bindingItemData = {bindingItemData}
                setOpenDataBindingDialog={setOpenDataBindingDialog}
                path= {boundedPath}
                modelData = {props.modelData}
                handleIsDirty = {handleIsDirty}
            />
        </div >
    );
}

DataModelTableView.propTypes = {
    data: PropTypes.array,
    columns: PropTypes.array,
}

DataModelTableView.defaultProps = {

}

export default DataModelTableView;
