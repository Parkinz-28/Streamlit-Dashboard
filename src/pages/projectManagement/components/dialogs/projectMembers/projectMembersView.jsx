import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useProjectMembers from "./useProjectMembers";
import {
  HvButton,
  HvGrid,
  HvInput,
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvPanel,
  HvTableContainer
} from "@hitachivantara/uikit-react-core";
import Divider from '@mui/material/Divider';
import { People, Add } from "@hitachivantara/uikit-react-icons"
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import UserListView from "../../../../../components/userDetailsListView/UserListView";

const useStyles = makeStyles((theme) => ({
    studyGroupLeftPanel: {
        padding : '0 12px',
        borderRight: `3px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    dialogBorder: {
        borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        borderRight: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
        padding: 15,
        width: 'auto'
      },
    groups: {
        display: 'flex',
        flexDirection: 'column'
    },
    dialogPopUp: {
        "& .HvDialog-paper": {
            minWidth: '800px',
        },
        "& .HvDialog-closeButton": {
            display:'none'
        }
    },
    listSelectedColor: {
			background: theme.hv.palette.accent.acce5
		},
    addMemberBtn: {
      padding: '20px 0px 20px 23px',
    },
    searchBox: {
      padding: '20px 20px 0px 0px'
    },
    memberTable: {
      display:'flex',
      overflowX: 'auto'
    },
    dialogActions: {
      margin: '0 20px',
      padding: '20px 0'
    }
}));

function ProjectMembers(props) {
    const {
        handleCancelDialog,
        roleSelected,
        setRoleSelected,
        selectedAccess,
        project_id,
        onSearch, 
        search
    } = useProjectMembers(props);

  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const styling = useStyles();

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="projectMembers"
        open={props.openDialog}
        onClose={handleCancelDialog}
        className={styling.dialogPopUp}
      >
        <HvGrid spacing={0} container>
          <HvGrid item md={9}>
            <HvDialogTitle customIcon={<People />}>
              {t("ProjectMemnerLabel")}
            </HvDialogTitle>
            </HvGrid>
            <HvGrid item md={3}>
            <HvInput
              className={`${appStyles.inputDefaultStyle} ${styling.searchBox}`}
              type="search"
              placeholder="Search"
              onEnter={(e, value) => onSearch(e, value)}
            />
            </HvGrid>
        </HvGrid>

        <HvPanel className={styling.memberTable}>
          <HvGrid container spacing={0} className={styling.dialogBorder}>
            <HvGrid item>
                  <HvButton onClick={() => {setRoleSelected("PROJECT_MANAGER")}} className={roleSelected === t('PROJECT_MANAGER') ? styling.listSelectedColor : ''} category="ghost">{t("Managers")}</HvButton>
                  <HvButton onClick={() => {setRoleSelected("PROJECT_ENGINEER") }} className={roleSelected === t('PROJECT_ENGINEER') ? styling.listSelectedColor : ''} category="ghost">{t("Engineers")}</HvButton>
            </HvGrid>
          </HvGrid>

          <HvTableContainer className={styling.projectGroupPanel}>
            <UserListView searchString={search} pagination={false} selectedAccess={selectedAccess} studyId={project_id} role={roleSelected}/>
            <HvButton className={styling.addMemberBtn} startIcon={<Add />} category="ghost" aria-label="Add">
            {t("AddMember")}
          </HvButton>
          <Divider className={styling.dividerBorder}></Divider>
          </HvTableContainer>
          
        </HvPanel>
        

        <HvDialogActions className={styling.dialogActions}>
          <HvButton id="close" category="ghost" onClick={handleCancelDialog}>
            {t("Close")}
          </HvButton>
          <HvButton id="save" category="primary">
            {t("Save")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
}

export default ProjectMembers;
