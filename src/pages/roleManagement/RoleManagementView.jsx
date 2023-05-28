import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import useRoleManagement from "./useRoleManagement";
import {
  HvTypography,
  HvBadge,
  HvGrid,
  HvAvatar,
  HvListItem,
  HvListContainer,
  HvButton,
  HvInput,
  HvContainer,
  HvOverflowTooltip,
} from "@hitachivantara/uikit-react-core";
import { People, Add } from "@hitachivantara/uikit-react-icons";
import UserListView from "../../components/userDetailsListView/UserListView";
import { ROLE_ACCESS_STUDIES, PRIVILEGES } from "./../../core/constants";
import NewMemberDialog from "../../components/newMemberDialog/dialog/NewMemberDialog";
import { SnackBarView } from "./../../components";

function RoleManagementView(props) {
  const {
    selectedStudy,
    studiesData,
    selectedAccess,
    handleRole,
    handleStudy,
    setRoleContent,
    setSelectedAccess,
    roleContent,
    rolesData,
    onSearch,
    search,
    refreshData,
    openSnack,
    variant,
    snackMessage,
    showNewMemberDialog,
    showNewMember,
    hideNewMemberDialog,
    updateExitingList,
    handleRefreshState,
    handleSnackClose,
    applicationRoles,
    studiesRoles,
    studiesPrivileges,
    isSearched,
    onSearchChange,
  } = useRoleManagement(props);
  const useStyles = makeStyles((theme) => ({
    container: {
      display: "flex",
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    studiesItems: {
      paddingLeft: "20px",
      height: "calc(100vh - 165px)",
      overflowY: "auto",
      overflowX: "hidden",
      width: "249px",
    },
    listItems: {
      display: "flex",
      alignItems: "center",
      paddingLeft: "5px",
      width: "97%",
    },
    navigationItems: {
      marginLeft: "5px",
      paddingLeft: "5px",
      borderRight: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    AccessNavigation: {
      width: "250px",
      paddingBottom: "10px",
    },
    rolesNavigation: {
      minWidth: "220px",
      fontSize: "16px",
      height: "calc(100vh - 85px)",
      overflowY: "auto",
      overflowX: "hidden",
      paddingTop: "10px",
    },
    roleAssignmentContent: {
      width: "100%",
      paddingRight: "30px",
      backgroundColor: "#FBFCFC",
    },
    sideNavBarTitle: {
      fontWeight: 600,
      padding: "10px 10px 10px 0",
      fontSize: "14px",
    },
    titleHighlight: {
      fontWeight: 600,
    },
    titleFontHighlight: {
      fontWeight: 600,
      fontSize: "14px",
      marginTop: "10px",
    },
    studyTextStyle: {
      padding: "4px",
      marginLeft: "5px",
    },
    listSelected: {
      backgroundColor: theme.hv.palette.accent.acce5,
    },
    listSelectedColor: {
      color: theme.hv.palette.accent.acce2,
    },
    rightBase: { display: "flex", justifyContent: "flex-end" },
    roleAssignmentContainer: {
      padding: "4px 0 30px 0",
    },
    buttonMargin: { marginRight: "2.5%", height: "35.5px" },
    listContainer: {
      padding: "0 0 0 8px",
      height: "calc(100vh - 120px)",
      overflowY: "auto",
      overflowX: "hidden",
    },
    studyGroupTextStyleContainer: {
      display: "flex",
    },
    studyGroupTextStyle: {
      display: "flex",
      textAlign: "center",
      justifyContent: "space-between",
      maxWidth: "180px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      fontWeight: "600",
      fontSize: "12px",
      lineHeight: "22px",
      padding: "4px",
      marginLeft: "5px",
    },
    inputBox: {
      border: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    inputBorderContainer: {
      width: 0,
    },
    h3Typo: {
      fontSize: "1.17em",
    },
  }));

  const classes = useStyles();
  const { t } = useTranslation();
  const privileges_data =
    (applicationRoles &&
      applicationRoles.privileges.includes(
        PRIVILEGES.APPLICATION.ASSIGN_APP_ROLES
      )) ||
    (studiesPrivileges &&
      studiesPrivileges.privileges.includes(
        PRIVILEGES.STUDIES.ASSIGN_STUDY_ROLES
      ));
  let studyData = studiesData
    ? studiesData.map((study, index) => {
        return (
          <HvListItem
            key={index}
            onClick={() => {
              handleRole(study);
              setSelectedAccess(t("StudiesLabel"));
            }}
            selected={study.study_id === selectedStudy?.study_id}
            className={classes.listItems}
            classes={{
              selected: classes.listSelected,
            }}
            startAdornment={
              <HvAvatar
                backgroundColor="transparent"
                size="XS"
                color={
                  study.study_id === selectedStudy?.study_id ? "acce2" : "acce1"
                }
                status={
                  study.study_id === selectedStudy?.study_id ? "acce2" : "acce1"
                }
              >
                <HvTypography
                  component="h3"
                  className={[
                    study.study_id === selectedStudy?.study_id
                      ? classes.listSelectedColor
                      : "",
                    classes.h3Typo,
                  ]}
                >
                  {study.short_name
                    ? study.short_name.toUpperCase()
                    : undefined}
                </HvTypography>
              </HvAvatar>
            }
          >
            <div className={classes.studyGroupTextStyleContainer}>
              <div
                id={"studyLabel_" + [study.study_id]}
                className={`${classes.studyGroupTextStyle} ${
                  study.study_id === selectedStudy?.study_id
                    ? classes.listSelectedColor
                    : ""
                }`}
              >
                <HvOverflowTooltip
                  noWrap={true}
                  data={study.name}
                  placement="top"
                />
              </div>
            </div>
          </HvListItem>
        );
      })
    : null;

  let roleData = rolesData
    ? rolesData.map((role, index) => {
        return (
          <HvListItem
            key={index}
            onClick={() => setRoleContent(role)}
            className={classes.listItems}
            classes={{
              selected: classes.listSelected,
            }}
            selected={role === roleContent}
          >
            <HvTypography
              id={
                "rolesLabel_" +
                [role.description.split("|")[1].replace(" ", "_")]
              }
              noWrap={true}
              className={`${classes.studyTextStyle} ${classes.titleHighlight} ${
                role === roleContent ? classes.listSelectedColor : ""
              }`}
            >
              {role.description.split("|")[1]}
            </HvTypography>
          </HvListItem>
        );
      })
    : null;

  return (
    <>
      <HvGrid className={classes.container}>
        <HvGrid className={classes.navigationItems}>
          <HvTypography id={"accessTitle"} className={classes.sideNavBarTitle}>
            {t("Access")}
          </HvTypography>
          <HvListContainer className={classes.AccessNavigation} interactive>
            <HvListItem
              onClick={() => {
                handleRole("Application");
                setSelectedAccess(t("ApplicationLabel"));
              }}
              className={classes.listItems}
              classes={{
                selected: classes.listSelected,
              }}
              startAdornment={
                <HvAvatar
                  backgroundColor="transparent"
                  size="XS"
                  color={
                    selectedAccess === t("ApplicationLabel") ? "acce2" : "acce1"
                  }
                  status={
                    selectedAccess === t("ApplicationLabel") ? "acce2" : "acce1"
                  }
                >
                  <HvTypography
                    component="h3"
                    className={[
                      selectedAccess === t("ApplicationLabel")
                        ? classes.listSelectedColor
                        : "",
                      classes.h3Typo,
                    ]}
                  >
                    A
                  </HvTypography>
                </HvAvatar>
              }
              selected={selectedAccess === t("ApplicationLabel")}
            >
              <HvTypography
                id={"applicationTitle"}
                noWrap={true}
                className={`${classes.studyTextStyle} ${
                  classes.titleHighlight
                } ${
                  selectedAccess === t("ApplicationLabel")
                    ? classes.listSelectedColor
                    : ""
                }`}
              >
                {t("ApplicationLabel")}
              </HvTypography>
            </HvListItem>
            {studyData && studyData.length > 0 ? (
              <HvListItem
                className={classes.listItems}
                classes={{
                  selected: classes.listSelected,
                }}
                startAdornment={
                  <HvAvatar
                    backgroundColor="transparent"
                    size="XS"
                    color={
                      selectedAccess === t("StudiesLabel") ? "acce2" : "acce1"
                    }
                    status={
                      selectedAccess === t("StudiesLabel") ? "acce2" : "acce1"
                    }
                  >
                    <HvTypography
                      component="h3"
                      className={[
                        selectedAccess === t("StudiesLabel")
                          ? classes.listSelectedColor
                          : "",
                        classes.h3Typo,
                      ]}
                    >
                      S
                    </HvTypography>
                  </HvAvatar>
                }
              >
                <HvTypography
                  id={"studiesLabel"}
                  noWrap={true}
                  className={`${classes.studyTextStyle} ${
                    classes.titleHighlight
                  } ${
                    selectedAccess === t("StudiesLabel")
                      ? classes.listSelectedColor
                      : ""
                  }`}
                >
                  {t("StudiesLabel")}
                </HvTypography>
              </HvListItem>
            ) : (
              <></>
            )}
          </HvListContainer>
          {
            <HvListContainer className={classes.studiesItems} interactive>
              {studyData}
            </HvListContainer>
          }
        </HvGrid>
        <HvGrid className={classes.navigationItems}>
          <HvTypography id={"rolesLabel"} className={classes.sideNavBarTitle}>
            {t("Roles")}
          </HvTypography>
          <HvListContainer className={classes.rolesNavigation} interactive>
            {roleData}
          </HvListContainer>
        </HvGrid>
        <HvGrid className={classes.roleAssignmentContent}>
          {roleContent && roleContent?.description?.length > 0 && (
            <>
              <HvGrid container className={classes.roleAssignmentContainer}>
                <HvGrid item xs={6}>
                  <HvBadge icon={<People />} />
                  <HvTypography
                    id={"selectedRoleTitle"}
                    className={classes.titleFontHighlight}
                  >
                    {roleContent?.description?.split("|")[1]}
                  </HvTypography>
                </HvGrid>
                <HvGrid item xs={6} className={classes.rightBase}>
                  {!!privileges_data && (
                    <HvButton
                      startIcon={<Add color="white" />}
                      category="primary"
                      id={"role_management_add_new_member"}
                      className={classes.buttonMargin}
                      onClick={showNewMember}
                    >
                      {" "}
                      {t("NewItemMembersLabel")}
                    </HvButton>
                  )}
                  <HvInput
                    id="userSearch"
                    type="search"
                    placeholder="Search"
                    classes={{
                      inputBorderContainer: classes.inputBorderContainer,
                    }}
                    className={classes.inputBox}
                    onEnter={(e, value) => onSearch(e, value)}
                    onChange={(e, value) => onSearchChange(e, value)}
                  />
                </HvGrid>
              </HvGrid>
              <HvContainer className={classes.listContainer}>
                <UserListView
                  isSearched={isSearched}
                  pagination={true}
                  selectedAccess={selectedAccess}
                  role={roleContent.role}
                  studyId={selectedStudy?.study_id}
                  searchString={search}
                  refreshState={refreshData}
                  afterRefreshState={handleRefreshState}
                  canRemoveUser={!!privileges_data}
                />
              </HvContainer>
            </>
          )}
        </HvGrid>
      </HvGrid>
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
      <>
        {showNewMemberDialog && (
          <NewMemberDialog
            open={showNewMemberDialog}
            close={hideNewMemberDialog}
            refresh={updateExitingList}
            role={roleContent}
            studyDetails={selectedStudy}
          ></NewMemberDialog>
        )}
      </>
    </>
  );
}

export default RoleManagementView;
