import React from "react";
import { css } from "@emotion/css";
import CsvTable from "./CsvTable";
import { theme, HvContainer, HvTypography, HvTooltip } from "@hitachivantara/uikit-react-core";
import GatorTableCell from "../../gatorDataModel/components/GatorTableCell";
import { useSelector } from "react-redux";
import { ICONS } from "@assets/icons/icons";
import { defaultAppTheme } from "@core/themes/defaultTheme";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { taskNodeTypes } from "@core/enums";
import metaDataService from "@core/utilities/metaDataService";

const styles = {
  parameterTable: css({
    padding: "8px",
    backgroundColor: theme.colors.atmo1,
  }),
  parameterHeader: css({
    fontWeight: "bold",
    marginBottom: "8px",
    color: theme.colors.secondary,
  }),
  tableRow: css({
    border: `1px solid ${theme.colors.atmo4}`,
    borderRadius: "6px",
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
  errorText: css({
    color: defaultAppTheme.hv.palette.semantic.sema4,
  }),
  errorContainer: css({
    display: "flex",
    alignItems: "center",
    color: defaultAppTheme.hv.palette.semantic.sema4,
    fontSize: theme.fontSizes.sm,
    fontStyle: "normal",
    fontWeight: "400",
    lineHeight: "21px",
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
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);
  const { resolve  } = metaDataService(inputMetaDataDetails);
  const resolvedValue = resolve(tableData?.value, {addNullIfNoValue:true});
  const { t } = useTranslation();

  const getResolvedValue = (value) => {
    if (value === 'null') {
      return '';
    }
    return value;
  };
  
  return (
    <HvContainer className={styles.parameterTable}>
      {/* Header for the parameter */}
      <HvTooltip
        title={
          <HvTypography>
            {nodeType === taskNodeTypes.integrator &&
              param?.targetDescription
              ? param?.targetDescription
              : param?.sourceDescription}
          </HvTypography>
        }
        placement="top-start"
      >
        <HvTypography className={styles.parameterHeader} id={`${param.key}${"_"}${"parameter"}`}>
          {nodeType === taskNodeTypes.integrator &&
            param?.targetDisplayName
            ? param.targetDisplayName
            : param.sourceDisplayName}
        </HvTypography>
      </HvTooltip>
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
          freeWidth={true}
        />
      </div>
      {/* Show error if there are validation issues */}
      {tableData?.errors?.length && (
        <div className={styles.errorContainer}>
          <div className={styles.errorIcon}>
            <img src={ICONS.DANGER} alt="Error Icon" />
          </div>
          <HvTypography className={styles.errorText}>{t("GatorModel.InvalidInput")}</HvTypography>
        </div>
      )}
      {/* Table to display the input data */}
      <CsvTable tableData={tableData?.isBinding ? getResolvedValue(resolvedValue) : tableData?.value} />
    </HvContainer>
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