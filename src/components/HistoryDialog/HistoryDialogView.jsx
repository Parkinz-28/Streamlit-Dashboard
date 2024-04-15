import React from "react";
import {
  HvDialog, HvDialogTitle, HvLoading, HvDialogContent, HvTypography
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Tool, Add } from "@hitachivantara/uikit-react-icons";
import useHistoryDialogView from "./useHistoryDialog";
import StageHistoryView from "./components/StageHistoryView";
import TitleHistoryView from "./components/TitleHistoryView";
import AddedStationHistoryView from "./components/AddedStationHistoryView";
import AddedStudiesHistoryView from "./components/AddedStudiesHistoryView";
import StatusHistoryView from "./components/StatusHistoryView";
import CreatedHistoryView from "./components/CreatedHistoryView";
import UpdatedStationHistoryView from "./components/UpdatedStationHistoryView";
import ShortNameHistoryView from "./components/ShortNameHistoryView";
import { PROJECT_CREATED, DUPLICATE_PROJECT_CREATED } from "@core/constants";
import DeletedStationHistoryView from "./components/DeletedStationHistoryView";
import VisibilityHistoryView from "./components/VisibilityHistoryView";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "500px",
      height: "80%"
    }
  },
  dialogTitle: {
    paddingTop: "20px",
    marginBottom: "20px",
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  timeStyle: {
    margin: "-33px 0px 0px 350px",
    display: "flex"
  },
  toolStyle: {
    display: "flex"
  },
  sectionStyle: {
    margin: "10px 0px 0px 0px"
  },
  lastSeenStyle: {
    marginTop: "10px"
  },
  borderStyle: {
    display: "flex",
    flexDirection: "row",
    borderBottom: `2px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  loader: {
    width: 500,
    height: 395,
  },
  toolIconStyle: {
    margin: "-32px 0px 20px 44px",
  }
}));

const HistoryDialogView = (props) => {
  const {
    closeHistoryViewDialog
  } = useHistoryDialogView(props);
  const styling = useStyles();

  return (
    <>
      <HvDialog
        id="HistoryDialog"
        open={props?.openHistoryDialog}
        className={styling.dialogPopUp}
        onClose={closeHistoryViewDialog}
      >
        {props?.openHistoryDialog && (
          <>
            <HvDialogTitle
              id="HistoryTitle"
              customIcon={<img alt='' src={ICONS.HISTORY} />}
              className={styling.dialogTitle}
            >
              {props?.title}
            </HvDialogTitle>
            {props?.openProjectHistory &&
              <>
                {props?.auditResponse &&
                  <HvLoading className={styling.loader} />
                }
                {!props?.auditResponse && !props?.lastSeenResponse && props?.auditInitialData > 0 &&
                  <HvDialogContent>
                    {props?.auditData?.filter(audit => props?.auditLastSeen < audit?.audit_id)?.map((audit) => {
                      const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                      return (
                        <>
                            {audit?.updated_values &&
                              <>
                                <div className={styling.sectionStyle}>
                                  <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                    {projectCreate ? <Add /> : <Tool />}
                                  </HvTypography>
                                  <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                    {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                                  </HvTypography>
                                  <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                    {`${audit.updated_at.split('T')[0]} ${audit.updated_at.split('T')[1].split('.')[0].slice(0, 5)}`}
                                  </HvTypography>
                                </div>
                                {!projectCreate && audit?.updated_values?.project_name?.old !== null && audit?.updated_values?.project_name?.old !== undefined && (
                                  <TitleHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.short_name?.old !== null && audit?.updated_values?.short_name?.old !== undefined && (
                                  <ShortNameHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.stage?.old !== null && audit?.updated_values?.stage?.old !== undefined && (
                                  <StageHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.AddedStudies !== null && audit?.updated_values?.AddedStudies !== undefined && (
                                  <AddedStudiesHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.AddedStation !== null && audit?.updated_values?.AddedStation !== undefined && (
                                  <AddedStationHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.DeletedStation !== null && audit?.updated_values?.DeletedStation !== undefined && (
                                  <DeletedStationHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.UpdatedStation !== null && audit?.updated_values?.UpdatedStation !== undefined && (
                                  <UpdatedStationHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.status?.old !== null && audit?.updated_values?.status?.old !== undefined && (
                                  <StatusHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.visibility?.old !== null && audit?.updated_values?.visibility?.old !== undefined && (
                                  <VisibilityHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {projectCreate && audit?.updated_values?.project_name?.old === null && (
                                  <CreatedHistoryView
                                    auditTracingData={audit}
                                  />)}
                              </>
                            }
                        </>
                      )
                    })}
                     {props?.auditData?.filter(audit => props?.auditLastSeen < audit?.audit_id).length > 0 && (
                      <>
                        <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                      </>
                    )}
                    {props?.auditData?.filter(audit => props?.auditLastSeen >= audit?.audit_id)?.map((audit) => {
                      const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                      return (
                        <>
                          {audit?.updated_values &&
                            <>
                              <div className={styling.sectionStyle}>
                                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                  {projectCreate ? <Add /> : <Tool />}
                                </HvTypography>
                                <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                  {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                                </HvTypography>
                                <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                  {`${audit.updated_at.split('T')[0]} ${audit.updated_at.split('T')[1].split('.')[0].slice(0, 5)}`}
                                </HvTypography>
                              </div>
                              {!projectCreate && audit?.updated_values?.project_name?.old !== null && audit?.updated_values?.project_name?.old !== undefined && (
                                <TitleHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.short_name?.old !== null && audit?.updated_values?.short_name?.old !== undefined && (
                                <ShortNameHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.stage?.old !== null && audit?.updated_values?.stage?.old !== undefined && (
                                <StageHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.AddedStudies !== null && audit?.updated_values?.AddedStudies !== undefined && (
                                <AddedStudiesHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.AddedStation !== null && audit?.updated_values?.AddedStation !== undefined && (
                                <AddedStationHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.DeletedStation !== null && audit?.updated_values?.DeletedStation !== undefined && (
                                <DeletedStationHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.UpdatedStation !== null && audit?.updated_values?.UpdatedStation !== undefined && (
                                <UpdatedStationHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.status?.old !== null && audit?.updated_values?.status?.old !== undefined && (
                                <StatusHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {!projectCreate && audit?.updated_values?.visibility?.old !== null && audit?.updated_values?.visibility?.old !== undefined && (
                                <VisibilityHistoryView
                                  auditTracingData={audit}
                                />
                              )}
                              {projectCreate && audit?.updated_values?.project_name?.old === null && (
                                <CreatedHistoryView
                                  auditTracingData={audit}
                                />)}
                            </>
                          }
                        </>
                      )
                    })}
                  </HvDialogContent>}
                {!props?.auditResponse && props?.auditInitialData === 0 &&
                  <HvDialogContent>
                    {props?.auditData?.map((audit) => {
                      const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                      return (
                        <>
                          {audit?.updated_values &&
                            <>
                              <div className={styling.sectionStyle}>
                                <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                  {projectCreate ? <Add /> : <Tool />}
                                </HvTypography>
                                <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                  {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                                </HvTypography>
                                <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                  {`${audit.updated_at.split('T')[0]} ${audit.updated_at.split('T')[1].split('.')[0].slice(0, 5)}`}
                                </HvTypography>
                              </div>
                              {!projectCreate && audit?.updated_values?.project_name?.old !== null && audit?.updated_values?.project_name?.old !== undefined && (
                                  <TitleHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.short_name?.old !== null && audit?.updated_values?.short_name?.old !== undefined && (
                                  <ShortNameHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.stage?.old !== null && audit?.updated_values?.stage?.old !== undefined && (
                                  <StageHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.AddedStudies !== null && audit?.updated_values?.AddedStudies !== undefined && (
                                  <AddedStudiesHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.AddedStation !== null && audit?.updated_values?.AddedStation !== undefined && (
                                  <AddedStationHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.DeletedStation !== null && audit?.updated_values?.DeletedStation !== undefined && (
                                  <DeletedStationHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.UpdatedStation !== null && audit?.updated_values?.UpdatedStation !== undefined && (
                                  <UpdatedStationHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.status?.old !== null && audit?.updated_values?.status?.old !== undefined && (
                                  <StatusHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {!projectCreate && audit?.updated_values?.visibility?.old !== null && audit?.updated_values?.visibility?.old !== undefined && (
                                  <VisibilityHistoryView
                                    auditTracingData={audit}
                                  />
                                )}
                                {projectCreate && audit?.updated_values?.project_name?.old === null && (
                                  <CreatedHistoryView
                                    auditTracingData={audit}
                                  />)}
                            </>
                          }
                        </>
                      )
                    })}
                  </HvDialogContent>
                }
              </>}
          </>
        )}
      </HvDialog >
    </>
  );
};

export default React.memo(HistoryDialogView);
