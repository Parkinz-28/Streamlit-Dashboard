import React from 'react';
import { makeStyles } from "@mui/styles";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvDropdown,
  HvTypography
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import useNewVersionPopup from "./useNewVersionPopup";
import { ICONS } from "@assets/icons/icons";
import { CURRENT, OUTDATED ,COPY , TEMPLATE , BLANK, COPYPREVIOUSVERSIONID, CREATEFROMTEMPLATEID, CREATEFROMBLANKID } from "@core/constants.js";
import { HvTextAreaWrapper, HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData } from '@core/controlAccessIds';
import useControlPermissionService from '@core/controls/useControlPermissionService';

const useStyles = makeStyles((theme) => ({
  dropdownListContainer: {
    "& .HvDropdownList-listContainer":{
      padding:11
    },
    maxHeight: 300,
    overflow: "auto",
  },
  versionDropDownRoot: {
    height: "32px",
    maxWidth: 245
  },
  versionDropDownLabel: {
    float: "left",
    margin: "8px 5px 5px 0",

  },
  versionIcons: {
    float: "right",
    marginLeft: "40px",
  },
  versionApproved: {
    color: theme.hv.palette.semantic.sema1
  },
  versionOutdated:{
    color: theme.hv.palette.accent.acce1
  },
  disableVersion: {
    float: "left",
    margin: "8px 5px 5px 0",
    color: `${theme.hv.palette.atmosphere.atmo8}`
  },
  dialogStyle: {
    "& .HvDialog-paper": {
      minWidth: "600px",
      minHeight: "64px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-normalText": {
      fontSize: 12,
    },
    "& .HvDialogActions-spacing": {
      "& :not(:first-child)": {
        marginLeft: 8,
      },
    },
  },
  titleStyle: {
    minWidth: "600px",
    minHeight: "64px",
    padding: 16,
    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
    },
  },
  actionStyle: {
    minWidth: "600px",
    minHeight: "64px",
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },
  emptyVersionBtnStyle: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    color: theme.hv.palette.accent.acce2,
  },
  buttonContainer: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: '16px',
    fontSize: '12px'
  },
  selectionButton: {
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    minWidth: '260px'
  },
  optionButtonGroup: {
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    width: 'fit-content'
  },
  circle: {
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    border: `1px solid ${theme.hv.palette.accent.acce1}`,
    marginRight: '8px',
  },
  disableRadioBtn:{
    pointerEvents : 'none'
  },

  selected: {
    borderRadius: '50%',
    border: `4px solid ${theme.hv.palette.accent.acce1}`,
  },
  dropdownWidth: {
    marginLeft: 20,
    minWidth: '275px',
    maxWidth: '285px', 
  },
  flexx:{
    display: 'flex',
    justifyContent: '40px',
    cursor: 'pointer',

  },
  canva:{
    fontSize: '12px',
    marginTop: '7px',
    fontWeight: 'bold'
  },
  bannerUI: {
    position:'relative',
    top: '15px !important'
  },
  outdatedBanner: {
    gap: 10,
    display: "flex",
    marginTop: 10,
    padding: "10px 16px",
    backgroundColor: theme.hv.palette.semantic.sema20
  },
  obsoleteVersion: {
    color: theme.hv.palette.accent.acce3
  },
  obsoleteRocketIcon: {
    margin: '7px 0 0 57px'
  }
}));
const NewVersionPopup = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { 
    handleClose, 
    showTemplatePopup, 
    handleVersionChange, 
    versionValue ,
    handleOptionSelection,
    handleCreateVersionAction,
    versionNotes, setVersionNotes,
    selectedOption,
    charCount, setCharCount, workspaceAllVersionDetails, showVersionPopup
  } = useNewVersionPopup(props);

  const { getControlPermission }=useControlPermissionService();
  const hasAccessPermission = getControlPermission(AccessData.newVersionNote.accessId);

  const showTemplateClass = showTemplatePopup ? classes.disableVersion : classes.versionDropDownLabel
  const obsoleteVersionClass = (data) => {
    const contextOutdated = data?.workspace?.is_context_outdated
    if(data?.current_status === CURRENT && !contextOutdated){
    return classes.versionApproved
    }
    if(data?.current_status === OUTDATED){
    return classes.versionOutdated
    }
    if(data?.current_status === CURRENT && contextOutdated && selectedOption === COPY){
    return classes.obsoleteVersion
    }
    else{
      return ''
    }
  }
  const outdatedCanvasVersionNumber = workspaceAllVersionDetails?.find(item => item?.version_num === versionValue)

  // Sonar Fix
  const getIconSrc = (status)=>{
    if(status === CURRENT){
      return ICONS.PUBLISHED
    }else if(status === OUTDATED){
      return ICONS.PREVIEW
    }else{
      return ""
    }
  }

  return (
    <HvDialog
      className={classes.dialogStyle}
      open={showVersionPopup}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="cross-newversion"
    >
      <HvDialogTitle
        className={classes.titleStyle}
        id="alert-dialog-title"
        customIcon={<img alt="version-img" src={ICONS.VERSION} />}
      >
        {t("newVersion")}
      </HvDialogTitle>
      <HvDialogContent className={classes.contentStyle}>
        <HvTextAreaWrapper {...AccessData.newVersionNote}
          label={t("VERSIONNOTES")}
          multiline
          rows={4}
          variant="outlined"
          value={versionNotes}
          onChange={(e) => {
            setVersionNotes(e?.target?.value);
            setCharCount(e?.target?.value?.length);
          }}
          maxCharQuantity={1500}
          hideCounter={true}
          id= "new-version-note"
        />
        <div className={classes.canva} >{t("CANVAS")}</div>
        <div className={classes.buttonContainer} id = "new-version-canvas">
          <div className={classes.flexx}>
            <div
              id={COPYPREVIOUSVERSIONID}
              className={` ${classes.selectionButton} ${!hasAccessPermission && classes.disableRadioBtn}`}
              onClick={() => handleOptionSelection(COPY)}
            >
              <div
                className={ `${classes.circle} ${
                  selectedOption === COPY ? classes.selected : ""
                }`}
              />
              {t("COPYPREVIOUSVERSION")}
            </div>
            <HvDropdown
              id="version"
              disabled={showTemplatePopup || selectedOption !== COPY || !hasAccessPermission}
              className={classes.dropdownWidth}
              classes={{ rootList: classes.dropdownListContainer }}
              singleSelectionToggle={false}
              onChange={handleVersionChange}
              values={workspaceAllVersionDetails?.map((data) => ({
                label: (
                  <div className={classes.versionDropDownRoot}>
                    <HvTypography
                      className={`${showTemplateClass} 
                      ${obsoleteVersionClass(data)}`}
                    >
                      {`Version ${data.version_num}`}
                    </HvTypography>
                    <HvTypography
                      variant="highlightText"
                      className={`${showTemplateClass} 
                      ${obsoleteVersionClass(data)}`}
                    >
                      {`${data.display_name}`.toUpperCase()}
                    </HvTypography>
                    {data?.current_status === CURRENT &&
                    data?.workspace?.is_context_outdated === true &&
                    selectedOption === COPY ? (
                      <img
                        alt=""
                        src={ICONS.OBSOLETEROCKET}
                        className={classes.obsoleteRocketIcon}
                      />
                    ) : (
                      <img
                        alt=""
                        src = {getIconSrc(data?.current_status)}
                        className={classes.versionIcons}
                      />
                    )}
                  </div>
                ),
                version: data.version_num,
                selected: versionValue === data.version_num,
              }))}
              hasTooltips={true}
            />
          </div>
          <div id={CREATEFROMTEMPLATEID} className={`${classes.optionButtonGroup} ${!hasAccessPermission && classes.disableRadioBtn}`} onClick={() => handleOptionSelection(TEMPLATE)} > 
            <div
              className={`${classes.circle} ${
                selectedOption === TEMPLATE ? classes.selected : ""
              }`}
            />
            {t("CREATEFROMTEMPLATE")}
          </div>
          <div
            id={CREATEFROMBLANKID}
            className={`${classes.optionButtonGroup} ${!hasAccessPermission && classes.disableRadioBtn}`}
            onClick={() => handleOptionSelection(BLANK)}
          >
            <div
              className={`${classes.circle} ${
                selectedOption === BLANK ? classes.selected : ""
              }`}
            />
            {t("CREATEFROMBLANK")}
          </div>
        </div>
        {selectedOption === COPY && outdatedCanvasVersionNumber?.workspace?.is_context_outdated && (
          <div className={classes.outdatedBanner}>
            <img alt="warning-icon" src={ICONS.WARNING} />
            <HvTypography>{t("NewVersionWarning")}</HvTypography>
          </div>
        )}
      </HvDialogContent>
      <HvDialogActions className={classes.actionStyle}>
        <HvButton
          id="cancel-version-btn"
          category="ghost"
          onClick={handleClose}
        >
          {t("Cancel")}
        </HvButton>
        {charCount > 1500 ? (
          <HvButtonWrapper {...AccessData.newVersionNote} id="based-version-btn">{t("CreateVersion")}</HvButtonWrapper>
        ) : (
          <HvButtonWrapper {...AccessData.newVersionNote} onClick={handleCreateVersionAction} id="based-version-btn">
            {t("CreateVersion")}
          </HvButtonWrapper>
        )}
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(NewVersionPopup);
