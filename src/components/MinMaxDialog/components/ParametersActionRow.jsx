import React, { useMemo } from 'react';
import { useTranslation } from "react-i18next";
import { AccessData, AccessType } from '@core/controlAccessIds';
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { PARAMETER } from '@core/constants';
import {
  HvTypography,
  HvGrid,
  HvInput,
} from "@hitachivantara/uikit-react-core";
import { HvButtonWrapper, HvCheckBoxWrapper } from '@core/controls/Wrappers';
import { ICONS } from "@assets/icons/icons";
import { css } from '@emotion/css';
import PropTypes from 'prop-types';

const styling = {
  marginTopZero: css({
    marginTop: '0px'
  }),
  paddingTopZero: css({
    paddingTop: '0px !important'
  }),
  titleSearchSection: css({
    minHeight: '32px',
    alignItems: 'center',
    marginBottom: '8px',
    marginTop: '16px'
  }),
  dialogTitlePara: css({
    fontSize: "14px",
    lineHeight: "20px",
    letterSpacing: "0.36px",
    paddingLeft: "0px"
  }),
  paramTitleRightSection: css({
    display: 'flex',
    justifyContent: 'end'
  }),
  searchBox: css({
    width: '200px',
    marginLeft: '8px'
  }),
  resetButton: css({
    paddingRight: "25px"
  }),
  resetIcon: css({
    maxHeight:"29px"
  }),
  disableStyle: css({
    filter: "opacity(0.5)",
    maxHeight:"29px"
  })
}

function ParametersActionRow({
  parameterGroups,
  selectedParamsMap,
  defaultParamsMap,
  setSelectedParamsMap,
  searchText,
  setSearchText,
  preventDefaultParameterDeselection,
  preventParameterSelection
}) {

  const { t } = useTranslation();

  /* select all parameter checkbox change */
  const selectAllParamsCheckboxChange = () => {
    // even if the select all checkbox is now trying to be false,
    // in some cases the default params can never be un-selected (we cannot blindly un-select everything)
    const newSelectionMap = preventDefaultParameterDeselection ? { ...defaultParamsMap } : {};

    // if the select all checkbox is now marked as checked, then all parameters must be selected
    if(allParameterCheckboxState === false) {
      const allParameterKeys = parameterGroups.flatMap(grp => Object.keys(grp).filter(key => grp[key].type === PARAMETER));
      allParameterKeys.forEach(key => newSelectionMap[key] = true);
    }
    setSelectedParamsMap(newSelectionMap);
  }

  const areSelectedAndDefaultParamsSame = useMemo(() => {
    return (Object.keys(selectedParamsMap).length === Object.keys(defaultParamsMap).length && Object.keys(selectedParamsMap).every((key) => key in defaultParamsMap));
  }, [selectedParamsMap, defaultParamsMap]);

  // the current state of the select-all params checkbox (true / false / null)
  const allParameterCheckboxState = useMemo(() => {
    const allParameterKeys = parameterGroups.flatMap(grp => Object.keys(grp).filter(key => grp[key].type === PARAMETER));
    const selectedKeys = Object.keys(selectedParamsMap);
    // if all parameters are in the selection map, return true (the select all checkbox is in checked state)
    if (selectedKeys.length === allParameterKeys.length) {
      return true
    }

    // if no parameters are selected, the select all should be un-checked state
    if (selectedKeys.length === 0) {
      return false;
    }

    // if prevent default param deselection is true, then there will always be some params selected,
    // if only the default parameters are selected currently, then it means nothing extra is selected,
    // i.e. the select all checkbox is in un-selected state
    if (preventDefaultParameterDeselection && selectedKeys.every(paramKey => defaultParamsMap[paramKey])) {
      return false;
    }
    // if neither is true, the select all checkbox is in indeterminate state
    return null;

  }, [selectedParamsMap, parameterGroups]);

  return (
    <HvGrid container className={`${styling.marginTopZero} ${styling.titleSearchSection}`}>
      <HvGrid className={styling.paddingTopZero} item xs={5} sm={5} md={5} lg={5}>
        <HvTypography
          variant={"label"}
          className={styling.dialogTitlePara}
          id="ParametersBtn"
        >
          {t("ControlPanel.Parameters")}
        </HvTypography>
      </HvGrid>

      <HvGrid item className={`${styling.paddingTopZero} ${styling.paramTitleRightSection}`} xs={7} sm={7} md={7} lg={7}>
       {(!preventParameterSelection && <HvButtonWrapper {...AccessData.inputPanelAccess}
          id="resetParameter-btn"
          onClick={() => setSelectedParamsMap({...defaultParamsMap})}
          variant="secondaryGhost"
          className={styling.resetButton}
          disabled={!parameterGroups.length || areSelectedAndDefaultParamsSame}
        >
          <img alt="" className={(!parameterGroups.length || areSelectedAndDefaultParamsSame) ? styling.disableStyle : styling.resetIcon} src={ICONS.RESET_TO_DEFUALT} />
          {t("ControlPanel.Reset")}
        </HvButtonWrapper>)}
       { (!preventParameterSelection && <HvCheckBoxWrapper {...AccessData.selectParameters}
          data-automation-tag = "selectAllParameters"
          accessType={AccessType.readOnly}
          label={t("Global.SelectAllLabel")}
          checked={!!allParameterCheckboxState}
          className={`${defaultAppStyles.parameterAllCheckbox}`}
          disabled={!parameterGroups.length || preventParameterSelection}
          indeterminate={allParameterCheckboxState === null}
          onChange={() => {
            selectAllParamsCheckboxChange();
          }}
        />)}
        <HvInput
          id="searchMMntModalParameter"
          type="search"
          value={searchText}
          placeholder={t("Placeholders.Search")}
          onChange={(e) => { setSearchText(e.target.value || '') }}
          inputProps={{ autoComplete: "off" }}
          className={`${defaultAppStyles.inputDefaultStyle} ${styling.searchBox}`}
          disabled={!parameterGroups?.length}
        />
      </HvGrid>
    </HvGrid>
  )
}

export default React.memo(ParametersActionRow);

ParametersActionRow.propTypes = {
  parameterGroups: PropTypes.array,
  selectedParamsMap: PropTypes.object,
  defaultParamsMap: PropTypes.object,
  setSelectedParamsMap: PropTypes.func,
  searchText: PropTypes.string,
  setSearchText: PropTypes.func,
  preventDefaultParameterDeselection: PropTypes.bool,
  preventParameterSelection: PropTypes.bool
};