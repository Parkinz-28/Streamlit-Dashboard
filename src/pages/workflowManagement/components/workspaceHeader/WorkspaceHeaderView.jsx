import React from 'react';
import {
  HvButton,
  HvDropdown,
  HvMultiButton,
  HvContainer,
  HvTypography,
  HvDropDownMenu
} from "@hitachivantara/uikit-react-core";
import { CompletedStep, Add, Delete } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import useWorkspaceHeader from "./useWorkspaceHeader";
import NewVersionPopup from "../newVersionPopup/NewVersionPopup";
import { ICONS } from "assets/icons/icons.js";
import { CURRENT, OUTDATED } from "core/constants.js";
import PredefinedTemplatesPopup from "components/predefinedTemplates/PredefinedTemplates";
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({
  appBorder: {
    borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
    boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
    height: 55,
    display: "flex",
    alignItems: "center",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    maxWidth: "100%",
  },
  noBoxShadow: {
    boxShadow: "none",
  },
  studyTabStyle: {
    "& button.HvMultiButton-button": {
      maxWidth: "100px",
    },
    "& button.HvMultiButton-button.HvMultiButton-selected": {
      border: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    },
  },
  loaderContainer: {
    display: "flex",
    justifyContent: "center",
    left: "50%",
    textAlign: "center",
    position: "absolute",
  },
  dropHeader: {
    border: "0 !important",
    minWidth: 160,
    "& :hover": {
      border: 0,
    },
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontSize: 18,
        lineHeight: 2,
      },
    },
  },
  dropdownListContainer: {
    maxHeight: 300,
    overflow: "auto",
  },
  dropRootList: {
    minWidth: 140,
  },
  labelSelected: {
    fontSize: 18,
  },
  workspaceDetailsLeft: {
    display: "flex",
    alignItems: "center",
  },
  multiButtonRoot: {
    marginLeft: 15,
  },
  multiButtonClass: {
    padding: "0 15px !important",
  },
  workspaceSave: {
    marginLeft: "auto",
    marginRight: 5,
  },
  versionDropRootList: {
    maxWidth: 300,
    "& .HvDropdown-dropdown": {
      marginTop: 5
    },
    "& .HvBaseDropdown-selection": {
      "& .HvTypography-normalText": {
        fontWeight: "bold",
      },
    },
  },
  versionDropDownRoot: {
    height: "32px",
    width: 245
  },
  versionDropDownLabel: {
    float: "left",
    margin: "8px 5px 5px 0"
  },
  versionIcons: {
    float: "right",
    marginRight: 5
  }, 
  versionApproved: {
    color: theme.hv.palette.semantic.sema1
  },
  deleteIcon:{
    width: "7.9rem",
    "& .HvListItem-root":{
      color: theme.hv.palette.semantic.sema4
    },
    "& .HvListItem-disabled":{
      color: theme.hv.palette.atmosphere.atmo5
    },
    "& .HvListItem-gutters":{
      padding: 0
    }
  }
}));

