import React from "react";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import {
  HvTableContainer,
  HvTable,
  HvTableRow,
  HvTableCell,
  HvTableBody,
} from "@hitachivantara/uikit-react-core";

/**
 * The requests table.
 *
 * @param {instance} Object the instance returned by the `useHvData` data.
 * @param {isLoading} boolean indicates whether or not the data is loading.
 */

const UserList = ({ instance, isLoading }) => {
  const useStyles = makeStyles((theme) => ({
    boxOutline: {
      outline: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    loaderContainer: {
      marginTop: "40px",
      marginBottom: "40px",
    },
    cellContainer: {
      padding: 0,
    },
    borderNone: {
      border: "none",
    },
    tableRoot: {
      borderSpacing: "revert !important",
      left: "-2px",
    },
  }));

  const classes = useStyles();
  return (
    <HvTableContainer className={classes.tableContainer}>
      <HvTable
        classes={{ root: classes.tableRoot }}
        {...instance.getTableProps()}
      >
        <HvTableBody withNavigation {...instance.getTableBodyProps()}>
          {instance.page.map((row, i) => {
            instance.prepareRow(row);
            return (
              <HvTableRow
                tabIndex={0}
                id={"row_" + [i]}
                key={i}
                classes={{ root: classes.boxOutline }}
              >
                {row.cells.map((cell, ind) => (
                  <HvTableCell
                    id={"cell_" + [i] + "_" + [ind]}
                    key={ind}
                    classes={{ root: classes.borderNone }}
                    className={classes.cellContainer}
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
    </HvTableContainer>
  );
};

UserList.propTypes = {
  /**
   * The instance object which contains all the data information and functions.
   */
  instance: PropTypes.object,
  /**
   * Indicates whether or not the data is loading.
   */
  isLoading: PropTypes.bool,
};

export default UserList;
