import React from "react";
import { useSelector, useDispatch} from "react-redux";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { css } from "@emotion/css";
import { displayAutoBind } from "@components/dataModel/autoBind/store/autoBindSlice";
import PropTypes from "prop-types";

const styles = {
  columnButtonWrapper: css({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 0 0 8px",
  }),
  columnLabel: css({
    textOverflow: "ellipsis",
    overflow: "hidden",
    width: "200px",
  }),
  errorIcon: css({
    width: "32px",
    height: "32px",
    marginLeft: "8px",
    cursor: "default",
  }),
  autoBindIcon: css({
    width: "32px",
    height: "32px",
    cursor: "pointer",
  }),
  bindingBtn: css({
    minWidth: "32px",
    padding: "0px",
  }),
};

const CsvColumnLabel = ({ column, readOnly, handleAutoBindResponse }) => {  

  const hasValidationError = useSelector((state) => {
    const gatorDataValues = state.gatorStore.gatorDataValues || {};
    return !!Object.values(gatorDataValues).find(
      (data) => data.column_id === column.id && data.errors?.length > 0
    );
  });

  const dispatch = useDispatch();
  const autoBindClickHandler = (column) => {
    dispatch(displayAutoBind({ includeAutoSaveDraft: false, selectedTargetColumn: column?.label, callBackFunc: handleAutoBindResponse }));
  }

  return (
    <div className={styles.columnButtonWrapper}>
      <HvTypography className={styles.columnLabel}>{column.label}</HvTypography>

      {/* Show Error Icon only if the column has errors */}
      {hasValidationError && (
        <img src={ICONS.DANGER} alt="Error" className={styles.errorIcon} />
      )}

      {!readOnly && (
        <HvButtonWrapper
          variant="secondaryGhost"
          onClick={() => autoBindClickHandler(column)}
          className={styles.bindingBtn}
        >
          <img
            alt="Auto-bind"
            src={ICONS.AUTOBIND}
            className={styles.autoBindIcon}
          />
        </HvButtonWrapper>
      )}
    </div>
  );
};

CsvColumnLabel.propTypes = {
  column: PropTypes.object,
  readOnly: PropTypes.bool,
  handleAutoBindResponse: PropTypes.func,
};

export default CsvColumnLabel;
