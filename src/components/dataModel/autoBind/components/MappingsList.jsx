import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { HvButton, HvGrid, HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import { Popper } from "@mui/material";
import { CloseXS } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from 'uuid';
import { ICONS } from "@assets/icons/icons";
import { INPUT, VALIDATION_ERROR, INTEGRATOR ,INCOMPATIBLE_DATA_TYPE, SKIPPED_PARAMS_REASON} from '@core/constants';
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import PropTypes from 'prop-types';
import styles from "./styles";
import { deleteParameter } from '../store/autoBindSlice';

const MappingsList = ({ parametersLoading  }) => {
  const classes = styles;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null)
  const [hoveredRow, setHoveredRow] = useState([]);
  const { uid } = uuidv4();
  const targetNode = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const { mappings } = useSelector(
    (state) => {
      const store = state.autoBindStore;
      return {
        mappings: store.mappings
      }
    }
  );
  
  const onDeleteParameterMapping = (mapping) => {
    dispatch(deleteParameter(mapping));
  };

  const filteredMappings = mappings?.appliedMappings?.filter((a) => a?.validdatabinding === true) ?? [];
  const lastMapping = filteredMappings.length - 1;
  /**
    *
    * @param {*} event
    * Event to display the error message on mouse hover
    */
  const onMouseHover = (event, items) => {
    let arr = items?.invaliddatabindingreason?.length ? items?.invaliddatabindingreason : [INCOMPATIBLE_DATA_TYPE]
    let reasonArray = [];
    arr.forEach(item => {
      let reasonValue = SKIPPED_PARAMS_REASON[item];
      if (reasonValue && !reasonArray?.includes(item)) {
        reasonArray?.push(reasonValue)
      }
    })
    setHoveredRow(reasonArray)
    setAnchorEl(event.currentTarget);
    setOpen(true);
  };

  /**
  *
  * @param {*} event
  * Event to hide the error message on mouse hover exit
  */
  const onMouseHoverExit = (event) => {
    setAnchorEl(event.currentTarget);
    setOpen(false);
  };


  if (parametersLoading) {
    return <HvLoading></HvLoading>;
  }

  return (
    <>
      { mappings && (mappings.appliedMappings?.length ?? 0) > 0 && (
        [...(mappings.appliedMappings ?? [])]?.sort((a, b) => {
          if (a?.target_group_order !== b?.target_group_order) {
            return a?.target_group_order - b?.target_group_order;
          }
          return a?.target_param_order - b?.target_param_order;
        })
          .filter((a) => a?.validdatabinding === true)
          .map((mapping, index) => {
            let sourceborderStyle = classes.sourceInputDefaultStyle;
            let borderStyle = classes.targetInputDefaultStyle;
            const lastMappingStyle = index === lastMapping ? classes.targetLastInputDefaultStyle : classes.targetMiddleInputDefaultStyle;
            const borderStyles =  index === 0 ? classes.targetFirstInputDefaultStyle : lastMappingStyle; 
            const sourceDefaultStyle = index === lastMapping ? classes.sourceLastInputDefaultStyle : classes.sourceMiddleInputDefaultStyle;
            const sourceBorderStyle = index === 0 ? classes.sourceFirstInputDefaultStyle : sourceDefaultStyle;
            
            if (filteredMappings.length > 1) {
              borderStyle = borderStyles;
              sourceborderStyle = sourceBorderStyle;
            }
            return (
              <div key={`mapping${mapping?.target_param_key_displayname}`} className={classes.flexDisplay}>
                <div className={sourceborderStyle}>
                  <img className={classes.paraInputIcon} alt="" src={mapping?.source_type === INPUT ? ICONS.INPUTICON : ICONS.OUTPUTICON} />
                  {mapping?.source_type === INTEGRATOR[0] ?
                    <span className={classes.mappingText}>{mapping?.source_node_name + "." + mapping?.column_source_display_name + "." + mapping?.source_param_key_displayname}</span>
                    :
                    <span className={classes.mappingText}>{mapping?.source_node_name + "." + mapping?.source_param_key_displayname}</span>
                  }
                </div>
                <span className={classes.indicatorIcon}><img className={classes.arrowIcon} alt='' src={ICONS.RIGHTARROW} /></span>
                <div className={borderStyle}>
                  <img className={classes.paraInputIcon} alt="" src={ICONS.INPUTICON} />
                  <span className={classes.mappingText}>{targetNode?.nodeDetails?.data?.label + "." + mapping?.target_param_key_displayname}</span>
                </div>
                <HvButtonWrapper {...AccessData.autoBindAccess} accessType={AccessType.visibility} variant="secondaryGhost" icon className={classes.closeButton} onClick={() => { onDeleteParameterMapping(mapping); }} ><CloseXS size="S"></CloseXS></HvButtonWrapper>
              </div>
            );
          })
      )}

      {/* To show skipped parameters */}
      {mappings?.appliedMappings?.length > 0 &&
        mappings.appliedMappings.some((a) => a?.validdatabinding === false) && (
            <HvGrid container spacing={1}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography className={classes.incompatibleText}>{t('Incompatible')}</HvTypography>
              </HvGrid>
            </HvGrid>
        )
      }
      {mappings && (mappings.appliedMappings?.length ?? 0) > 0 &&
        [...(mappings.appliedMappings ?? [])]?.sort((a, b) => {
          if (a?.target_group_order !== b?.target_group_order) {
            return a?.target_group_order - b?.target_group_order;
          }
          return a?.target_param_order - b?.target_param_order;
        })
          .filter((a) => a?.validdatabinding === false)
          .map((mapping, index) => {
            const filteredMapping = mappings?.appliedMappings?.filter((a) => a?.validdatabinding === false);
            const lastMapping = filteredMapping?.length - 1;
            let sourceborderStyle = classes.sourceInputDefaultStyle;
            let borderStyle = classes.targetInputDefaultStyle;
            const lastMappingStyle = index === lastMapping ? classes.targetLastInputDefaultStyle : classes.targetMiddleInputDefaultStyle;
            const sourceDefaultStyle = index === lastMapping ? classes.sourceLastInputDefaultStyle : classes.sourceMiddleInputDefaultStyle;
            const displayName = mapping?.source_param_key_displayname ?? mapping?.source_param_key;
            
            if (filteredMapping.length > 1) {
              borderStyle = index === 0 ? classes.targetFirstInputDefaultStyle : lastMappingStyle;
              sourceborderStyle = index === 0 ? classes.sourceFirstInputDefaultStyle : sourceDefaultStyle;
            }
            return (
              <div key={`incompatible_${uid}`} className={classes.flexDisplay}>
                <div className={sourceborderStyle}>
                  <img className={classes.paraInputIcon} alt="" src={mapping?.source_type === INPUT ? ICONS.INPUTICON : ICONS.OUTPUTICON} />
                  <span className={classes.mappingText}>{mapping?.source_node_name + "." + displayName}</span>
                </div>
                <span className={classes.indicatorIcon}><img className={classes.arrowIcon} alt='' src={ICONS.RIGHTARROW_DISABLED} /></span>
                <div className={[borderStyle, classes.incompatibleDefaultStyle].join(" ")}>
                  <img className={classes.paraInputIcon} alt="" src={ICONS.INPUTICON} />
                  <span className={classes.mappingText}>{targetNode?.nodeDetails?.data?.label + "." + displayName}</span>
                </div>
                <HvButton id={index} variant="secondaryGhost" icon className={classes.closeButton}
                  onMouseOver={(e) => onMouseHover(e, mapping)} onMouseLeave={onMouseHoverExit} ><img id={index} className={classes.infoIcon} alt='' src={ICONS.DANGER} /></HvButton>
              </div>
            );
          })
      }
      {(mappings?.appliedMappings?.length ?? 0) === 0 && (
        <div className={classes.NoBindingsContainer}>
          <span className={classes.NoBindidng}><img alt='' src={ICONS.ATICON} /></span>
          <span className={classes.NoBindingMessage1}>{t("Autobind.NoBindings").toLocaleUpperCase()}</span>
          <span className={classes.NoBindingMessage2}>{t("Autobind.TryAdjustSourcesAndTargetMessage")}</span>
        </div>
      )}
      <Popper
        open={open}
        anchorEl={anchorEl}
        placement="right-end"
        className={classes.popperStyle}
      >
        <HvTypography
          className={classes.missingType}
          variant="label"
        >
          {VALIDATION_ERROR}
        </HvTypography>

        {hoveredRow?.length !== 0 &&
          [...hoveredRow]?.map((item, index) => {
            return (
              <HvTypography
                key={"message" + index}
                className={classes.missingDescription}
                variant="body"
              >
                {item}
              </HvTypography>
            );
          })}
      </Popper>
    </>
  );
};

MappingsList.propTypes = {
  parametersLoading: PropTypes.bool.isRequired,
  onMouseHover: PropTypes.func.isRequired,
  onMouseHoverExit: PropTypes.func.isRequired,
  anchorEl: PropTypes.object,
  open: PropTypes.bool.isRequired,
  hoveredRow: PropTypes.array.isRequired,
};

export default MappingsList;
