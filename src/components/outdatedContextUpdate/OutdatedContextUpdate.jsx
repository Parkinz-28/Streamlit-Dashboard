import React from "react";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvTypography,
  HvGrid,
  HvTag,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useOutdatedContextUpdate from "./useOutdatedContextUpdate";
import { REMOVE_MOD_SUFFIX } from "@core/utilities/regex";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from '@core/controlAccessIds';

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "auto",
      minHeight: "200px",
      height: "auto",
    },
  },
  dialogTitle: {
    paddingTop: "20px",
  },
  dialogActionsBorder: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  dialogContent: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "21px",
    color: theme.hv.palette.accent.acce1,
    paddingLeft: "11%",
  },
  highlightText: {
    fontSize: "14px",
    marginTop: "10px",
  },
  gridContainer: {
    marginTop: "5px",
  },
  projectInfo: {
    display: "flex",
  },
  tagText: {
    marginRight: "5px",
  },
  outdated: {
    marginRight: "5px",
  },
  stationChanges: {
    display: "flex", 
    marginBottom: "3px"
  },
  gridItemStyle: {
    paddingTop: '0px !important'
  },
  tagConfig: {
    marginRight: '5px',
    width: '90px'
  },
  labelStyle: {
    padding: '10px 0'
  },
  studiesStyle: {
    paddingTop: '10px !important'
  }
}));

