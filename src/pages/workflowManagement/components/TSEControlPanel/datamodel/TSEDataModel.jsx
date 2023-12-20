
import React from "react";
import PropTypes from "prop-types";
import { modelKeys } from "@core/constants";
import { useDispatch, useSelector } from "react-redux";
import { HvGrid, HvTypography, HvButton } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import useStyles from "./groupstyles";

import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Add, Delete } from "@hitachivantara/uikit-react-icons";
import Parameter from "@components/dataModel/dataModelTable/Parameter";
import {
  addGroup, deleteGroup
} from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { EMPTY_VALUE, OBJECT, DEFAULT_VALUE } from "@core/constants";

function TSEDataModel() {
  const styling = useStyles();
  const dispatch = useDispatch();
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);

  const addSubGroup = (evt, parentObject, keyPath) => {
    evt.stopPropagation();
    const updateDefault = (obj) => {
      if (typeof obj === OBJECT && obj !== null) {
        if (DEFAULT_VALUE in obj) {
          obj.value = obj.defaultValue;
        }
        for (const key in obj) {
          updateDefault(obj[key]);
        }
      }
      return obj;
    };

    const allSubGroups = Object.values(JSON.parse(JSON.stringify(parentObject)))
      .filter((item) => item.type === modelKeys.Group)
      .sort(([__,aitem], [_,bitem]) => aitem.order - bitem.order);
    const nextOrder = allSubGroups.reduce((max, obj) => Math.max(max, obj.order), 0) + 1;

        const [firstGroupKey, firstGroupValue] = Object.entries(JSON.parse(JSON.stringify(parentObject)))
      .find(([_,item]) => item.type === modelKeys.Group);
    const newKey = firstGroupKey.split('-')[0] + '-' + (nextOrder);
    if (firstGroupValue) {
      const newObj = updateDefault(firstGroupValue);
      dispatch(addGroup({ keyPath, key: newKey, value: { ...newObj, order: nextOrder } }))
      setTimeout(()=>{
        const element = document.getElementById(newKey);
        element.scrollIntoView({ behavior:'smooth',block:'end',inline:'nearest'}); 
      },10)
    }
  }

  const deleteSubGroup = (evt, keyPath,deleteReOrder) => {
    evt.stopPropagation();
    dispatch(deleteGroup({ keyPath,deleteReOrder }))
  }

  const displayParametersByGroup = (parentKeyPath, groupDetails, groupKey, groupPaddingLeft) => {
    const parameters = Object.entries(groupDetails)
      .filter(([_, item]) => item.type === modelKeys.Parameter)
      .sort(([__,aitem], [_,bitem]) => aitem.order - bitem.order);

    return parameters?.map(([parameterKey, parameter]) => {
      return (
        <Parameter
          key={parameterKey}
          groupKey={groupKey}
          parameterKey={parameterKey}
          parameterDetails={parameter}
          keyPath={parentKeyPath + '.' + parameterKey}
          parentPaddingLeft={groupPaddingLeft}
        />
      );
    });
  };

  const getAccordion = (parentKeyPath, parentObject, parentPaddingLeft) => {
    if (parentObject) {
      const groups = Object.entries(JSON.parse(JSON.stringify(parentObject)))
        .filter(([_, item]) => item.type === modelKeys.Group);
        return groups
        .sort(([__,aitem], [_,bitem]) => aitem.order - bitem.order)
        .map(([groupKey, group]) => {
          const keyPath = parentKeyPath.length ? parentKeyPath + '.' + groupKey : groupKey;
          const canAddGroup = group?.actions && group.actions.add;
          const canDeleteGroup = group?.actions && group.actions.delete;
          const groupPaddingLeft = parentPaddingLeft + 20;
          return (
            <Accordion
              id={groupKey}
              className={styling.accordionHeader}
              classes={{ root: styling.accordionRoot }}
              defaultExpanded
            >
              <AccordionSummary
                expandIcon={<Down />}
                tabIndex={-1}
                className={styling.accordionContainer}
                style={{ paddingLeft: groupPaddingLeft }}
              >
                <HvGrid container spacing={0}>
                  <HvGrid item md={12} lg={12} xl={12}>
                    <div className={styling.accordionHeaderStyle}>
                      <HvTypography>{group.displayName}</HvTypography>
                      <div id="actions" className={styling.accordionActionsStyle}>
                        {canAddGroup &&
                          <HvButton
                            id="add-group-btn"
                            startIcon={<Add />}
                            variant="secondaryGhost"
                            onClick={(evt) => addSubGroup(evt, group, keyPath)}
                          >
                            {group.actions.addLabel}
                          </HvButton>
                        }
                        {canDeleteGroup && groups.length > 1 && <Delete semantic="sema4" onClick={(evt) => deleteSubGroup(evt, keyPath, group.actions.delete_reorder)} />}
                      </div>
                    </div>
                  </HvGrid>
                </HvGrid>
              </AccordionSummary>
              <AccordionDetails className={styling.dataAccordionTable}>
                {getAccordion(keyPath, group, groupPaddingLeft)}
                {displayParametersByGroup(keyPath, group, groupKey, groupPaddingLeft)}
              </AccordionDetails>
            </Accordion>
          );
        });
    }
  };

  return (
    <>
      {getAccordion(EMPTY_VALUE, InputGroups, -10)}
    </>
  );
}

TSEDataModel.propTypes = {
  aggregatorPanel: PropTypes.bool,
};
TSEDataModel.defaultProps = {
  aggregatorPanel: false,
};

export default React.memo(TSEDataModel);
