import React, { useCallback, useState } from 'react';
import {
  HvTypography,
  HvTooltip,
  HvLabel,
  HvOverflowTooltip,
  theme
} from "@hitachivantara/uikit-react-core";
import { HvButtonWrapper, HvInputWrapper } from '@core/controls/Wrappers';
import { MIN_CHAR_INPUT_LIMIT_DMT, ARROWDOWN, ARROWUP, CONTROL_PANEL_ID } from "@core/constants";
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { ICONS } from "@assets/icons/icons";
import { DropRightXS, Caution } from "@hitachivantara/uikit-react-icons";
import LargeViewModal from "../../dialog/LargeViewModal/LargeViewModal";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { updatevalues } from "../../store/gatorSlice";
import { getParsedValues } from "@core/utilities/dataModelUtilities";
import { taskNodeTypes, integratorStatus } from "@core/enums";
import metaDataService from "@core/utilities/metaDataService";
import { css } from '@emotion/css';
import PropTypes from 'prop-types';

const styles = {
  headerStyles: css({
    display: "flex",
    alignItems: "center",
    paddingBottom: "10px",
  }),
  bodyStyles: css({
    border: `1px solid ${theme.colors.brand}`,
    display: "flex",
    marginBottom: "5px",
  }),
  bodyTextStyles: css({
    color: theme.colors.brand,
    padding: "5px",
  }),
  modelInputStylePublished: css({
    width: 150,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
      "-webkit-text-fill-color": theme.colors.acce1,
      background: theme.colors.positive_20,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        backgroundColor: theme.colors.positive_20,
        border: "none", // override during upgrade need to remove after complete
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  }),
  modelInputStylePublishedFreeWidth: css({
    width: "100%",
    "& .HvBaseInput-inputRoot": {
      width: "100% !important",
    },
  }),
  modelInputStyleOutdatedDataInt: css({
    width: 150,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
      "-webkit-text-fill-color": theme.colors.acce1,
      background: theme.colors.warning_20,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        backgroundColor: theme.colors.warning_20,
        border: "none", // override during upgrade need to remove after complete
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
  }),
  modelInputStyleOutdatedDataIntFreeWidth: css({
    width: "100%",
    "& .HvBaseInput-inputRoot": {
      width: "100% !important",
    },
  }),
  warningErrorStyle: css({
    width: 101,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        border: "none" // added override during vantara upgrade need to remove later
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
      },
    },
    "& .HvBaseInput-inputRoot:hover": {
      border: `1px solid ${theme.colors.atmo4}`,
      height: "31px !important",
      marginTop: "0px !important",
      width: 100,
    },
  }),
  warningErrorStylefreeWidth: css({
    width: "100% !important",
    "& .HvBaseInput-inputRoot": {
      width: "100% !important",
    },
  }),
  modelInputStyle: css({
    width: 134,
    marginLeft: 0,
    paddingBottom: 3,
    height: 30,
    paddingRight: 2,
    "& .HvBaseInput-inputBorderContainer": {
      display: "none",
      backgroundColor: "none",
    },
    "& .HvBaseInput-input": {
      height: "6px",
      textAlign: "right",
      marginLeft: 5,
      marginRight: 5,
    },
    "& .HvBaseInput-root": {
      "& .HvBaseInput-inputRoot": {
        height: 29,
        marginTop: 1,
        border: "none", // override during upgrade need to remove after complete
        backgroundColor: theme.colors.atmo1,
      },
    },
    "& .HvBaseInput-readOnly": {
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
        outline: "none",
        border: "none", // override during upgrade need to remove after complete
      },
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: `0 0 0 1px ${theme.colors.cat16}, 0 0 0 2px rgba(29,155,209,.3)`,
    },
    "& .HvBaseInput-inputRoot:hover": {
      border: "none",
      height: "31px !important",
      marginTop: "0px !important",
      width: "132px",
      cursor: "default",
    },
    "&.editable .HvBaseInput-inputRoot:hover": {
      border: `1px solid ${theme.colors.atmo4}`,
      width: "133px",
      cursor: "auto"
    },
  }),
  freeWidth: css({
    width: "100% !important",
    "& .HvBaseInput-inputRoot": {
      width: "100% !important",
    },
  }),
  tooltipStyle: css({
    maxHeight: 220,
    overflow: "auto !important",
    maxWidth: 450,
  }),
  guiunitTooltip: css({
    textAlign: "center"
  }),
  labelParameter: css({
    fontSize: "12px",
    fontWeight: 400,
    width: "45px",
    /*
    The below number is calculated by assuming 0.6em as average character width * 4 characters.
    4 characters is a good number to make most of the gui units to display in a nice way.
    */
    maxWidth: "2.4em",
    overflow: "hidden",
    textOverflow: "ellipsis",
    justifyContent: "left",
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    alignItems: "center",
    display: "flex",
    flex: "auto",
  }),
  inputEditIconStyle: css({
    opacity: 0,
    transition: "opacity 0.2s ease",
    cursor: "pointer",
    "&:hover": {
      opacity: 1,
    },
  }),
  bindingButton: css({
    minWidth: "45px",
    " &.HvButton-ghost": {
      color: theme.colors.atmo4,
      backgroundColor: theme.colors.warning_20,
    },
  }),
  bindingButtonStyle: css({
    minWidth: "45px",
  }),
  bindingBtnPublish: css({
    minWidth: "45px",
    pointerEvents: "none",
  }),
}

