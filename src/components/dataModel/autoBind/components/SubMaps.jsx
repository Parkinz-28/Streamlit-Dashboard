import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import styles from "./styles";
import { updateSubMapSelection } from '../store/autoBindSlice';
import { HvDropdownWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { HvDropdown, HvTooltip } from '@hitachivantara/uikit-react-core';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

const SubMaps = (props) => {
  const classes = styles;
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [placeholderText, setPlaceholderText] = useState(t("Placeholders.SelectMap"));

  const subMapSuggestions = useSelector((state) => state.autoBindStore.subMapSuggestions);
  const currentSelection = useSelector((state) => state.autoBindStore.selectedSubMapId);
  const subMapOptions = [{ key: 'no-submap', label: t("Autobind.NoSubmap") }, ...(Array.isArray(subMapSuggestions) ? subMapSuggestions : [])];
  const {  selectedSourceNodes } = useSelector(
    (state) => {
      const store = state.autoBindStore;
      return {
        selectedSourceNodes: store.selectedSourceNodes || [],
      }
    }
  );

  const selectedSources = selectedSourceNodes.filter((s) => s.sourceInstance !== null);
  const noofSources = selectedSources?.length;

  const handleDropdownSelection = (selection) => {
    if (selection?.key === 'no-submap') {
      props.onDropdownSelection(null);
      dispatch(updateSubMapSelection(null));
      setPlaceholderText(t("Autobind.NoSubmap"));
    } else {
      props.onDropdownSelection(selection);
      if (selection?.key !== currentSelection) {
        dispatch(updateSubMapSelection(selection?.key));
      }
      setPlaceholderText(t("Placeholders.SelectMap"));
    }
  }

  if (noofSources > 1) {
    return (
      <div className={classes.subMapPlaceholder}>
        <HvTooltip title={t("Autobind.SubMapErrorMessage")} placement='bottom-start'>
          <HvDropdown
            disabled={true}
            placeholder={t("Autobind.MultipleSources")}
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
          placeholder={placeholderText}
          className={classes.subMapDropdown}
          id={"submap"}
          values={subMapOptions}
          onChange={(selection) => handleDropdownSelection(selection)}
          singleSelectionToggle={false}
        />
      </div>
    }
  </>)
};

SubMaps.propTypes = {
  onDropdownSelection: PropTypes.func.isRequired,
};

export default React.memo(SubMaps);