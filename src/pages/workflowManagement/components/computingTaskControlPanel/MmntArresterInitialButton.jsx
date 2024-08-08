import React from 'react';
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { Add } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import MmntArresterButtonComp from './MmntArresterButtonComp';
import {
  MMT_TASKID,
  ROLE_PRIVILEGES
} from "@core/constants";
import { useSelector } from "react-redux";
import { projectStatus } from "@core/enums";
import { arresterTaskIdExists } from "@core/utilities/arresterTableUtilities";
import { checkPrivileges } from "@core/utilities/privileges";
import { useParams } from "react-router-dom";

const useStyles = makeStyles((theme) => ({
  buttonsWrapper: {
    display: "flex",
    width: "98%",
    justifyContent: "center",
    marginRight: "10px",
    alignItems: "center",
    flexFlow: "column",
  },
  buttonsHeight: {
    height: "89%",
  },
  buttonsCenter: {
    height: "50%",
  },
  tableIcon: {
    marginLeft: 8,
    marginRight: 8,
  },
  buttonsGroup: {
    backgroundColor: `${theme.hv.palette.atmosphere.atmo2}`,
    marginBottom: "10px",
  },
  generateTable: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    borderRadius: 2,
    color: `${theme.hv.palette.accent.acce2}`,
    "&:hover": {
      border: `1px solid ${theme.hv.palette.accent.acce2}`,
      borderRadius: 2,
    },
  },
}));

const MmntArresterInitialButton = ({
    panelToggle,
    modelData,
    disableMMntAddParameterBtn,
    onAddParameterClick,
    onGenerateTableClick,
  }) => {
    const { t } = useTranslation();
    const { urlProjectId } = useParams();
    const { taskId, studyResourceGroupId } = useSelector((state) => {
      const nodeDetails = state.workspaceStore.canvas.selectedNode?.nodeDetails;
      return {
        taskId: nodeDetails.data?.taskId,
        studyResourceGroupId: nodeDetails?.data?.study_resource_group_id
      };
    });
  
    const currentProjectStatus = useSelector((state) => state.workspaceStore.selectedProject.projectStatus);
    const workspaceOutdated = useSelector((store) => store.workSpaceSaveInfo.workspaceOutdated);
    const isPublished = useSelector((state) => state.workspaceStore.isPublished);
    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
    const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
    const checkEditWorkSpacePriv = checkPrivileges(getPrivilegesData, ROLE_PRIVILEGES.EDIT_WORKSPACE, urlProjectId !== undefined ? parseInt(urlProjectId) : 0);
  
    const classes = useStyles();
  
    const isAddParameterButtonVisible = MMT_TASKID.includes(taskId) || modelData.input === null;
    const isGenerateTableButtonVisible = arresterTaskIdExists(studyResourceGroupId);
    const noTasksAvailable = !disableMMntAddParameterBtn.length;
    const isProjectArchived = currentProjectStatus === projectStatus.Archived.toUpperCase() || workspaceOutdated === projectStatus.Archived.toUpperCase() || isPublished;
  
    const tableIconAlt = isProjectArchived ? t("ArchivedTableIconAlt") : t("ActiveTableIconAlt");
    const tableIconSrc = isProjectArchived ? ICONS.TABLE : ICONS.BLUEARRESTERTABLE;
  
    const buttonProps = isAddParameterButtonVisible
      ? {
          id: "MMnT-add-parameter",
          category: "ghost",
          disabled: !disableMMntAddParameterBtn.length || isProjectArchived || isViewerRole || !checkEditWorkSpacePriv,
          onClick: onAddParameterClick,
          startIcon: <Add />,
          iconSrc: ICONS.ATTHERATE,
          iconAlt: t("AddParameterIconAlt"),
          className: classes.buttonsGroup,
          label: t("AddParameters")
        }
      : isGenerateTableButtonVisible
      ? {
          id: "generate-table-btn",
          category: "secondary",
          disabled: isProjectArchived || !checkEditWorkSpacePriv,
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
        }
      : null;
  
    return (
      <div className={`${classes.buttonsWrapper} ${panelToggle ? classes.buttonsHeight : classes.buttonsCenter}`}>
        {buttonProps && <MmntArresterButtonComp {...buttonProps} />}
        {noTasksAvailable && (
          <HvTypography variant="placeholderText">
            {t("NoTaskAvailableOnCanvas")}
          </HvTypography>
        )}
      </div>
    );
  };
  
  MmntArresterInitialButton.propTypes = {
    panelToggle: PropTypes.bool.isRequired,
    modelData: PropTypes.object,
    disableMMntAddParameterBtn: PropTypes.array,
    onAddParameterClick: PropTypes.func.isRequired,
    onGenerateTableClick: PropTypes.func.isRequired,
  };
  
  export default MmntArresterInitialButton;