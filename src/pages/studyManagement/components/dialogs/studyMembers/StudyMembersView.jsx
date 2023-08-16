// 12690 Study member popup window

import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useStudyMembers from "./useStudyMembers";
import {
  HvButton,
  HvGrid,
  HvInput,
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvPanel,
  HvTableContainer,
  HvDialogContent,
} from "@hitachivantara/uikit-react-core";
import { People } from "@hitachivantara/uikit-react-icons";
import { defaultAppStyles } from "../../../../../core/themes/defaultAppStyles";
import UserListView from "../../../../../components/userDetailsListView/UserListView";

const useStyles = makeStyles((theme) => ({
  studyGroupLeftPanel: {
    padding: "0 12px",
    borderRight: `3px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  dialogBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    borderRight: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    width: "auto",
  },
  groups: {
    display: "flex",
    flexDirection: "column",
  },
  dialogPopUp: {
    "& .HvDialog-paper": {
      minWidth: "800px",
      overflow: "hidden",
    },
    "& .HvDialog-paper:not(.fullscreen)": {
      minWidth: "800px",
      overflow: "hidden",
    },
    "& .HvDialog-closeButton": {
      display: "flex",
      justifyContent: "flex-end",
      minWidth: "0px",
    },
    "& .HvDialogTitle-root": {
      padding: "18px",
    },
  },
  listSelectedColor: {
    background: theme.hv.palette.accent.acce5,
    width: "133px",
    marginLeft: "15px",
    marginTop: "9px",
    justifyContent: "flex-start",
  },
  addMemberBtn: {
    padding: "20px 0px 20px 23px",
  },
  searchBox: {
    padding: "20px 12px 0px 0px",
  },
  memberTable: {
    display: "flex",
    height: "43vh",
    overflowX: "hidden",
    overflowY: "scroll",
    paddingTop: "0px",
    paddingRight: "0px",
    paddingBottom: "0px",
  },
  dialogActions: {
    margin: "0 20px",
    padding: "20px 0",
  },
  dialogContent: {
    overflowY: "scroll",
    overflowX: "hidden",
    padding: "0px",
  },
  buttonStyle: {
    width: "133px",
    marginLeft: "15px",
    marginTop: "9px",
    justifyContent: "flex-start",
  },
}));

function StudyMembersView(props) {
  const {
    closeStudyDialog,
    roleSelected,
    setRoleSelected,
    selectedAccess,
    onSearch,
    search,
  } = useStudyMembers(props);

  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const styling = useStyles();
  return (
    <>
      <HvDialog
        disableBackdropClick
        id="studyMembers"
        open={props.openStudyMembersDialog}
        onClose={closeStudyDialog}
        className={styling.dialogPopUp}
      >
        <HvDialogTitle></HvDialogTitle>
        <HvDialogContent className={styling.dialogContent}>
          <HvGrid spacing={0} container>
            <HvGrid item md={9}>
              <HvDialogTitle customIcon={<People />}>
                {t("Study Members")}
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
              <HvGrid item style={{ width: "160px" }}>
                <HvButton
                  onClick={() => {
                    setRoleSelected("STUDY_ADMINISTRATOR");
                  }}
                  className={
                    roleSelected === t("STUDY_ADMINISTRATOR")
                      ? styling.listSelectedColor
                      : styling.buttonStyle
                  }
                  category="ghost"
                >
                  {t("Administrators")}
                </HvButton>
                <HvButton
                  onClick={() => {
                    setRoleSelected("STUDY_ENGINEER");
                  }}
                  className={
                    roleSelected === t("STUDY_ENGINEER")
                      ? styling.listSelectedColor
                      : styling.buttonStyle
                  }
                  category="ghost"
                >
                  {t("Engineers")}
                </HvButton>
              </HvGrid>
            </HvGrid>

            <HvTableContainer className={styling.projectGroupPanel}>
              <UserListView
                canRemoveUser={false}
                searchString={search}
                pagination={false}
                selectedAccess={selectedAccess}
                studyId={props.studyId}
                role={roleSelected}
              />
            </HvTableContainer>
          </HvPanel>
        </HvDialogContent>
        <HvDialogActions className={styling.dialogActions}>
          <HvButton id="close" category="ghost" onClick={closeStudyDialog}>
            {t("Close")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
}
export default StudyMembersView;
