import React from "react";
import { css } from "@emotion/css";
import { ICONS } from "@assets/icons/icons";
import { HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

const styles = {
  table: css({
    width: "360px",
    borderCollapse: "separate",
    borderSpacing: "0",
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
    wordBreak: "break-word",
  }),
  tableCell: css({
    padding: "10px 16px",
    borderBottom: `1px solid ${defaultAppTheme.hv.palette.accent.acce7}`,
    wordBreak: "break-word",
  }),
  noDataContainer: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    width: "360px",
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
          {columnHeaders.map((header) => (
            <th key={header} className={styles.tableHeader}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableBody.map((row) => (
          <tr key={row}>
            {row.map((cell) => (
              <td key={`${row}-${cell}`} className={`${styles.tableCell}`}>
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