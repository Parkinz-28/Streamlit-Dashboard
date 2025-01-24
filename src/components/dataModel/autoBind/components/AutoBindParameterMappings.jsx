import React, { useState } from 'react';
import { CloseXS } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';
import { HvButton, HvGrid, HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import { deleteParameter } from '../store/autoBindSlice';
import styles from "./styles";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Down } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { INPUT, VALIDATION_ERROR, INTEGRATOR } from '@core/constants';
import Popper from "@mui/material/Popper";
import useAutoBindSources from './useAutoBindSources';
import { v4 as uuidv4 } from 'uuid';
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import SubMaps from './SubMaps';

const AutoBindParameterMappings = (props) => {
  const dispatch = useDispatch();
  const classes = styles;
  const { t } = useTranslation();
  const { uid } = uuidv4();
  const [expanded, setExpanded] = useState(false);
  const targetNode = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const { mappings, selectedSourceNodes } = useSelector(
    (state) => {
      const store = state.autoBindStore;
      return {
        mappings: store.mappings,
        selectedSourceNodes: store.selectedSourceNodes || [],
      }
    }
  );
  const {
    onMouseHover,
    onMouseHoverExit,
    anchorEl,
    open,
    hoveredRow,
    isDataLoading,
    parametersLoading,
    subMapsLoading
  } = useAutoBindSources(props);

  const handleExpandChange = () => {
    setExpanded(!expanded);
  }
  const onDeleteParameterMapping = (mapping) => {
    dispatch(deleteParameter(mapping));
  }
  const selectedSources = selectedSourceNodes.filter((s) => s.sourceInstance !== null);
  const hasSources = selectedSources.length > 0
  const getDisplayName = (displayName,key) =>{
    if(displayName === null){
      return key;
    }
    return displayName;
  }
  return (<>
    {!subMapsLoading && hasSources && <SubMaps noofSources={selectedSources?.length}></SubMaps>}
    {(parametersLoading || subMapsLoading) && <HvLoading></HvLoading>}
    {!parametersLoading &&
      hasSources &&
      <Accordion expanded={expanded} onChange={handleExpandChange}
        className={classes.accordionHeader}
        classes={{ root: classes.accordionRoot }}
      >
        <AccordionSummary
          expandIcon={<Down />}
          tabIndex={-1}
          className={classes.accordionContainer}
          classes={{ root: classes.rootSummary }}
        >
          <HvGrid container spacing={0}>
            <HvGrid item md={12} lg={12} xl={12}>
              <HvTypography className={classes.parameterText}>{t('ControlPanel.Parameters')}</HvTypography>
            </HvGrid>
          </HvGrid>
        </AccordionSummary>
        <AccordionDetails className={classes.dataAccordionTable}>
          {mappings && mappings?.appliedMappings?.length > 0 &&
            [...mappings?.appliedMappings]?.sort((a, b) => {
              if (a?.target_group_order !== b?.target_group_order) {
                return a?.target_group_order - b?.target_group_order;
              }
              return a?.target_param_order - b?.target_param_order
            })
            .filter((a) => a?.validdatabinding === true)
              .map((mapping, index) => {
                const filteredMapping = mappings?.appliedMappings?.filter((a) => a?.validdatabinding === true);
                const lastMapping = filteredMapping?.length - 1;
                let sourceborderStyle = classes.sourceInputDefaultStyle;
                let borderStyle = classes.targetInputDefaultStyle;
                if (filteredMapping.length > 1) {
                  borderStyle = index === 0 ? classes.targetFirstInputDefaultStyle : index === lastMapping ? classes.targetLastInputDefaultStyle : classes.targetMiddleInputDefaultStyle
                  sourceborderStyle = index === 0 ? classes.sourceFirstInputDefaultStyle : index === lastMapping ? classes.sourceLastInputDefaultStyle : classes.sourceMiddleInputDefaultStyle
                }
                return <div className={classes.flexDisplay}>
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
              })
          }

          {/* To show skipped parameters */}
          {mappings?.appliedMappings?.length > 0 &&
            mappings?.appliedMappings?.some((a) => a?.validdatabinding === false) &&
            <HvGrid container spacing={1}>
              <HvGrid item md={12} lg={12} xl={12}>
                <HvTypography className={classes.incompatibleText}>{t('Incompatible')}</HvTypography>
              </HvGrid>
            </HvGrid>
          }
          {mappings && mappings?.appliedMappings?.length > 0 &&
              [...mappings?.appliedMappings]?.sort((a, b) => {
                if (a?.target_group_order !== b?.target_group_order) {
                  return a?.target_group_order - b?.target_group_order;
                }
                return a?.target_param_order - b?.target_param_order
              })
              .filter((a) => a?.validdatabinding === false)
              .map((mapping, index) => {
                const filteredMapping = mappings?.appliedMappings?.filter((a) => a?.validdatabinding === false);
                const lastMapping = filteredMapping?.length - 1;
                let sourceborderStyle = classes.sourceInputDefaultStyle;
                let borderStyle = classes.targetInputDefaultStyle;
                if (filteredMapping.length > 1) {
                  borderStyle = index === 0 ? classes.targetFirstInputDefaultStyle : index === lastMapping ? classes.targetLastInputDefaultStyle : classes.targetMiddleInputDefaultStyle
                  sourceborderStyle = index === 0 ? classes.sourceFirstInputDefaultStyle : index === lastMapping ? classes.sourceLastInputDefaultStyle : classes.sourceMiddleInputDefaultStyle
                }
                return <div key={`incompatible_${uid}`} className={classes.flexDisplay}>
                  <div className={sourceborderStyle}>
                    <img className={classes.paraInputIcon} alt="" src={mapping?.source_type === INPUT ? ICONS.INPUTICON : ICONS.OUTPUTICON} />
                    <span className={classes.mappingText}>{mapping?.source_node_name + "." + getDisplayName(mapping?.source_param_key_displayname,mapping?.source_param_key)}</span>
                  </div>
                  <span className={classes.indicatorIcon}><img className={classes.arrowIcon} alt='' src={ICONS.RIGHTARROW_DISABLED} /></span>
                  <div className={[borderStyle, classes.incompatibleDefaultStyle].join(" ")}>
                    <img className={classes.paraInputIcon} alt="" src={ICONS.INPUTICON} />
                    <span className={classes.mappingText}>{targetNode?.nodeDetails?.data?.label + "." + getDisplayName(mapping?.target_param_key_displayname,mapping?.target_param_key)}</span>
                  </div>
                  <HvButton id={index} variant="secondaryGhost" icon className={classes.closeButton}
                    onMouseOver={(e) => onMouseHover(e, mapping)} onMouseLeave={onMouseHoverExit} ><img id={index} className={classes.infoIcon} alt='' src={ICONS.DANGER} /></HvButton>
                </div>
              })
          }
          {!isDataLoading && mappings?.appliedMappings?.length === 0 &&
            <div className={classes.NoBindingsContainer}>
              <span className={classes.NoBindidng}><img alt='' src={ICONS.ATICON}/></span>
              <span className={classes.NoBindingMessage1}>{t("Autobind.NoBindings").toLocaleUpperCase()}</span>
              <span className={classes.NoBindingMessage2}>{t("Autobind.TryAdjustSourcesAndTargetMessage")}</span>
            </div>
          }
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
              [...hoveredRow]?.map((item,index) => {
                return (
                  <HvTypography
                    key={"message"+index}
                    className={classes.missingDescription}
                    variant="body"
                  >
                    {item}
                  </HvTypography>
                )
              }
              )}
          </Popper>
        </AccordionDetails>
      </Accordion>
    }
  </>)
};

export default React.memo(AutoBindParameterMappings);