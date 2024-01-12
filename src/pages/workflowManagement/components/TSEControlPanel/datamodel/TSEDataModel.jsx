
import React, { useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { HvGrid, HvTypography, HvButton } from "@hitachivantara/uikit-react-core";
import { Down } from "@hitachivantara/uikit-react-icons";
import useStyles from "./groupstyles";

import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import { Add, Delete } from "@hitachivantara/uikit-react-icons";
import Parameter from "@components/dataModel/dataModelTable/Parameter";
import {
  addGroup, deleteGroup, addRuleTarget,removeRuleTarget
} from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import { getValueByPath } from "@pages/workflowManagement/components/workspaceCanvas/store/store.utils";
import { MODEL_KEYS, EMPTY_VALUE, OBJECT, DEFAULT_VALUE, TSEMODEL_KEYS, ARCHIVED, MARK_SUCCESS } from "@core/constants";
import DeleteConfirmatioView from "@components/appBar/component/DeleteConfirmationModal/DeleteConfirmatioView";

function TSEDataModel() {
  const styling = useStyles();
  const dispatch = useDispatch();
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);

  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === ARCHIVED);
  const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
  const nodeStatus = useSelector(
    (state) => state.workspaceStore.canvas.selectedNode.nodeStatus
  );
  const [deleteGroupData, setDeleteGroupData] = useState({index:-1,keyPath:'',reorderGroups:false});
  const [openDeleteConfirmationModal, setOpenDeleteConfirmationModal] = useState(false);
  const makeInActive = nodeStatus === MARK_SUCCESS;
  const makeHide = (isPublished || workspaceOutdated === ARCHIVED || isProjectArchived || isViewerRole || isProjectArchived) ;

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
    const {INDOOR,ROOM_HALL,MAIN_CIRCUIT,INDOOR_ENV_TYPE,INDOOR_ENV_TYPEDAT,OUTDOOR,OUTDOOR_PARAMETERS} = TSEMODEL_KEYS
    const [maxi_temp,maxi_24h_avg_temp,mini_temp] = OUTDOOR_PARAMETERS;
    evt.stopPropagation();
    
    const allSubGroups = getAllSubGroups(parentObject);
    const nextOrder = getNextOrder(allSubGroups);
    const template = getValueByPath(InputGroups,parentObject?.actions?.add?.templatePath)

    const newTarget=`${INDOOR}.${nextOrder}-${ROOM_HALL}.${nextOrder}-${MAIN_CIRCUIT}.${nextOrder}-${INDOOR_ENV_TYPE}.${nextOrder}-${INDOOR_ENV_TYPEDAT}.${MODEL_KEYS.isEnabled}`
    dispatch(addRuleTarget({ index:0, rulePath:`${OUTDOOR}.${maxi_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, value: newTarget}))
    dispatch(addRuleTarget({ index:0, rulePath:`${OUTDOOR}.${maxi_24h_avg_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, value: newTarget }))
    dispatch(addRuleTarget({ index:0, rulePath:`${OUTDOOR}.${mini_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, value:  newTarget }))
 
    const newGroup = JSON.stringify(template).replaceAll(parentObject?.actions?.add?.replacePattern,nextOrder);
    const [newKey,newValue] = Object.entries(JSON.parse(newGroup))[0]
      dispatch(addGroup({ keyPath, key: newKey, value: newValue }))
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
    const {INDOOR,ROOM_HALL,MAIN_CIRCUIT,INDOOR_ENV_TYPE,INDOOR_ENV_TYPEDAT,OUTDOOR,OUTDOOR_PARAMETERS} = TSEMODEL_KEYS
    const [maxi_temp,maxi_24h_avg_temp,mini_temp] = OUTDOOR_PARAMETERS;
    dispatch(deleteGroup({ keyPath: deleteGroupData.keyPath, deleteReOrder: deleteGroupData.deleteReOrder }));
    
    const deleteTarget=`${INDOOR}.${deleteGroupData.index}-${ROOM_HALL}.${deleteGroupData.index}-${MAIN_CIRCUIT}.${deleteGroupData.index}-${INDOOR_ENV_TYPE}.${deleteGroupData.index}-${INDOOR_ENV_TYPEDAT}.${MODEL_KEYS.isEnabled}`
    dispatch(removeRuleTarget({ index:0, rulePath:`${OUTDOOR}.${maxi_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, value: deleteTarget}))
    dispatch(removeRuleTarget({ index:0, rulePath:`${OUTDOOR}.${maxi_24h_avg_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, value: deleteTarget }))
    dispatch(removeRuleTarget({ index:0, rulePath:`${OUTDOOR}.${mini_temp}.${MODEL_KEYS.value}.${MODEL_KEYS.rules}`, value:  deleteTarget }))
 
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
                      <HvTypography>{group.displayName}</HvTypography>
                      <div id="actions" className={styling.accordionActionsStyle}>
                        {canAddGroup && !makeHide &&
                          <HvButton
                            id="add-group-btn"
                            startIcon={<Add />}
                            variant="secondaryGhost"
                            onClick={(evt) => addSubGroup(evt, group, keyPath)}
                            disabled={!group.actions.add.isEnabled || makeInActive}
                          >
                            {group.actions.add.label}
                          </HvButton>
                        }
                        {canDeleteGroup && groups.length > 1 && !makeHide &&
                          <HvButton
                            id="delete-group-btn"
                            endIcon={<Delete semantic="sema4" />}
                            variant="secondaryGhost"
                            onClick={(evt) =>deleteSubGroup(evt,group.order,keyPath, group?.actions?.delete.reorder_groups)}
                            disabled={makeInActive}
                          ></HvButton>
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
      {getAccordion(EMPTY_VALUE, InputGroups, -10)}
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
};
TSEDataModel.defaultProps = {
  aggregatorPanel: false,
};

export default React.memo(TSEDataModel);
