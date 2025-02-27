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
  theme
} from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import useOutdatedContextUpdate from "./useOutdatedContextUpdate";
import { REMOVE_MOD_SUFFIX } from "@core/utilities/regex";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from '@core/controlAccessIds';

const styles = {
  dialogPopUp: css({
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "auto",
      minHeight: "200px",
      height: "auto",
    },
  }),
  closeButton: css({
    "& .HvDialog-closeButton": {
      display: "none"  
    },
  }),
  dialogTitle: css({
    paddingTop: "20px",
  }),
  dialogActionsBorder: css({
    borderTop: `1px solid ${theme.colors.atmo3}`,
  }),
  dialogContent: css({
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "21px",
    color: theme.colors.secondary,
    paddingLeft: "11%",
    marginLeft: "0px"
  }),
  label: css({
    fontSize: "14px",
    marginTop: "10px",
  }),
  gridContainer: css({
    marginTop: "5px",
  }),
  projectInfo: css({
    display: "flex",
  }),
  tagText: css({
    marginRight: "5px",
  }),
  outdated: css({
    marginRight: "5px",
  }),
  stationChanges: css({
    display: "flex", 
    marginBottom: "3px"
  }),
  gridItemStyle: css({
    paddingTop: '0px !important'
  }),
  tagConfig: css({
    marginRight: '5px',
    width: '90px'
  }),
  labelStyle: css({
    padding: '10px 0'
  }),
  studiesStyle: css({
    paddingTop: '10px !important'
  })
};

const OutdatedContextUpdate = (props) => {
  const {
    closeContextPopup,
    outdatedData,
    openOutdatedContextPopup,
    OutdatedPopupLoading,
    isPublished,
    contextUpdate,
    isCanvasLocked,
    handleCreateVersion,
    isViewerRole,
    isEyeCanvasPublished
  } = useOutdatedContextUpdate(props);
  const classes = styles;
  const { t } = useTranslation();
  const {getControlPermissionWithoutContextOutdated}= useControlPermissionService()
  const hasAccessPermission = getControlPermissionWithoutContextOutdated(AccessData.submitBtnUpdate.accessId);
  const getColor = (item) => {
    return item?.startsWith("mod_") ? "warning_20" : "";
  };
  return (
    <>
      {!isPublished && isCanvasLocked  && !isViewerRole && 
            <HvDialog
            open={openOutdatedContextPopup}
            className={`${classes.dialogPopUp} ${!isEyeCanvasPublished && classes.closeButton}`}
            onClose={closeContextPopup}
            id = "canvas-obsolete-popup"
          >
            <HvDialogTitle
              customIcon={<img alt="dialog-info" src={ICONS.INFO} />}
              className={classes.dialogTitle}
            >
              {t("Global.CanvasObsolete")}
            </HvDialogTitle>
            <HvDialogContent
              id="context-dialog-content"
              className={classes.dialogContent}
              indentContent
            >
              {isPublished?  t("OutDated.publishUpdateCanvasWarningMsg") : t("OutDated.UpdateCanvasWarningMsg")}
              <div>
                <HvTypography
                  className={classes.label}
                  variant="label"
                >
                  {t("Global.Configuration")}
                </HvTypography>
                {OutdatedPopupLoading ? (
                  <HvLoading className={classes.loader} />
                ) : (
                  <HvGrid container className={classes.gridContainer}>
                    <HvGrid item xs={6} className={classes.gridItemStyle}>
                      <HvTypography variant="body" className={classes.labelStyle}>
                        {t("OutDated.ProjectText")}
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
                      <HvTypography variant="body" className={classes.labelStyle}>
                        {t("OutDated.CanvasText")}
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
                      <HvTypography variant="body">
                        {t("OutDated.ProjectStudiesText")}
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
                      <HvTypography variant="body">
                        {t("OutDated.CanvasStudiesText")}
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
              isPublished && isCanvasLocked && !isViewerRole && !isEyeCanvasPublished &&
              <HvDialogActions className={classes.dialogActionsBorder}>
                <>
                  <HvButton
                    variant="secondaryGhost"
                    id={"cancel-update-btn"}
                    onClick={closeContextPopup}
                  >
                    {t("Buttons.Cancel")}
                  </HvButton>
                  {hasAccessPermission && (
                    <HvButton
                      type="submit"
                      id="new-version"
                      onClick={handleCreateVersion}
                    >
                      {t("Buttons.CreateNewVersion")}
                    </HvButton>
                  )}
                </>
              </HvDialogActions>
            }
            {!isPublished && isCanvasLocked  && !isViewerRole ? (
              <HvDialogActions className={classes.dialogActionsBorder}>
                <>
                  <HvButton
                    variant="secondaryGhost"
                    id={"cancel-update-btn"}
                    onClick={closeContextPopup}
                  >
                    {t("Buttons.Cancel")}
                  </HvButton>
                  {hasAccessPermission && <HvButton type="submit" 
                  id={"submit-btn-update"} 
                  onClick={contextUpdate}
                  >
                    {t("Buttons.updateBtnTitle")}
                  </HvButton> }
                </>
              </HvDialogActions>
            ) : <></>}
          </HvDialog>
      }

    </>
  );
};

export default React.memo(OutdatedContextUpdate);
