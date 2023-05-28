import React from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvPanel,
  HvGrid,
  HvStack,
  HvTypography,
  HvButton,
  HvBadge,
  HvInput,
  HvOverflowTooltip,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import {
  ArchiveNew,
  Edit,
  Filters,
  Archive,
} from "@hitachivantara/uikit-react-icons";
import useStudyGroups from "./useStudyGroups";
import NewStudyItemView from "../newStudyItem/NewStudyItemView";
import ComputingTaskView from "../tasks/computingTask/ComputingTaskView";
import DataModelView from "../tasks/dataModel/DataModelView";
import StudyResourceListView from "../studyResourceList/StudyResourceListView";
import { defaultAppStyles } from "../../../../core/themes/defaultAppStyles";
import PropTypes from "prop-types";
import { SnackBarView } from "../../../../components";
import { ICONS } from "../../../../assets/icons/icons";
import { PRIVILEGES } from "../../../../core/constants";

const useStyles = makeStyles((theme) => ({
  studyGroupPanelCss: {
    borderRadius: "0px",
    marginRight: "2px",
    marginTop: "1px",
    height: "100%",
    width: "100%",
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  studyGroupViewTextStyle: {
    padding: "5px",
    fontWeight: "600",
    fontSize: "14px",
    lineHeight: "22px",
  },
  studyMembersStyle: {
    marginTop: "9px",
  },
  studyGroupLeftPanel: {
    marginRight: "2px",
    marginTop: "1px",
    minHeight: "1000px",
    height: "100%",
    paddingLeft: "12px",
    paddingRight: "12px",
    borderRight: `3px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  studyGroupLeftPanelContainer: {
    paddingBottom: "10px",
  },
  iconAndText: {
    height: "32px",
    borderRadius: "2px",
    margin: "2px",
    padding: "4px",
    "&:hover": {
      background: theme.hv.palette.atmosphere.atmo3,
      cursor: "pointer",
    },
  },
  groupDialogTitle: {
    padding: theme.hvSpacing(1),
    textAlign: "center",
    ...theme.hv.typography.normalText,
    color: theme.hv.palette.base.base2,
    display: "flex",
    alignItems: "center",
    fontSize: "14px",
    fontWeight: "600",
  },
  rightBase: {
    display: "flex",
    justifyContent: "flex-end",
    marginLeft: "10px",
  },
  buttonMargin: { marginRight: "2.5%" },
  studyGroupTextStyleContainer: {
    display: "flex",
  },
  studyGroupTextStyle: {
    display: "flex",
    textAlign: "center",
    justifyContent: "space-between",
    maxWidth: "220px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    margin: "0 auto",
    fontWeight: "600",
    fontSize: "12px",
    lineHeight: "22px",
  },
  descTextStyleTooltip: {
    cursor: "pointer",
    display: "flex",
    textAlign: "center",
    justifyContent: "space-between",
    overflow: "hidden",
    textOverflow: "ellipsis",
    margin: "0",
    fontSize: "12px",
    fontWeight: "400",
  },
  descTextStyle: {
    display: "flex",
  },
  studyGroupResourceBtnContainer: {
    marginRight: "118px",
    marginTop: "1px",
    marginLeft: "175px",
  },
  content: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    textAlign: "center",
    padding: "16% 0% ",
    height: "95vh",
    overflow: "hidden",
  },
  resourceGroupPanelCss: {
    borderRadius: "0px",
    marginLeft: "1px",
    display: "flex",
    justifyContent: "center",
  },
  resourceTextPadding: {
    padding: "10px",
  },
  noResourceBtn: {
    marginRight: "100px",
  },
}));

function StudyGroupsView(props) {
  const appStyles = defaultAppStyles();
  const {
    handleStudyGroup,
    selectedStudyGroup,
    editStudyGroup,
    setOpenDialog,
    getSelectedValue,
    setComputingTask,
    computingTask,
    setDataModel,
    dataModel,
    selectedStudyData,
    handleCloseComputingDialog,
    handleCloseDataDialog,
    openSnack,
    setOpenSnack,
    variant,
    setVariant,
    snackMessage,
    setSnackMessage,
    handleSnackClose,
    resourceList,
    handleResourceRowSelection,
    computingSelectedRowData,
    setComputingSelectedRowData,
    data,
    loading,
    applicationRoles,
    newGroupsRoles,
    editGroupsRoles,
    newItemRoles,
    searchResources,
    searchValue,
    clearSearch,
  } = useStudyGroups(props);
  const theme = useTheme();
  const classes = useStyles();
  const { t } = useTranslation();
  const styling = useStyles();
  let studyGroupData = props.studyGroups
    ? props.studyGroups?.map((studyGroup, index) => {
        return (
          <HvGrid
            key={"study-group-" + index}
            container
            spacing={0}
            style={{
              background:
                studyGroup.study_resource_group_id ===
                selectedStudyGroup?.study_resource_group_id
                  ? theme.hv.palette.semantic.sema7
                  : "",
            }}
            className={classes.iconAndText}
            onClick={() => handleStudyGroup(studyGroup)}
          >
            <HvGrid>
              <div className={classes.studyGroupTextStyleContainer}>
                <div
                  className={classes.studyGroupTextStyle}
                  style={{
                    color:
                      studyGroup.study_resource_group_id ===
                      selectedStudyGroup?.study_resource_group_id
                        ? theme.hv.palette.accent.acce2
                        : "",
                  }}
                >
                  <HvOverflowTooltip data={studyGroup.name} placement="top" />
                </div>
              </div>
            </HvGrid>
          </HvGrid>
        );
      })
    : null;

  return (
    <>
      <HvGrid container spacing={0}>
        <HvGrid item xs={3} sm={3} md={3} lg={2} xl={2}>
          <HvPanel className={classes.studyGroupLeftPanel}>
            <HvGrid
              container
              spacing={0}
              className={classes.studyGroupLeftPanelContainer}
            >
              <HvGrid item xs={3} sm={6} md={10} lg={10} xl={10}>
                <HvTypography className={classes.groupDialogTitle}>
                  {t("StudyGroupDialogTitle")}
                </HvTypography>
              </HvGrid>
              <HvGrid item xs={1} sm={2} md={2} lg={2} xl={2}>
                {applicationRoles?.privileges?.includes(
                  PRIVILEGES.APPLICATION.NEW_STUDY_GROUP
                ) || newGroupsRoles ? (
                  <HvButton
                    id="addStudyGroup"
                    icon
                    category="ghost"
                    onClick={() => {
                      props.setOpenDialog(true);
                    }}
                  >
                    <HvBadge icon={<ArchiveNew />} />
                  </HvButton>
                ) : (
                  ""
                )}
              </HvGrid>
              <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
                {studyGroupData}
              </HvGrid>
            </HvGrid>
          </HvPanel>
        </HvGrid>
        <HvGrid
          className={classes.gridCss}
          item
          xs={3}
          sm={5}
          md={9}
          lg={10}
          xl={10}
        >
          <HvGrid container spacing={0}>
            <HvGrid item xs={4} sm={4} md={12} lg={12} xl={12}>
              <HvPanel className={classes.studyGroupPanelCss}>
                <HvGrid container spacing={0}>
                  <HvGrid item xs={3} sm={6} md={6} lg={6} xl={6}>
                    <HvGrid item xs={2} sm={4} md={4} lg={6} xl={6}>
                      <HvStack direction="row" spacing={"xs"}>
                        <HvBadge icon={<Archive />} />
                        <HvTypography
                          className={classes.studyGroupViewTextStyle}
                          variant="highlightText"
                          component="h5"
                        >
                          {selectedStudyGroup?.name}
                        </HvTypography>
                        {applicationRoles?.privileges?.includes(
                          PRIVILEGES.APPLICATION.EDIT_STUDY_GROUP
                        ) || editGroupsRoles ? (
                          <HvButton id="editStudyGroup" icon category="ghost">
                            <Edit
                              onClick={() => {
                                editStudyGroup(selectedStudyGroup);
                              }}
                            ></Edit>
                          </HvButton>
                        ) : (
                          ""
                        )}
                      </HvStack>
                    </HvGrid>
                    <HvGrid item xs={2} sm={4} md={4} lg={6} xl={6}>
                      <div className={classes.descTextStyle}>
                        <HvTypography
                          className={classes.descTextStyleTooltip}
                          variant="vizText"
                          component="h5"
                        >
                          <HvOverflowTooltip
                            data={selectedStudyGroup?.description}
                            placement="top"
                          />
                        </HvTypography>
                      </div>
                    </HvGrid>
                  </HvGrid>
                  <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}>
                    <HvGrid container spacing={0} className={classes.rightBase}>
                      <HvStack item direction="row" spacing={0}>
                        <HvGrid
                          item
                          xs={2}
                          sm={2}
                          md={6}
                          lg={6}
                          xl={6}
                          className={classes.studyGroupResourceBtnContainer}
                        >
                          {applicationRoles?.privileges?.includes(
                            PRIVILEGES.APPLICATION.NEW_RESOURCE
                          ) || newItemRoles ? (
                            <NewStudyItemView
                              getSelectedValue={getSelectedValue}
                            />
                          ) : (
                            ""
                          )}
                        </HvGrid>
                        <HvGrid item xs={2} sm={2} md={5} lg={5} xl={5}>
                          <HvInput
                            className={appStyles.inputDefaultStyle}
                            type="search"
                            placeholder="Search"
                            onEnter={searchResources}
                            onChange={clearSearch}
                          />
                        </HvGrid>
                        <HvGrid
                          item
                          xs={2}
                          sm={2}
                          md={1}
                          lg={1}
                          xl={1}
                          style={{ marginLeft: "6px" }}
                        >
                          <HvButton disabled icon>
                            <Filters />
                          </HvButton>
                        </HvGrid>
                      </HvStack>
                    </HvGrid>
                  </HvGrid>
                </HvGrid>
              </HvPanel>
            </HvGrid>
            <HvGrid item xs={4} sm={8} md={12} lg={12} xl={12}>
              {!loading ? (
                resourceList?.length === 0 && !searchValue ? (
                  <HvPanel className={classes.resourceGroupPanelCss}>
                    <div className={classes.content}>
                      <div>
                        <img className={classes.imagePadding} src={ICONS.DOC} />
                        <HvTypography
                          className={classes.resourceTextPadding}
                          variant="disabledText"
                        >
                          {t("NoResourceLabel").toUpperCase()}
                        </HvTypography>
                        <div className={classes.noResourceBtn}>
                          {applicationRoles?.privileges?.includes(
                            PRIVILEGES.APPLICATION.NEW_RESOURCE
                          ) || newItemRoles ? (
                            <NewStudyItemView
                              getSelectedValue={getSelectedValue}
                            />
                          ) : (
                            ""
                          )}
                        </div>
                      </div>
                    </div>
                  </HvPanel>
                ) : (
                  <StudyResourceListView
                    selectedStudyData={selectedStudyData}
                    searchValue={searchValue}
                    resourceList={resourceList}
                    onRowSelection={handleResourceRowSelection}
                  />
                )
              ) : (
                <HvLoading className={classes.content} />
              )}
            </HvGrid>
          </HvGrid>
        </HvGrid>
      </HvGrid>
      {computingTask && (
        <ComputingTaskView
          computingTask={computingTask}
          setComputingTask={setComputingTask}
          selectedStudy={selectedStudyData}
          selectedStudyGroup={selectedStudyGroup}
          handleCloseComputingDialog={handleCloseComputingDialog}
          computingSelectedRowData={computingSelectedRowData}
          setComputingSelectedRowData={setComputingSelectedRowData}
        />
      )}
      {dataModel && (
        <DataModelView
          dataModel={dataModel}
          setDataModel={setDataModel}
          handleCloseDataDialog={handleCloseDataDialog}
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

StudyGroupsView.propTypes = {
  studyGroups: PropTypes.array,
  setOpenDialog: PropTypes.func,
  selectedGroup: PropTypes.object,
  editStudyGroup: PropTypes.object,
  selectedStudy: PropTypes.object,
};

StudyGroupsView.defaultProps = {};

export default StudyGroupsView;
