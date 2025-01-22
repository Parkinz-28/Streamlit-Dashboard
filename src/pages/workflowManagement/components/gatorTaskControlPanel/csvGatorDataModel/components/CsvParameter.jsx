import React, { useState } from "react";
import { css } from "@emotion/css";
import CsvTable from "./CsvTable";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { theme } from "@hitachivantara/uikit-react-core";
import GatorTableCell from "../../gatorDataModel/components/GatorTableCell";
import { useSelector } from "react-redux";
import { ICONS } from "@assets/icons/icons";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import PropTypes from "prop-types";

const styles = {
  parameterTable: css({
    padding: "8px",
    marginBottom: "16px",
    backgroundColor: theme.colors.atmo1,
  }),
  parameterHeader: css({
    fontWeight: "bold",
    marginBottom: "8px",
    fontSize: "14px",
    color: theme.colors.secondary,
  }),
  tableRow: css({
    display: "flex",
    flexDirection: "row",
    border: "1px solid #6C6B6B",
    borderRadius: "6px",
    alignItems: "center",
    marginBottom: "8px",
  }),
  errorIcon: css({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "32px",
    height: "32px",
    marginRight: "8px",
  }),
  errorContainer: css({
    display: "flex",
    alignItems: "center",
    color: defaultAppTheme.hv.palette.semantic.sema4,
    fontSize: "12px",
    fontStyle: "normal",
    fontWeight: "400",
    lineHeight: "21px",
    letterSpacing: "0.36px",
    marginBottom: "8px",
  }),
};

const CsvParameter = ({
  param,
  nodeType,
  pulledStatus,
  readOnly,
  column,
  cellKey,
  paramIndex,
  columnIndex,
}) => {

  // Access the Redux store to get updated values
  const tableData = useSelector((state) => state.gatorStore.gatorDataValues ? state.gatorStore.gatorDataValues[cellKey] : "");  

  return (
    <div className={styles.parameterTable}>
      {/* Header for the parameter */}
      <HvTypography className={styles.parameterHeader}>
        {param.targetDisplayName}
      </HvTypography>
     
      <div className={styles.tableRow}>
        {/* Common component used as input */}
        <GatorTableCell 
          key={`${column.key}.${param.key}`} 
          cellKey={cellKey}
          param={param}
          column={column}
          paramIndex={paramIndex}
          columnIndex={columnIndex}
          nodeType={nodeType}
          pulledStatus={pulledStatus}
          readOnly={readOnly}
          fromCsvDataModel={true}
        />
      </div>
      {/* Show error if there are validation issues */}
      {tableData?.errors?.length && (
        <div className={styles.errorContainer}>
          <div className={styles.errorIcon}>
            <img src={ICONS.DANGER} alt="Error Icon" />
          </div>
          <span className={styles.errorText}>Invalid input</span>
        </div>
      )}
      {/* Table to display the input data */}
      <CsvTable tableData={tableData?.value} />
    </div>
  );
};

CsvParameter.propTypes = {
  param: PropTypes.object,
  nodeType: PropTypes.string,
  pulledStatus: PropTypes.bool,
  readOnly: PropTypes.bool,
  column: PropTypes.object,
  cellKey: PropTypes.string,
  paramIndex: PropTypes.number,
  columnIndex: PropTypes.number,
};

export default CsvParameter;