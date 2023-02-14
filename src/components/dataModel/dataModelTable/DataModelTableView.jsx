import React from "react";
import { HvTable, HvTableBody, HvTableCell, useHvData, HvTableRow, useHvTableSticky } from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useDataModelTable from "./useDataModelTable";
import DataBindingView from "../dataBinding/DataBindingView";
import SnackBarView from "../../snackBar/SnackBarView";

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
        }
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
    },
    inputProperty: {
        width: "100px",
        marginLeft: 0,
        height: "32px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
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
    modelInputStyle: {
        "&:hover": {
            "& $inputEditIconStyle": {
                visibility: "visible",
            },
        }
    },
    checkBoxProperty: {
        marginLeft: "5px"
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
    bindingBtnStyle: {
        width: 20,
        minWidth: 20,
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        backgroundColor: "none",
        "& .HvButton-startIcon": {
            marginRight: -20
        },
        "& .HvButton-root": {
            minWidth: 20
        }

    },
    bindingStyle: {
        paddingTop: 8,
        paddingLeft: 4,
        paddingBottom: 10,
        width: 190,
        fontWeight: "bold",
        backgroundColor: `${theme.hv.palette.semantic.sema7}`,
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        textDecoration: "none"
    },
    linkStyle: {
        textDecoration: "none"
    }
}));


function DataModelTableView(props) {
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();
    const { data, columns, handleEditTextClick, handleDataBinding, setOpenDataBindingDialog,
        openDataBindingDialog, unitValue, setUnitValue, title, boundDataCallBack,
        handleSnackClose, openSnack, variant, snackMessage, } = useDataModelTable(props, classes);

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
                            <HvTableRow {...row.getRowProps()} className={classes.tableRowStyles}>
                                {row.cells.map((cell) => (
                                    <HvTableCell className={classes.tableCellStyles} {...cell.getCellProps()}>{cell.render("Cell")}</HvTableCell>
                                ))}
                            </HvTableRow>
                        );
                    })}
                </HvTableBody>
            </HvTable>
            {openDataBindingDialog && <DataBindingView nodes={props.nodes} setOpenDataBindingDialog={setOpenDataBindingDialog} workspaceId={props.workspaceId}
                openDataBindingDialog={openDataBindingDialog} unitValue={unitValue} setUnitValue={setUnitValue} title={title} boundDataCallBack={boundDataCallBack}></DataBindingView>}
            <SnackBarView
                openSnack={openSnack}
                handleSnackClose={handleSnackClose}
                snackMessage={snackMessage}
                variant={variant}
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
