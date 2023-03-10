import React from "react";
import { HvTable, HvTableBody, HvTableCell, useHvData, HvTableRow, useHvTableSticky } from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useDataModelTable from "./useDataModelTable";


const useStyles = makeStyles((theme) => ({
    rightBase: { display: "flex", justifyContent: 'flex-end', height: "32px" },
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
        width: 101,
        "& .HvBaseDropdown-header": {
            border: "none",
            height: "32px",
            borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
            borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
        },
    },
    singleTextbox:{
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        width: "101px",
        marginLeft:0,
        height: "32px",
        paddingRight:"1.5px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
        "& .HvBaseInput-input": {
            marginLeft: 5,
            marginRight: 5
        }
    },
    singleOutTextbox:{
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        width: 201,
        marginLeft: 0,
        marginRight: 99,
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
            }
        }
    },
    outputProperty:{
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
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
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        width: "100px",
        marginLeft:0,
        height: "32px",
        paddingRight:"2px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
        "& .HvBaseInput-input": {
            marginLeft: 5,
            marginRight: 5
        }
    },
    inputEditIconStyle: {
        cursor: 'pointer',
        visibility: 'hidden',
        "&:hover": {
            visibility: "visible",
        }
    },
    modelInputStyle: {
        "&:hover": {
            "& $inputEditIconStyle": {
                visibility: "visible",
            },
        }
    },
    checkBox:{
        marginRight:100,
        position: "relative",
        borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo4}`
    },
    descriptionTooltip:{
        width:160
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
}));


function DataModelTableView(props) {
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();
    const { data, columns, handleEditTextClick } = useDataModelTable(props, classes);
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
        </div>
    );
}

DataModelTableView.propTypes = {
    data: PropTypes.array,
    columns: PropTypes.array,
}

DataModelTableView.defaultProps = {

}

export default DataModelTableView;