const OutdatedContextUpdate = (props) => {
  const {
    closeContextPopup,
    outdatedData,
    openOutdatedContextPopup,
    OutdatedPopupLoading,
    isPublished,
    contextUpdate,
    isCanvasLocked,
    isProjectArchived,
    handleCreateVersion,
    isViewerRole,
    isEyeCanvasPublished
  } = useOutdatedContextUpdate(props);
  const classes = useStyles();
  const { t } = useTranslation();
  const {getControlPermissionWithoutContextOutdated}= useControlPermissionService()
  const hasAccessPermission = getControlPermissionWithoutContextOutdated(AccessData.submitBtnUpdate.accessId);

  const getColor = (item) => {
    return item?.startsWith("mod_") ? "sema20" : "";
  };
  return (
    <>
      <HvDialog
        open={openOutdatedContextPopup}
        className={classes.dialogPopUp}
        onClose={closeContextPopup}
        id = "canvas-obsolete-popup"
      >
        <HvDialogTitle
          customIcon={<img alt="dialog-info" src={ICONS.INFO} />}
          className={classes.dialogTitle}
        >
          {t("CanvasObsolete")}
        </HvDialogTitle>
        <HvDialogContent
          id="context-dialog-content"
          className={classes.dialogContent}
        >
          {isPublished?  t("publishUpdateCanvasWarningMsg") : t("UpdateCanvasWarningMsg")}
          <div>
            <HvTypography
              className={classes.highlightText}
              variant="highlightText"
            >
              {t("Configuration")}
            </HvTypography>
            {OutdatedPopupLoading ? (
              <HvLoading className={classes.loader} />
            ) : (
              <HvGrid container className={classes.gridContainer}>
                <HvGrid item xs={6} className={classes.gridItemStyle}>
                  <HvTypography variant="normalText" className={classes.labelStyle}>
                    {t("ProjectText")}
                  </HvTypography>
                  {outdatedData?.project_context?.stations?.map((item) => {
                    return (
                      <div className={classes.stationChanges}>
                        <HvTag
                          className={classes.tagText}
                          label={item?.station_shortname?.replace(
                            REMOVE_MOD_SUFFIX,
                            ""
                          )}
                          color={getColor(item?.station_shortname)}
                          disabled={getColor(item?.station_shortname) ? false : true}
                        />

                        <HvTag
                          className={classes.tagText}
                          label={item?.environment_name?.replace(
                            REMOVE_MOD_SUFFIX,
                            ""
                          )}
                          color={getColor(item?.environment_name)}
                          disabled={getColor(item?.environment_name) ? false : true}
                        />

                        <HvTag
                          className={classes.tagConfig}
                          label={item?.configuration_type?.replace(
                            REMOVE_MOD_SUFFIX,
                            ""
                          )}
                          color={getColor(item?.configuration_type)}
                          disabled={getColor(item?.configuration_type) ? false : true}
                        />
                      </div>
                    );
                  })}
                </HvGrid>
                <HvGrid item xs={6} className={classes.gridItemStyle}>
                  <HvTypography variant="normalText" className={classes.labelStyle}>
                    {t("CanvasText")}
                  </HvTypography>
                  {outdatedData?.workspace_context?.stations?.map((item) => {
                    return (
                      <div className={classes.stationChanges}>
                        <HvTag
                          className={classes.tagText}
                          label={item?.station_shortname?.replace(
                            REMOVE_MOD_SUFFIX,
                            ""
                          )}
                          color={getColor(item?.station_shortname)}
                          disabled={getColor(item?.station_shortname) ? false : true}
                        />

                        <HvTag
                          className={classes.tagText}
                          label={item?.environment_name?.replace(
                            REMOVE_MOD_SUFFIX,
                            ""
                          )}
                          color={getColor(item?.environment_name)}
                          disabled={getColor(item?.environment_name) ? false : true}
                        />

                        <HvTag
                          className={classes.tagConfig}
                          label={item?.configuration_type?.replace(
                            REMOVE_MOD_SUFFIX,
                            ""
                          )}
                          color={getColor(item?.configuration_type)}
                          disabled={getColor(item?.configuration_type) ? false : true}
                        />
                      </div>
                    );
                  })}
                </HvGrid>
                <HvGrid item xs={6} className={classes.studiesStyle}>
                  <HvTypography variant="normalText">
                    {t("ProjectStudiesText")}
                  </HvTypography>
                  {outdatedData?.project_context?.selected_studies?.map(
                    (item) => {
                      if (item !== null) {
                        return (
                          <HvTag
                            label={item?.replace(REMOVE_MOD_SUFFIX, "")}
                            className={classes.tagText}
                            color={getColor(item)}
                            disabled={getColor(item) ? false : true}
                          />
                        );
                      }
                    }
                  )}
                </HvGrid>
                <HvGrid item xs={6} className={classes.studiesStyle}>
                  <HvTypography variant="normalText">
                    {t("CanvasStudiesText")}
                  </HvTypography>
                  {outdatedData?.workspace_context?.selected_studies?.map(
                    (item) => {
                      if (item !== null) {
                        return (
                          <HvTag
                            label={item?.replace(REMOVE_MOD_SUFFIX, "")}
                            className={classes.tagText}
                            color={getColor(item)}
                            disabled={getColor(item) ? false : true}
                          />
                        );
                      }
                    }
                  )}
                </HvGrid>
              </HvGrid>
            )}
          </div>
        </HvDialogContent>
        {
          isPublished && isCanvasLocked && !isProjectArchived && !isViewerRole && !isEyeCanvasPublished &&
          <HvDialogActions className={classes.dialogActionsBorder}>
            <>
              <HvButton
                category="ghost"
                id={"cancel-update-btn"}
                onClick={closeContextPopup}
              >
                {t("Cancel")}
              </HvButton>
              <HvButton type="submit" 
              id={"new-version"} 
              onClick={handleCreateVersion}
              >
                {t("CreateNewVersion")}
              </HvButton>
            </>
          </HvDialogActions>
        }
        {!isPublished && isCanvasLocked && !isProjectArchived && !isViewerRole ? (
          <HvDialogActions className={classes.dialogActionsBorder}>
            <>
              <HvButton
                category="ghost"
                id={"cancel-update-btn"}
                onClick={closeContextPopup}
              >
                {t("Cancel")}
              </HvButton>
              {hasAccessPermission && <HvButton type="submit" 
              id={"submit-btn-update"} 
              onClick={contextUpdate}
              >
                {t("updateBtnTitle")}
              </HvButton> }
            </>
          </HvDialogActions>
        ) : <></>}
      </HvDialog>
    </>
  );
};

export default React.memo(OutdatedContextUpdate);