const WorkspaceHeaderView = (props) => {
  const classes = useStyles();
  const {
    stages,
    handleStudyTabsChange,
    handleStageChange,
    selectedStudyData,
    studyShortName,
    handleVersionCreation,
    workSpaceSliceInfo,
    handleVersionChange,
    onClickDeleteVersion,
    openDeleteVersionConfirmationPopup,
    setOpenDeleteVersionConfirmationPopup,
    handleDeleteVersion
  } = useWorkspaceHeader(props);

  const { t } = useTranslation();

  const VersionControlIcon = ({ Status, Label }) => {
    return (<div className={classes.versionDropDownRoot}>
      <HvTypography variant="highlightText" className={`${classes.versionDropDownLabel} ${Status === CURRENT ? classes.versionApproved : Status === OUTDATED ? classes.versionOutdated : ''}`}>{Label}</HvTypography>
      {Status === CURRENT ? <img alt='' src={ICONS.PUBLISHED} className={classes.versionIcons} /> : Status === OUTDATED ? <img alt='' src={ICONS.PREVIEW} className={classes.versionIcons} /> : ''}
    </div>
    )
  };

  return (
    <>
      <HvContainer className={classes.appBorder}>
        <div className={classes.workspaceDetailsLeft}>
          <HvDropdown
            singleSelectionToggle={false}
            id="stagesId"
            values={stages}
            classes={{
              dropdownHeader: classes.dropHeader,
              rootList: classes.dropRootList,
              label: classes.labelSelected,
            }}
            onChange={handleStageChange}
          />

          <HvMultiButton
            id="tabs-main"
            className={classes.studyTabStyle}
            classes={{
              button: classes.multiButtonClass,
              root: classes.multiButtonRoot,
            }}
          >
            {selectedStudyData?.map((data, index) => (
              <HvButton
                key={index}
                id={"tabs-main" + index}
                className={classes.studyTabStyle}
                selected={studyShortName.toUpperCase() === data.short_name}
                onClick={(e) => handleStudyTabsChange(e, data, index)}
              >
                {data?.short_name}
              </HvButton>
            ))}
          </HvMultiButton>
        </div>
        {!props.isProjectArchived && (
          <div className={classes.workspaceSave}>
            <HvButton
              id={"save-Button"}
              startIcon={<CompletedStep color={"atmo1"} />}
              disabled={
                props.saveButton && !workSpaceSliceInfo?.saveDraftAggregator
              }
              onClick={props.handleSaveClick}
            >
              {t("Save")}
            </HvButton>
          </div>
        )}
        <HvDropdown
          id="version"
          className={
            props.isProjectArchived
            ? `${classes.workspaceSave} ${classes.versionDropRootList}`
            : classes.versionDropRootList
          }
          classes={{
            dropdownListContainer: classes.dropdownListContainer,
          }}
          singleSelectionToggle={false}
          onChange={handleVersionChange}
          values={workSpaceSliceInfo?.allVersions?.map((data) => {
            return {
              label: <VersionControlIcon Status={data?.current_status} Label={`Version ${data.display_name}`} />,
              version: data.version_num,
              selected: workSpaceSliceInfo?.majorVersion === data.version_num,
            };
          })}
          hasTooltips={true}
        ></HvDropdown>
        {!props.isProjectArchived && (
          <>
            <HvButton
            id="new-version-btn"
            startIcon={<Add />}
            variant="secondaryGhost"
            onClick={handleVersionCreation}
          >
            {t("newVersion")}
          </HvButton>
          <HvDropDownMenu 
            dataList={[
              {
                label: t("DeleteVersion"), 
                icon:<Delete semantic="sema4" />, 
                disabled:workSpaceSliceInfo?.allVersions.length === 1 || workSpaceSliceInfo?.isCurrentVersionPublished 
              }
            ]}
            classes={{menuList:classes.deleteIcon}}
            onClick={(e,item) => onClickDeleteVersion()}
            disablePortal={true}
            keepOpened={false}
            onContainerCreation={()=>{}}

          >
          </HvDropDownMenu>
          </>
        )}
      </HvContainer>
      {
        <NewVersionPopup
          closAggregatorPanel={props.closAggregatorPanel}
          unSelectNode={props.unSelectNode}
          isAggregatorPanelOpen={props.isAggregatorPanelOpen}
        />
      }
      {openDeleteVersionConfirmationPopup &&
       <ConfirmationDialogView
          defaultButton={true}
          onConfirmation={handleDeleteVersion}
          confirmationMsg={openDeleteVersionConfirmationPopup}
          setConfirmationMsg={setOpenDeleteVersionConfirmationPopup}
          messageId={t("DeleteVersionConfirmationMessage")}
        />
      }
      <PredefinedTemplatesPopup></PredefinedTemplatesPopup>
    </>
  );
};
export default React.memo(WorkspaceHeaderView);
