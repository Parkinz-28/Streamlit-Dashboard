
import React, { useState,useMemo} from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { HvGrid, HvEmptyState, HvLoading, HvOverflowTooltip} from "@hitachivantara/uikit-react-core";
import styles from "./groupstyles";

import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Add, Delete,Info ,Down} from "@hitachivantara/uikit-react-icons";
import Parameter from "@components/dataModel/dataModelTable/Parameter";
import {
  addGroup, deleteGroup, addRule, removeRule
} from "@pages/workflowManagement/components/store/workspaceSlice";
import { useSearchParams } from "react-router-dom";
import { getValueByPath } from "@pages/workflowManagement/components/store/store.utils";
import { MODEL_KEYS, EMPTY_VALUE, OBJECT, DEFAULT_VALUE, TSEMODEL_KEYS, MARK_SUCCESS, ID} from "@core/constants";
import DeleteConfirmatioView from "@components/appBar/component/DeleteConfirmationModal/DeleteConfirmatioView";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { applySearchOnGroups } from "@core/utilities/searchDataModelUtilities";
import { useTranslation } from "react-i18next";
import useCanvasLocked from "@customHooks/useCanvasLocked";

function TSEDataModel(props) {
  const { searchText } = props;
  const { t } = useTranslation();
  const styling = styles;
  const dispatch = useDispatch();
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const { isCanvasLocked } = useCanvasLocked();
  const [searchParams] = useSearchParams();
  const taskInstanceId = searchParams?.get(ID);
  
  const nodeStatus = useSelector(
    (state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]
  );

  const [deleteGroupData, setDeleteGroupData] = useState({index:-1,keyPath:'',reorderGroups:false});
  const [openDeleteConfirmationModal, setOpenDeleteConfirmationModal] = useState(false);

  const makeInActive = nodeStatus === MARK_SUCCESS;

  const filteredGroups = useMemo(() => {
    return applySearchOnGroups(InputGroups,searchText)
  }, [InputGroups, props.searchText]);

  const getAllSubGroups = (parentObject) => {
    return Object.values(JSON.parse(JSON.stringify(parentObject))).filter((item) => item.type === MODEL_KEYS.Group);
  };

  const getNextOrder = (allSubGroups) => { return allSubGroups.reduce((max, obj) => Math.max(max, obj.order), 0) + 1; };

  const updateDisplayNameAndValue = (obj, nextOrder) => {
    if (MODEL_KEYS.Group in obj || MODEL_KEYS.Parameter in obj) {
      obj.displayName = `${obj.displayName.split(' ')[1]} ${nextOrder}`;
    }
    if (DEFAULT_VALUE in obj) {
      obj.value = obj.defaultValue;
    }
  };

  const updateIsEnabled = (obj, key) => {
    if (obj[key]?.hasOwnProperty(MODEL_KEYS.isEnabled)) {
      obj[key].isEnabled = false;
      if (key.includes(TSEMODEL_KEYS.INDOOR_ENV_TYPEDAT)) {
        obj[key].isEnabled = true;
      }
    }
  }

  const updateWithNewKey =(obj,keyparts,nextOrder,key,newKey)=>{
    if (keyparts.length > 1) {
      const allowUpdatedisplayName = obj?.actions && obj?.actions?.allowUpdateDisplayName;
      if(allowUpdatedisplayName){
        const displayparts = obj.displayName.split(' ');
        obj.displayName = `${displayparts[0]} ${nextOrder}`
      }
      
      obj[newKey] = obj[key];
      delete obj[key];
    }
  }

  const updateDefault = (obj, nextOrder) => {
    if (typeof obj === OBJECT && obj !== null) {
      updateDisplayNameAndValue(obj, nextOrder);
      for (const key in obj) {
        updateIsEnabled(obj,key);
        updateDefault(obj[key], nextOrder);
      }
    }
    return obj;
  };

  const updateKeys = (obj, nextOrder) => {
    for (let key in obj) {
      const keyparts = key.split('-');
      const newKey = keyparts.length > 1 ? `${nextOrder}-${keyparts[1]}` : key;
      updateWithNewKey(obj, keyparts, nextOrder, key, newKey)
      if (typeof obj[newKey] === OBJECT && obj[newKey] !== null) {
        obj[newKey] = updateKeys(obj[newKey], nextOrder);
      }
    }
    return obj;
  };

  const addSubGroup = (evt, parentObject, keyPath) => {
    const { OUTDOOR,OUTDOOR_PARAMETERS,OUTDOOR_RULES_TEMPLATE } = TSEMODEL_KEYS
    const [maxi_temp,maxi_24h_avg_temp,mini_temp] = OUTDOOR_PARAMETERS;
    evt.stopPropagation();
    
    const allSubGroups = getAllSubGroups(parentObject);
    const nextOrder = getNextOrder(allSubGroups);
    const template = getValueByPath(InputGroups,parentObject?.actions?.add?.templatePath)
    const newOutDoorRule = JSON.parse(JSON.stringify(InputGroups[OUTDOOR_RULES_TEMPLATE]).replaceAll(parentObject?.actions?.add?.replacePattern,nextOrder));
    const newGroup = JSON.stringify(template).replaceAll(parentObject?.actions?.add?.replacePattern,nextOrder);
    const [newKey,newValue] = Object.entries(JSON.parse(newGroup))[0]
    dispatch(addGroup({ keyPath, key: newKey, value: newValue }))
    dispatch(addRule({ rulePath:`${OUTDOOR}.${maxi_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, newRule:  newOutDoorRule }))
    dispatch(addRule({ rulePath:`${OUTDOOR}.${maxi_24h_avg_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, newRule:  newOutDoorRule }))
    dispatch(addRule({ rulePath:`${OUTDOOR}.${mini_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, newRule:  newOutDoorRule }))
    
    setTimeout(() => {
        const element = document.getElementById(newKey);
        element.scrollIntoView({ behavior: 'smooth', block: 'end', inline: 'nearest' });
      }, 10)
  }

  const deleteSubGroup = (evt,index, keyPath,reorderGroups) => {
    evt.stopPropagation();
    setDeleteGroupData({index,keyPath,reorderGroups})
    setOpenDeleteConfirmationModal(true);
  }

  const handleDeleteRoom = () => {
    const {OUTDOOR,OUTDOOR_PARAMETERS} = TSEMODEL_KEYS
    const [maxi_temp,maxi_24h_avg_temp,mini_temp] = OUTDOOR_PARAMETERS;
    dispatch(deleteGroup({ keyPath: deleteGroupData.keyPath, deleteReOrder: deleteGroupData.deleteReOrder }));
    
    dispatch(removeRule({ index:deleteGroupData.index, rulePath:`${OUTDOOR}.${maxi_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`}))
    dispatch(removeRule({ index:deleteGroupData.index, rulePath:`${OUTDOOR}.${maxi_24h_avg_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}` }))
    dispatch(removeRule({ index:deleteGroupData.index, rulePath:`${OUTDOOR}.${mini_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}` }))
 
    setOpenDeleteConfirmationModal(false);
  }

  const displayParametersByGroup = (parentKeyPath, groupDetails, groupKey, groupPaddingLeft) => {
    const parameters = Object.entries(groupDetails)
      .filter(([_, item]) => item.type === MODEL_KEYS.Parameter)
      .sort(([__, aitem], [_, bitem]) => aitem.order - bitem.order);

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
        .filter(([_, item]) => item.type === MODEL_KEYS.Group);
      return groups
        .sort(([__, aitem], [_, bitem]) => aitem.order - bitem.order)
        .map(([groupKey, group]) => {
          const keyPath = parentKeyPath.length ? parentKeyPath + '.' + groupKey : groupKey;
          const canAddGroup = group?.actions && group.actions?.add;
          const canDeleteGroup = group?.actions && group.actions?.delete;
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
                     <HvOverflowTooltip
                       tooltipsProps={{
                          classes:{
                             tooltip:styling.tooltipMaxHeight,
                          }
                        }}
                        data={group.displayName} 
                     />
                      <div id="actions" className={styling.accordionActionsStyle}>
                        {canAddGroup && !isCanvasLocked &&
                          <HvButtonWrapper {...AccessData.inputPanelAccess}
                            andAccess={!group.actions.add.isEnabled || makeInActive}
                            accessType={AccessType.visibility}
                            id="add-group-btn"
                            startIcon={<Add />}
                            variant="secondaryGhost"
                            onClick={(evt) => addSubGroup(evt, group, keyPath)}
                          >
                            {group.actions.add.label}
                          </HvButtonWrapper>
                        }
                        {canDeleteGroup && groups.length > 1 && !isCanvasLocked &&
                          <HvButtonWrapper {...AccessData.inputPanelAccess}
                            icon
                            andAccess={makeInActive}
                            id={`${keyPath}-delete-group-btn`}
                            endIcon={<Delete color="negative" />}
                            variant="negativeGhost"
                            onClick={(evt) =>deleteSubGroup(evt,group.order,keyPath, group?.actions?.delete.reorder_groups)}
                          ></HvButtonWrapper>
                        }
                        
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
      {Object.keys(filteredGroups)?.length > 0 && getAccordion(EMPTY_VALUE, filteredGroups, -10)}
      {Object.keys(filteredGroups)?.length === 0 && InputGroups && props.searchText && <HvEmptyState className={styling.searchtext} message={t("ControlPanel.SearchEmptyMessage",{ searchText:props.searchText })} icon={<Info />}/>}
      {Object.keys(filteredGroups)?.length === 0 && !InputGroups && <HvLoading className={styling.loading} /> }
      {openDeleteConfirmationModal && (
        <DeleteConfirmatioView
          openDeleteConfirmationModal={openDeleteConfirmationModal}
          setOpenDeleteConfirmationModal={setOpenDeleteConfirmationModal}
          onDelete={(evt) => handleDeleteRoom()}
        />
      )}
    </>
  );
}

TSEDataModel.propTypes = {
  aggregatorPanel: PropTypes.bool,
  searchText: PropTypes.string,
};

export default React.memo(TSEDataModel);
