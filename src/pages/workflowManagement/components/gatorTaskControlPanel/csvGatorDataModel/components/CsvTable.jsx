import React from "react";
import { css } from "@emotion/css";
import { ICONS } from "@assets/icons/icons";

const styles = {
  table: css({
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0",
    margin: "10px 0",
    tableLayout: "fixed",
    border: "1px solid #ccc",
    borderRadius: "8px",
    overflow: "hidden",
  }),
  tableHeader: css({
    backgroundColor: "#f4f5f5",
    fontWeight: "bold",
    padding: "10px",
    textAlign: "left",
    borderBottom: "1px solid #ccc",
    fontSize: "14px",
  }),
  tableBody: css({
    padding: "2px"
  }),
  tableCell: css({
    padding: "10px",
    textAlign: "left",
    borderBottom: "1px solid #ccc",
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
    border: "1px solid #ccc",
    borderRadius: "4px",
    boxSizing: "border-box",
    gap: "20px",
    alignSelf: "stretch",
  }),
  noDataImage: css({
    marginBottom: "20px",
    marginTop: "10px",
    height: "24px",
    width: "24px",
  }),
  noDataText: css({
    marginBottom: "5px",
    color: "#666",
    fontSize: "10px",
    fontStyle: "normal",
    fontWeight: "700",
    lineHeight: "normal",
    textTransform: "uppercase",
  }),
  noDataSubtext: css({
    fontSize: "12px",
    color: "#999",
  }),
};

const CsvTable = ({ tableData }) => {
  const rows = tableData
    ? tableData.split(";").map((row) => row.split(",").map((cell) => cell.trim()))
    : [];

  const columnHeaders = rows.length > 0 ? rows[0] : [];
  const tableBody = rows.length > 1 ? rows.slice(1) : [];

  return rows.length > 0 && columnHeaders.length > 0 ? (
    <table className={styles.table}>
      <thead>
        <tr>
          {columnHeaders.map((header, index) => (
            <th key={index} className={styles.tableHeader}>
              {header || `Column ${index + 1}`}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={styles.tableBody}>
        {tableBody.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <td
                key={cellIndex}
                className={`${styles.tableCell} ${
                  rowIndex === tableBody.length - 1 ? styles.lastRowCell : ""
                }`}
              >
                {cell}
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
        Enter matrix data to generate table
      </span>
    </div>
  );
};

export default CsvTable;