function InputCellRender({
  readOnly,
  param,
  column,
  cellKey,
  paramIndex,
  columnIndex,
  nodeType,
  pulledStatus,
  handleBinidngBtnClick,
  freeWidth,
}) {

  const { t } = useTranslation();
  const classes = styles;
  const dispatch = useDispatch();
  const data = useSelector((state) => state.gatorStore.gatorDataValues ? state.gatorStore.gatorDataValues[cellKey] : null);
  const isParameterGuiUnitVisible = useSelector((state) => state.gatorStore.additionalConfData?.isParameterGuiUnitVisible);
  const isPublished = useSelector((store) => store.workspaceStore.isPublished);
  const inputMetaDataDetails = useSelector((state) => state.gatorStore.InputMetadata);
  const { resolve  } = metaDataService(inputMetaDataDetails);
  const resolvedValue = resolve(data?.value, {addNullIfNoValue:true});

  const [openLargeView, setOpenLargeView] = useState(false);

  const getErrorsTooltip = (errorMessages) => {
    return (
      <div>
        <div className={classes.headerStyles}>
          <Caution />
          <HvTypography variant="title3">{t("ControlPanel.DataValidation")}</HvTypography>
        </div>
        {errorMessages.map((e) => (
          <div key={e} className={classes.bodyStyles}>
            <HvTypography
              className={classes.bodyTextStyles}
            >
              {e}
            </HvTypography>
          </div>
        ))}
      </div>
    );
  };

  const getResolvedValue = (value) => {
    if (value === 'null') {
      return '';
    }
    return value;
  };

  /*
* helper fn to assign the correct styling to the cell based on the node type
*/
  const inputStyling = () => {
    switch (nodeType) {
      case taskNodeTypes.aggregator:
        if (isPublished) {
          return `${classes.modelInputStylePublished} ${freeWidth && classes.modelInputStylePublishedFreeWidth}`;
        } else {
          return `${gatorDataValueErrorsStyle()}`;
        }
      case taskNodeTypes.integrator:
        if (
          pulledStatus === integratorStatus.Available ||
          pulledStatus === integratorStatus.Outdated
        ) {
          return `${classes.modelInputStyleOutdatedDataInt} ${freeWidth && classes.modelInputStyleOutdatedDataIntFreeWidth}`;
        } else if (pulledStatus === integratorStatus.Latest) {
          return `${classes.modelInputStylePublished} ${freeWidth && classes.modelInputStylePublishedFreeWidth}`;
        } else {
          return `${gatorDataValueErrorsStyle()}`;
        }
    }
  };

  const gatorDataValueErrorsStyle = () => {
    if (data?.errors?.length) {
      return `${classes.warningErrorStyle} ${freeWidth && classes.warningErrorStylefreeWidth}`
    }
    let baseStyle = `${classes.modelInputStyle} ${freeWidth && classes.freeWidth}`
    if (!readOnly) {
      baseStyle += ' editable';
    }  
    return baseStyle;
  };

  const getBindingButtonForInputStyle = () => {
    if (pulledStatus === integratorStatus.Available) { return classes.bindingButton; }
    return readOnly ? classes.bindingBtnPublish : classes.bindingButtonStyle;
  }

  /*
* handle keydown event, change focus to input field of prev / next row
*/
  const handleKeyDown = useCallback((event) => {
    if (event.key === ARROWDOWN) {
      event.preventDefault();
      const nextRow = document.querySelector(`#cell_${paramIndex + 1}_${columnIndex} input`);
      if (nextRow) {
        nextRow.focus();
      }
    } else if (event.key === ARROWUP) {
      event.preventDefault();
      const prevRow = document.querySelector(`#cell_${paramIndex - 1}_${columnIndex} input`);
      if (prevRow) {
        prevRow.focus();
      }
    }
  });

  return (
    <>
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        icon
        className={getBindingButtonForInputStyle()}
        variant="secondaryGhost"
        startIcon={readOnly ? "" : <img alt="" src={ICONS.BIND} />}
        onClick={() => handleBinidngBtnClick(column, param)}
        disabled={readOnly}
        tabIndex={-1}
        data-automation-tag={"binding-btn"}
      />
      {data?.errors?.length && isParameterGuiUnitVisible !== false && (
        <HvTooltip
         data-automation-tag={"warn-tooltip"}
         title={getErrorsTooltip(data.errors)} 
         containerId={CONTROL_PANEL_ID}>
          <img alt="warning" src={ICONS.WARNINGTRIANGLE} />
        </HvTooltip>
      )}
      <HvTooltip
        title={
          data?.value?.toString()?.length > MIN_CHAR_INPUT_LIMIT_DMT && (
            <HvTypography className={classes.tooltipStyle}>
              {data?.isBinding
                ? getResolvedValue(resolvedValue)
                : (data?.value || '')
              }
            </HvTypography>
          )
        }
      >
        <HvInputWrapper
          {...AccessData.inputPanelAccess}
          data-automation-tag={"input"}
          accessType={AccessType.readOnly}
          andAccess={readOnly}
          value={data?.isBinding ? getResolvedValue(resolvedValue) : data?.value}
          className={inputStyling()}
          disableClear={true}
          inputProps={{ autoComplete: "off" }}
          onChange={(e) => {
            dispatch(updatevalues({ value: e.target.value, param, column, skipValidation: true }));
          }}
          onBlur={(e) => {
            const parsedValue = getParsedValues(e.target.value.trim());
            if (!readOnly) {
              dispatch(updatevalues({ value: parsedValue, param, column }));
            } 
          }}
          readOnly={readOnly}
          onKeyDown={handleKeyDown}
        />
      </HvTooltip>
      <HvLabel
      id="parameterLabel"
        label={
          <HvOverflowTooltip data={param.guiunit} placement="top" className={classes.guiunitTooltip} />
        }
        className={classes.labelParameter}
      />

      <DropRightXS
        data-automation-tag={"right-btn"}
        className={classes.inputEditIconStyle}
        onClick={() => setOpenLargeView(true)}
      />
      {openLargeView && (
        <LargeViewModal
          openLargeView={openLargeView}
          setOpenLargeView={setOpenLargeView}
          saveGatorTableData={{ param, column }}
          readOnly={readOnly}
        />
      )}
    </>
  )
}

export default React.memo(InputCellRender);

InputCellRender.propTypes = {
  param: PropTypes.object,
  cellKey: PropTypes.string,
  nodeType: PropTypes.string,
  readOnly: PropTypes.bool,
  paramIndex: PropTypes.number,
  columnIndex: PropTypes.number,
  column: PropTypes.object,
  pulledStatus: PropTypes.string,
  handleBinidngBtnClick: PropTypes.func,
  freeWidth: PropTypes.bool
};