import React from 'react';
import { CloseXS } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';
import { HvButton, HvGrid, HvLoading, HvTypography } from "@hitachivantara/uikit-react-core";
import { deleteParameter } from '../store/autoBindSlice';
import useStyles from "./styles";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Down } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { INPUT } from '@core/constants';

const AutoBindParameterMappings = () => {
  const dispatch = useDispatch();
  const classes = useStyles();
  const { t } = useTranslation();
  const targetNode = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const { mappings, shouldRefreshParameterMappings } = useSelector(
    (state) => {
      const store = state.autoBindStore;
      return {
        mappings: store.mappings,
        shouldRefreshParameterMappings: store.shouldRefreshParameterMappings
      }
    }
  );

  const onDeleteParameterMapping = (mapping) => {
    dispatch(deleteParameter(mapping));
  }

  return (<>
    {shouldRefreshParameterMappings && <HvLoading></HvLoading>}
    {!shouldRefreshParameterMappings &&
      mappings?.appliedMappings?.length !== 0 &&
      <Accordion
        className={classes.accordionHeader}
        classes={{ root: classes.accordionRoot }}
        defaultExpanded
      >
        <AccordionSummary
          expandIcon={<Down />}
          tabIndex={-1}
          className={classes.accordionContainer}
          classes={{ root: classes.rootSummary }}
        >
          <HvGrid container spacing={0}>
            <HvGrid item md={12} lg={12} xl={12}>
              <HvTypography>{t('Parameters')}</HvTypography>
            </HvGrid>
          </HvGrid>
        </AccordionSummary>
        <AccordionDetails className={classes.dataAccordionTable}>
          {mappings?.appliedMappings &&
            [...mappings?.appliedMappings]?.sort((a, b) => a?.order_number - b?.order_number)
              .map((mapping, index) => {
                const lastMapping = mappings?.appliedMappings.length - 1;
                let sourceborderStyle = classes.sourceInputDefaultStyle;
                let borderStyle = classes.targetInputDefaultStyle;
                if (mappings?.appliedMappings.length > 1) {
                  borderStyle = index === 0 ? classes.targetFirstInputDefaultStyle : index === lastMapping ? classes.targetLastInputDefaultStyle : classes.targetMiddleInputDefaultStyle
                  sourceborderStyle = index === 0 ? classes.sourceFirstInputDefaultStyle : index === lastMapping ? classes.sourceLastInputDefaultStyle : classes.sourceMiddleInputDefaultStyle
                }
                return <div className={classes.flexDisplay}>
                  <div className={sourceborderStyle}>
                    <img className={classes.paraInputIcon} alt="" src={mappings?.appliedMappings?.source_type === INPUT ? ICONS.AGGNODE : ICONS.INTNODE} />
                    <span className={classes.mappingText}>{mapping.source_node_name + "." + mapping.source_param_key}</span>
                  </div>
                  <span className={classes.indicatorIcon}><img className={classes.arrowIcon} alt='' src={ICONS.RIGHTARROW} /></span>
                  <div className={borderStyle}>
                    <img className={classes.paraInputIcon} alt="" src={mappings?.appliedMappings?.source_type === INPUT ? ICONS.AGGNODE : ICONS.INTNODE} />
                    <span className={classes.mappingText}>{targetNode?.nodeDetails?.data?.label + "." + mapping.target_param_key}</span>
                  </div>
                  <HvButton category="ghost" icon className={classes.closeButton} onClick={() => { onDeleteParameterMapping(mapping); }} ><CloseXS iconSize="S"></CloseXS></HvButton>
                </div>
              })
          }
        </AccordionDetails>
      </Accordion>
    }
  </>)
};

export default AutoBindParameterMappings;