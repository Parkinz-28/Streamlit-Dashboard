import React, { useState, useEffect } from "react";
import { HvPanel, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";
import { ICONS } from "@assets/icons/icons";

const styles = {
  container: css({
    display: "flex",
    height: "calc(100% - 52px)",
    padding: "initial",
    fontFamily: "Arial, sans-serif",
  }),
  sidebar: css({
    width: "25%",
    backgroundColor: theme.colors.atmo1,
    borderRight: `1px solid ${theme.colors.atmo4}`,
    padding: "10px",
    overflowY: "auto",
  }),
  columnItem: css({
    padding: "10px",
    marginBottom: "5px",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    transition: "background-color 0.3s",
    "&:hover": {
      backgroundColor: theme.colors.atmo2,
    },
  }),
  columnItemSelected: css({
    backgroundColor: "var(--Accent-Acce-2s, rgba(23, 117, 224, 0.10))",
    color: "var(--Accent-Acce-2, #2064B4)",
    fontWeight: "bold",
  }),
  contentArea: css({
    flex: 1,
    padding: "20px",
    overflowY: "auto",
  }),
  parameterTables: css({
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  }),
  tableContainer: css({
    padding: "8px",
    backgroundColor: theme.colors.atmo1,
  }),
  parameterHeader: css({
    fontWeight: "bold",
    marginBottom: "8px",
    fontSize: "14px",
    color: theme.colors.secondary,
  }),
  inputBox: css({
    width: "100%",
    padding: "8px",
    border: `1px solid ${theme.colors.atmo4}`,
    borderRadius: "4px",
    marginBottom: "8px",
    fontFamily: "inherit",
    fontSize: "14px",
  }),
  table: css({
    width: "100%",
    borderCollapse: "collapse",
  }),
  tableHeader: css({
    backgroundColor: theme.colors.atmo3,
    border: `1px solid ${theme.colors.atmo4}`,
    padding: "8px",
    textAlign: "center",
    fontSize: "14px",
  }),
  tableCell: css({
    border: `1px solid ${theme.colors.atmo4}`,
    padding: "8px",
    textAlign: "center",
    fontSize: "14px",
  }),
  noData: css({
    border: `1px solid ${theme.colors.atmo4}`,
    borderRadius: "4px",
    padding: "16px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
    boxSizing: "border-box",
  }),
  noDataImage: css({
    marginBottom: "10px",
    height: "60px",
    width: "60px",
  }),
  noDataText: css({
    fontSize: "14px",
    marginBottom: "5px",
    color: theme.colors.secondary,
  }),
  noDataSubtext: css({
    fontSize: "14px",
    color: theme.colors.secondary,
  }),
};

const HarmonicsAggregator = ({ data }) => {
  const aggregatorInstance = data?.data?.get_aggregator_table_instance_data?.[0];

  if (!aggregatorInstance) {
    return (
      <HvPanel className={styles.container}>
        <p className={styles.noData}>No aggregator data available.</p>
      </HvPanel>
    );
  }

  const { aggregator_data_model, aggregator_instance_data } = aggregatorInstance;
  const { columns, parameters } = aggregator_data_model;

  const initializeTableData = () => {
    const initialData = {};
    columns.forEach((column) => {
      parameters.forEach((param) => {
        const key = `${column.key}.${param.key}`;
        const instanceData = aggregator_instance_data[key];
        initialData[key] = instanceData?.value || "";
      });
    });
    return initialData;
  };

  const [selectedColumn, setSelectedColumn] = useState(columns?.[0]?.key || null);
  const [tableData, setTableData] = useState(initializeTableData());

  const tableIconSrc = ICONS.TABLE;

  const handleColumnClick = (columnKey) => {
    setSelectedColumn(columnKey);
  };

  const handleInputChange = (paramKey, value) => {
    const rows = value
      .split(";")
      .map((row) => row.split(",").map((cell) => cell.trim()));

    setTableData((prev) => ({
      ...prev,
      [paramKey]: value,
    }));
  };

  const parseTableData = (value) => {
    if (!value) return [];
    return value
      .split(";")
      .map((row) => row.split(",").map((cell) => cell.trim()));
  };

  return (
    <HvPanel className={styles.container}>
      <div className={styles.sidebar}>
        {columns.map((column) => (
          <div
            key={column.key}
            className={`${styles.columnItem} ${
              selectedColumn === column.key ? styles.columnItemSelected : ""
            }`}
            onClick={() => handleColumnClick(column.key)}
          >
            {column.sourceDisplayName}
          </div>
        ))}
      </div>

      <div className={styles.contentArea}>
        {selectedColumn ? (
          <div>
            <div className={styles.parameterTables}>
              {parameters.map((param) => {
                const paramKey = `${selectedColumn}.${param.key}`;
                const rawValue = tableData[paramKey];
                const parsedRows = parseTableData(rawValue);

                return (
                  <div key={param.key} className={styles.tableContainer}>
                    <HvTypography className={styles.parameterHeader}>
                      {param.targetDisplayName || "Unnamed Parameter"} {param.guiunit && `(${param.guiunit})`}
                    </HvTypography>
                    <input
                      className={styles.inputBox}
                      value={rawValue}
                      onChange={(e) => handleInputChange(paramKey, e.target.value)}
                      placeholder="Enter data (e.g., 5,82.002; 9,82.002; 3,82.002)"
                    />
                    <table className={styles.table}>
                      <thead>
                        {parsedRows[0] && (
                          <tr>
                            {parsedRows[0].map((_, index) => (
                              <th key={index} className={styles.tableHeader}>
                                Col {index + 1}
                              </th>
                            ))}
                          </tr>
                        )}
                      </thead>
                      <tbody>
                        {parsedRows.length > 0 && parsedRows[0].length > 0 ? (
                          parsedRows.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className={styles.tableCell}>
                                  {cell.replace(/^[\[\]]+|[\[\]]+$/g, "")}
                                </td>
                              ))}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="100%" className={styles.noData}>
                              <img
                                className={styles.noDataImage}
                                alt="Table Icon"
                                src={tableIconSrc}
                              />
                              <span className={styles.noDataText}>No table data</span>
                              <span className={styles.noDataSubtext}>
                                Enter vector/matrix to generate table
                              </span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={styles.noData}>
            <img
              className={styles.noDataImage}
              alt="Table Icon"
              src={tableIconSrc}
            />
            <span className={styles.noDataText}>
              Please select a column to view its parameters and values.
            </span>
            <span className={styles.noDataSubtext}>
              Select a column from the sidebar to get started.
            </span>
          </div>
        )}
      </div>
    </HvPanel>
  );
};

export default React.memo(HarmonicsAggregator);
