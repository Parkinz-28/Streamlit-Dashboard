import React from "react";
import { css } from "@emotion/css";
import { ICONS } from "@assets/icons/icons";
import { theme } from "@hitachivantara/uikit-react-core";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import PropTypes from "prop-types";

const styles = {
  table: css({
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0",
    margin: "10px 0",
    tableLayout: "fixed",
    border: `1px solid ${defaultAppTheme.hv.palette.accent.acce7}`,
    borderRadius: "8px",
    overflow: "hidden",
  }),
  tableHeader: css({
    backgroundColor: "#f4f5f5",
    fontWeight: "bold",
    padding: "8px 16px",
    textAlign: "left",
    borderBottom: `1px solid ${defaultAppTheme.hv.palette.accent.acce7}`,
    fontSize: "14px",
  }),
  tableCell: css({
    padding: "10px 16px",
    textAlign: "left",
    borderBottom: `1px solid ${defaultAppTheme.hv.palette.accent.acce7}`,
    fontSize: "14px", 
  }),
  lastRowCell: css({
    borderBottom: "none",
  }),
  noDataContainer: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    padding: "16px",
    border: "1px solid #D1D1D1",
    borderRadius: "4px",
    boxSizing: "border-box",
    gap: "16px",
    alignSelf: "stretch",
  }),
  noDataImage: css({
    height: "24px",
    width: "24px",
  }),
  noDataText: css({
    color: theme.colors.secondary,
    fontSize: "16px",
    fontStyle: "normal",
    fontWeight: "600",
    lineHeight: "24px",
  }),
  noDataSubtext: css({
    fontSize: "14px",
    color: theme.colors.secondary,
  }),
};

const CsvTable = ({ tableData }) => {
  const tableDataString = tableData ? String(tableData) : "";
  const rows = tableDataString
    ? tableDataString.split(";").map((row) => row.split(",").map((cell) => cell.trim()))
    : [];

  const columnHeaders = rows.length > 0 ? rows[0] : []; // First row as headers
  const tableBody = rows.length > 1 ? rows.slice(1) : []; // Remaining rows as table body

  return rows.length > 0 && columnHeaders.length > 0 ? (
    <table className={styles.table}>
      <thead>
        <tr>
          {columnHeaders.map((header, index) => (
            <th key={`header-${header}-${index}`} className={styles.tableHeader}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableBody.map((row, rowIndex) => (
          <tr key={`row-${rowIndex}`}>
            {row.map((cell, cellIndex) => (
              <td
                key={`cell-${rowIndex}-${cellIndex}`}
                className={`${styles.tableCell} ${
                  rowIndex === tableBody.length - 1 ? styles.lastRowCell : "" // Remove border for last row
                }`}
              >
                {cell} {/* Display cell content */}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <div className={styles.noDataContainer}>
      <img
        className={styles.noDataImage}
        alt="No Data Icon"
        src={ICONS.TABLE}
      />
      <span className={styles.noDataText}>No table data</span>
      <span className={styles.noDataSubtext}>
        Enter vector/matrix data to generate table
      </span>
    </div>
  );
};

CsvTable.propTypes = {
  tableData: PropTypes.string,
};

export default CsvTable;