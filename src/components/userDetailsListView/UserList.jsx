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
      outline: 0
    },
    tableContainer: {
      padding: "2px",
      borderSpacing: "0px 3px"
    },
    loaderContainer: {
      marginTop: "40px", marginBottom: "40px"
    },
    cellContainer: {
      padding: 0,
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    }
  }));

  const classes = useStyles();
  return (
    <HvTableContainer className={classes.tableContainer}>
      <HvTable  {...instance.getTableProps()}>
          <HvTableBody withNavigation {...instance.getTableBodyProps()}>
            {instance.page.map((row, i) => {
              instance.prepareRow(row);
              return (
                <HvTableRow key={i} classes={{root: classes.boxOutline}}>
                  {row.cells.map((cell, i) => (
                    <HvTableCell key={i} className={classes.cellContainer} {...cell.getCellProps()}>{cell.render("Cell")}</HvTableCell>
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