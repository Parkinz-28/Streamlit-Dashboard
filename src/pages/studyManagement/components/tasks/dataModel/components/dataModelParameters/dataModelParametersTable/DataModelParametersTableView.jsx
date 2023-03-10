import React from "react";
import { HvTable, HvTableBody, HvTableCell, useHvData, HvTableRow, useHvTableSticky } from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useDataModelParametersTable from "./useDataModelParametersTable";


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
    },
    tableCellStyles: {
        "&.HvTableCell-root": {
            padding: "0",
        },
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
    inputProperty: {
        borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        width: "85px", 
        marginLeft: "0px", 
        height: "32px",
        "& .HvBaseInput-inputBorderContainer": {
            display: "none",
            backgroundColor: "none",
        },
    },
    dropdownProperty: {
        width: "85px", 
        marginLeft: "0px",
        "& .HvBaseDropdown-header": {
            border: "none",
            height: "32px",
            borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        },
    },
    actionsDropdown: {
        visibility: "hidden",
    },
}));


function DataModelParametersTableView(props) {
    const theme = useTheme();
    const classes = useStyles();
    const { t } = useTranslation();
    const styling = useStyles();

    const { data,columns } = useDataModelParametersTable(props, classes);
    const { getTableProps, getTableBodyProps, rows, prepareRow } =
        useHvData(
            {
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
                <HvTableBody {...getTableBodyProps()}>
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
        </div>
    );
}

DataModelParametersTableView.propTypes = {
    data: PropTypes.array,
    columns: PropTypes.array,
}

DataModelParametersTableView.defaultProps = {

}

export default DataModelParametersTableView;
