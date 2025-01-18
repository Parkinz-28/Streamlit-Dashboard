import React  from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styles from "./styles";
import { updateSubMapSelection } from '../store/autoBindSlice';
import { HvDropdownWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { HvDropdown, HvTooltip } from '@hitachivantara/uikit-react-core';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

const SubMaps = (props) => {
  const { noofSources } = props;
  const classes = styles;
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const subMapSuggestions = useSelector((state) => state.autoBindStore.subMapSuggestions);

  const handleDropdownSelection = (selection) => {
    dispatch(updateSubMapSelection(selection.key));
  }

  if (noofSources > 1) {
    return (
      <div className={classes.subMapPlaceholder}>
        <HvTooltip title={t("SubMapErrorMessage")} placement='bottom-start'>
          <HvDropdown
            disabled={true}
            placeholder={t("MultipleSources")}
            className={classes.subMapDropdown}
            id={"submap-multiplesources"}
          />
        </HvTooltip>
      </div>
    )
  }

  if (subMapSuggestions === undefined || subMapSuggestions === null) {
    return <></>;
  }

  return (<> 
    {
      <div className={classes.subMapPlaceholder}>
        <HvDropdownWrapper {...AccessData.autoBindAccess} accessType={AccessType.enablement}
        singleSelectionToggle={false}
          placeholder={t("SelectMap")}
          className={classes.subMapDropdown}
          id={"submap"}
          values={subMapSuggestions}
          onChange={(selection) => handleDropdownSelection(selection)}
        />
      </div>
    }
  </>)
};

SubMaps.propTypes = {
  noofSources: PropTypes.bool,
};

export default React.memo(SubMaps);