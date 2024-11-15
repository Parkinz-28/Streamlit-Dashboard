import React from 'react';
import { HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { Add } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import MmntArresterButtonComp from './MmntArresterButtonComp';
import {
  MMT_TASKID,
  INDEX_MATCH
} from "@core/constants";
import { useSelector } from "react-redux";
import { projectStatus } from "@core/enums";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import useControlPermissionService from '@core/controls/useControlPermissionService';
import { AccessData } from '@core/controlAccessIds';
import { css } from '@emotion/css';

const styles ={
  buttonsWrapper: css({
    display: "flex",
    width: "98%",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  }),
  buttonsHeight: css({
    height: "89%",
  }),
  buttonsCenter: css({
    height: "50%",
  }),
  tableIcon: css({
    marginLeft: 8,
    marginRight: 8,
  }),
  buttonsGroup: css({
    backgroundColor: theme.colors.atmo2,
    marginBottom: "10px",
  }),
  generateTable: css({
    border: `1px solid ${theme.colors.primary}`,
    borderRadius: 2,
    color: theme.colors.primary,
    "&:hover": {
      border: `1px solid ${theme.colors.primary}`,
      borderRadius: 2,
    },
    "& .HvButton-startIcon":{
      marginLeft: "0px",
      marginRight: "-5px",
      width: 32
    }
  }),
  addButton: css({
    padding: "7px 16px"
  }),
  warningMsgStyle: css({
    paddingTop: 20
  }),
  disableBtn: css({
    backgroundColor: "unset !important"
  })
};

const MmntArresterInitialButton = ({
    panelToggle,
    modelData,
    onAddParameterClick,
    onGenerateTableClick,
  }) => {
    const { t } = useTranslation();
    const { taskId, studyResourceGroupId } = useSelector((state) => {
      const nodeDetails = state.workspaceStore.canvas.selectedNode?.nodeDetails;
      return {
        taskId: nodeDetails.data?.taskId,
        studyResourceGroupId: nodeDetails?.data?.study_resource_group_id
      };
    });
  
    const { getControlPermission }=useControlPermissionService();
    const isPublished = useSelector((state) => state.workspaceStore.isPublished);
    const hasAccess = getControlPermission(AccessData.arresterTableAccess.accessId) && !isPublished;
    const additionalConfiguration = useSelector((state) => state.workspaceStore.canvas.selectedNode?.additional_configuration);
  
    const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
  
    const classes = styles;
    const isAddParameterButtonVisible = MMT_TASKID.includes(taskId) || modelData.input === null;
    const isGenerateTableButtonVisible = arresterTaskIdExists(studyResourceGroupId);
    const isProjectArchived = currentProjectStatus === projectStatus.Archived.toUpperCase() || workspaceOutdated === projectStatus.Archived.toUpperCase() || isPublished;
  
    const tableIconAlt = isProjectArchived ? t("ArchivedTableIconAlt") : t("ActiveTableIconAlt");
    const tableIconSrc = isProjectArchived || !hasAccess ? ICONS.TABLE : ICONS.BLUEARRESTERTABLE;
    const indexMatchType = additionalConfiguration?.ControlPanelType === INDEX_MATCH;
    const isAddParameterBtnDisabled = useSelector((state) =>  state.workspaceStore.canvas.selectedNode.possibleSources.length === 0) ;
    const isDisabled = !hasAccess || isAddParameterBtnDisabled;
    
    let buttonProps;
      switch (true) {
        case isAddParameterButtonVisible:
          buttonProps = {
          id: "MMnT-add-parameter",
          category: "secondaryGhost",
          onClick: onAddParameterClick,
          startIcon: <Add />,
          iconSrc: ICONS.ATTHERATE,
          iconAlt: t("AddParameterIconAlt"),
          className: classes.buttonsGroup,
          label: t("AddParameters"),
          disabled: isDisabled
        };
         break;
        case isGenerateTableButtonVisible: 
          buttonProps = {
          id: "generate-table-btn",
          category: "secondaryGhost",
          disabled: !hasAccess,
          onClick: onGenerateTableClick,
          iconSrc: ICONS.TABLE,
          iconAlt: t("GenerateTableIconAlt"),
          className: classes.generateTable,
          startIcon: (
            <span className={classes.tableIcon}>
              <img
                alt={tableIconAlt}
                src={tableIconSrc}
              />
            </span>
          ),
          label: t("GenerateTable")
        };
         break;
        case indexMatchType :
          buttonProps = {
          id: "Index-Match-parameter",
          category:"primarySubtle",
          iconSrc: isDisabled ? ICONS.NOPARAMETERS : ICONS.NO_PARAMETER_BLUE,
          iconAlt: t("AddParameterIconAlt"),
          className: `${(isDisabled) && classes.disableBtn} ${classes.addButton}`,
          label: t("AddParameters"),
          disabled: isDisabled,
        };
          break;
        default:
          buttonProps = null;
      }
    return (
      <div className={`${classes.buttonsWrapper} ${panelToggle ? classes.buttonsHeight : classes.buttonsCenter}`}>
        {buttonProps && <MmntArresterButtonComp {...buttonProps} />}
        { hasAccess && isAddParameterBtnDisabled && (
          <HvTypography className={classes.warningMsgStyle} variant="placeholderText">
            {`${indexMatchType ? t("SourcesErrorMsg") : t("NoTaskAvailableOnCanvas")}`}
          </HvTypography>
        )}
      </div>
    );
  };
  
  MmntArresterInitialButton.propTypes = {
    panelToggle: PropTypes.bool.isRequired,
    modelData: PropTypes.object,
    onAddParameterClick: PropTypes.func.isRequired,
    onGenerateTableClick: PropTypes.func.isRequired
  };
  
  export default MmntArresterInitialButton;