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
  HvTableContainer,
  HvStack,
} from "@hitachivantara/uikit-react-core";
import { People, Add } from "@hitachivantara/uikit-react-icons";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import UserListView from "../../../../../components/userDetailsListView/UserListView";
import { NewMemberDialog } from "../../../../roleManagement/components";
import { SnackBarView } from "../../../../../components";
import { PRIVILEGES } from "../../../../../core/constants";

const useStyles = makeStyles((theme) => ({
  studyGroupLeftPanel: {
    padding: "0 12px",
    borderRight: `3px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  dialogBorder: {
    borderTop: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 15,
    width: "auto",
  },
  groups: {
    display: "flex",
    flexDirection: "column",
  },
  dialogPopUp: {
    "& .HvDialog-paper": {
      minWidth: "800px",
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  },
  listSelectedColor: {
    background: theme.hv.palette.accent.acce5,
    justifyContent: "left",
  },
  addMemberBtn: {
    padding: "20px 0px 20px 23px",
  },
  searchBox: {
    padding: "20px 20px 0px 0px",
  },
  memberTable: {
    display: "flex",
    overflowX: "auto",
    paddingBottom: "0px",
  },
  dialogActions: {
    margin: "0 20px",
    padding: "20px 0",
  },
  rightBase: { display: "flex", justifyContent: "flex-end" },
  buttonMargin: { margin: "20px 20px 0 0" },
  projectGroupPanel: {
    borderLeft: `3px solid ${theme.hv.palette.atmosphere.atmo2}`,
  },
  roleButtons: {
    width: "110px",
  },
  roleLabel: {
    justifyContent: "left",
  },
}));

function ProjectMembers(props) {
  const {
    handleCancelDialog,
    roleSelected,
    setRoleSelected,
    selectedAccess,
    onSearch,
    search,
    showNewMember,
    showNewMemberDialog,
    closeNewMemberDialog,
    updateExitingList,
    openSnack,
    snackMessage,
    variant,
    handleSnackClose,
    refreshData,
    handleRefreshState,
    isSearched,
    onSearchChange,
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
        <HvGrid container>
          <HvGrid item xs={6}>
            <HvDialogTitle customIcon={<People />}>
              {t("ProjectMemnerLabel")}
            </HvDialogTitle>
          </HvGrid>
          <HvGrid item xs={6} className={styling.rightBase}>
            {props.applicationRoles[0]?.privileges.includes(
              PRIVILEGES.APPLICATION.ASSIGN_PROJECT_ROLES
            ) ||
            (props.projectRoles &&
              props.projectRoles
                .map((e) => e.scope_id)
                .includes(props.projectId)) ? (
              <HvButton
                startIcon={<Add color="white" />}
                category="primary"
                id={"add_new_member"}
                className={styling.buttonMargin}
                onClick={showNewMember}
              >
                {" "}
                {t("AddMember")}
              </HvButton>
            ) : (
              ""
            )}
            <HvInput
              id="searchMember"
              type="search"
              placeholder="Search"
              className={`${appStyles.inputDefaultStyle} ${styling.searchBox}`}
              onEnter={(e, value) => onSearch(e, value)}
              onChange={(e, value) => onSearchChange(e, value)}
            />
          </HvGrid>
        </HvGrid>

        <HvPanel className={styling.memberTable}>
          <HvGrid container spacing={0} className={styling.dialogBorder}>
            <HvGrid item className={styling.roleButtons}>
              <HvStack>
                <HvButton
                  id="projectManagers"
                  onClick={() => {
                    setRoleSelected("PROJECT_MANAGER");
                  }}
                  className={
                    roleSelected === t("PROJECT_MANAGER")
                      ? styling.listSelectedColor
                      : styling.roleLabel
                  }
                  category="ghost"
                >
                  {t("Managers")}
                </HvButton>
              </HvStack>
              <HvStack>
                <HvButton
                  id="projectEngineers"
                  onClick={() => {
                    setRoleSelected("PROJECT_ENGINEER");
                  }}
                  className={
                    roleSelected === t("PROJECT_ENGINEER")
                      ? styling.listSelectedColor
                      : styling.roleLabel
                  }
                  category="ghost"
                >
                  {t("Engineers")}
                </HvButton>
              </HvStack>
            </HvGrid>
          </HvGrid>

          <HvTableContainer className={styling.projectGroupPanel}>
            <UserListView
              isSearched={isSearched}
              searchString={search}
              pagination={false}
              selectedAccess={selectedAccess}
              projectId={props.projectId}
              role={roleSelected}
              refreshState={refreshData}
              afterRefreshState={handleRefreshState}
              applicationRoles={
                props.applicationRoles[0]?.privileges.includes(
                  PRIVILEGES.APPLICATION.ASSIGN_PROJECT_ROLES
                ) ||
                (props.projectRoles &&
                  props.projectRoles
                    .map((e) => e.scope_id)
                    .includes(props.projectId))
              }
            />
          </HvTableContainer>
        </HvPanel>

        <HvDialogActions className={styling.dialogActions}>
          <HvButton id="close" category="ghost" onClick={handleCancelDialog}>
            {t("Close")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
      {showNewMemberDialog && (
        <NewMemberDialog
          open={showNewMemberDialog}
          close={closeNewMemberDialog}
          role={roleSelected}
          projectId={props.projectId}
          refresh={updateExitingList}
        />
      )}
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </>
  );
}

export default React.memo(ProjectMembers);
