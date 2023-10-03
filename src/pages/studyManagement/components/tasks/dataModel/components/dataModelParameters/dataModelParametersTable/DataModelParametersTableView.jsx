import React from "react";
import {
  HvTable,
  HvTableBody,
  HvTableCell,
  useHvData,
  HvTableRow,
  useHvTableSticky,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import useDataModelParametersTable from "./useDataModelParametersTable";

const useStyles = makeStyles((theme) => ({
  rightBase: { display: "flex", justifyContent: "flex-end", height: "32px" },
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
  
}));

function DataModelParametersTableView(props) {
  const classes = useStyles();
  const { data, columns } = useDataModelParametersTable(props, classes);
  const { getTableProps, getTableBodyProps, rows, prepareRow } = useHvData(
    {
      columns,
      data,
      stickyHeader: true,
      defaultColumn: {
        Cell: ({ value }) => value ?? "—",
      },
    },
    useHvTableSticky
  );

  return (
    <div>
      <HvTable id="accordion-table" {...getTableProps()}>
        <HvTableBody {...getTableBodyProps()}>
          {rows.map((row) => {
            prepareRow(row);
            return (
              <HvTableRow
                {...row.getRowProps()}
                className={classes.tableRowStyles}
              >
                {row.cells.map((cell) => (
                  <HvTableCell
                    className={classes.tableCellStyles}
                    {...cell.getCellProps()}
                  >
                    {cell.render("Cell")}
                  </HvTableCell>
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
};

DataModelParametersTableView.defaultProps = {};

export default DataModelParametersTableView;
