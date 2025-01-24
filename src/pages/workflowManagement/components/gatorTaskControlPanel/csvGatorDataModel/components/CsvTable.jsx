import React from "react";
import { css } from "@emotion/css";
import { ICONS } from "@assets/icons/icons";
import { HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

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
    backgroundColor: theme.colors.atmo2,
    fontWeight: "bold",
    padding: "8px 16px",
    textAlign: "left",
    borderBottom: `1px solid ${defaultAppTheme.hv.palette.accent.acce7}`,
  }),
  tableCell: css({
    padding: "10px 16px",
    borderBottom: `1px solid ${defaultAppTheme.hv.palette.accent.acce7}`,
  }),
  noDataContainer: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    padding: "16px",
    border: `1px solid ${theme.colors.atmo4}`,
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
    fontStyle: "normal",
    fontWeight: "600",
    lineHeight: "24px",
  }),
  noDataSubtext: css({
    color: theme.colors.secondary,
  }),
};

const CsvTable = ({ tableData }) => {
  const { t } = useTranslation();

  // Process tableData into an array of rows to have unique IDs
  const tableDataArray = tableData
    ? tableData.split(";").map((row, index) => ({
        id: `row-${index}`,
        cells: row.split(",").map((cell) => cell.trim()),
      }))
    : [];

  const columnHeaders =
    tableDataArray.length > 0 ? tableDataArray[0].cells : [];
  const tableBody = tableDataArray.length > 1 ? tableDataArray.slice(1) : [];

  return tableDataArray.length > 0 && columnHeaders.length > 0 ? (
    <table className={styles.table}>
      <thead>
        <tr>
          {columnHeaders.map((header) => (
            <th key={header} className={styles.tableHeader}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableBody.map((row) => (
          <tr key={row.id}>
            {row.cells.map((cell) => (
              <td key={`${row.id}-${cell}`} className={styles.tableCell}>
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
      <HvTypography className={styles.noDataText}>
        {t("GatorModel.NoTableData")}
      </HvTypography>
      <HvTypography className={styles.noDataSubtext}>
        {t("GatorModel.EnterVector/matrixDataToGenerateTable")}
      </HvTypography>
    </div>
  );
};

CsvTable.propTypes = {
  tableData: PropTypes.string,
};

export default CsvTable;