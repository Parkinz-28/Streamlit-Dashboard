import React from "react";
import {
     HvLoading, HvDialogContent, HvTypography
} from "@hitachivantara/uikit-react-core";
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Tool, Add } from "@hitachivantara/uikit-react-icons";
import StageHistoryView from "./StageHistoryView";
import TitleHistoryView from "./TitleHistoryView";
import AddedStationHistoryView from "./AddedStationHistoryView";
import AddedNewMemberView from "./AddedNewMemberView";
import AddedStudiesHistoryView from "./AddedStudiesHistoryView";
import StatusHistoryView from "./StatusHistoryView";
import CreatedHistoryView from "./CreatedHistoryView";
import UpdatedStationHistoryView from "./UpdatedStationHistoryView";
import ShortNameHistoryView from "./ShortNameHistoryView";
import { PROJECT_CREATED, DUPLICATE_PROJECT_CREATED, MEMBERS_LIST_UPDATED } from "@core/constants";
import DeletedStationHistoryView from "./DeletedStationHistoryView";
import VisibilityHistoryView from "./VisibilityHistoryView";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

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
        margin: "-37px 0px 4px 350px",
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
    },
    timeStamp: {
        fontSize: "10px",
        color: theme.hv.palette.atmosphere.atmo5
    },
    deleteIcon: {
        margin: "0px 0px 0px 0px"
    },
    emptyHistory:{
        padding: "4px 20px 0px 20px",
        lineHeight: "21px"
    }
}));

const ProjectHistoryView = (props) => {
    const styling = useStyles();
    const { t } = useTranslation();
    return (
        <> 
            {props?.auditResponse &&
                <HvLoading className={styling.loader} />
            }
            {props?.auditData?.length === 0  && !props?.auditResponse &&
                    <HvTypography className={styling.emptyHistory}>{t("EmptyHistoryMsg")}</HvTypography>
            }
            {!props?.auditResponse && props?.auditInitialData > 0 && 
                <HvDialogContent>
                    {props?.auditData?.filter(audit => props?.auditLastSeen < audit?.audit_id)?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <> 
                                {audit?.updated_values && (Object.keys(audit?.updated_values).length !== 0 || audit?.note !== null) &&
                                    <>
                                        <div className={styling.sectionStyle}>
                                            <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                                {projectCreate ? <Add /> : <Tool />}
                                            </HvTypography>
                                            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                                {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                                            </HvTypography>
                                            <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                                <HvTimeAgo className={styling.timeStamp} timestamp={auditDate} />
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
                                        {!projectCreate && audit?.note !== null && (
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
                                        {memberListUpdated && audit?.updated_values?.AddedMembers !== null && audit?.updated_values?.AddedMembers !== undefined && (
                                            <AddedNewMemberView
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
                    {props?.auditData?.filter(audit => props?.auditLastSeen < audit?.audit_id).length > 0 &&(
                            <img alt="" className={styling.lastSeenStyle} src={ICONS.LASTSEEN}></img>
                    )}
                    {props?.auditData?.filter(audit => props?.auditLastSeen >= audit?.audit_id)?.map((audit) => {
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated = audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <>
                                {audit?.updated_values && (Object.keys(audit?.updated_values).length !== 0 || audit?.note !== null) &&
                                    <>
                                        <div className={styling.sectionStyle}>
                                            <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                                {projectCreate ? <Add /> : <Tool />}
                                            </HvTypography>
                                            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                                {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                                            </HvTypography>
                                            <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                                <HvTimeAgo className={styling.timeStamp} timestamp={auditDate} />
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
                                        {!projectCreate && audit?.note !== null && (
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
                                        {memberListUpdated && audit?.updated_values?.AddedMembers !== null && audit?.updated_values?.AddedMembers !== undefined && (
                                            <AddedNewMemberView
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
                        const auditDate = audit.updated_at + "+00:00";
                        const projectCreate = audit?.action?.includes(PROJECT_CREATED) || audit?.action?.includes(DUPLICATE_PROJECT_CREATED)
                        const memberListUpdated =  audit?.action?.includes(MEMBERS_LIST_UPDATED)
                        return (
                            <> 
                                {audit?.updated_values && (Object.keys(audit?.updated_values).length !== 0 || audit?.note !== null) &&
                                    <>
                                        <div className={styling.sectionStyle}>
                                            <HvTypography className={styling.toolStyle} variant="vizTextDisabled">
                                                {projectCreate ? <Add /> : <Tool />}
                                            </HvTypography>
                                            <HvTypography className={styling.toolIconStyle} variant="vizTextDisabled">
                                                {audit.changed_by?.given_name}  {audit.changed_by?.family_name}
                                            </HvTypography>
                                            <HvTypography className={styling.timeStyle} variant="vizTextDisabled">
                                                <HvTimeAgo className={styling.timeStamp} timestamp={auditDate} />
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
                                        {!projectCreate && audit?.note !== null && (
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
                                        {memberListUpdated && audit?.updated_values?.AddedMembers !== null && audit?.updated_values?.AddedMembers !== undefined && (
                                            <AddedNewMemberView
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
        </>
    );
};

ProjectHistoryView.propTypes = {
    auditResponse: PropTypes.bool,
    auditData: PropTypes.object,
    auditInitialData: PropTypes.number,
    auditLastSeen: PropTypes.number
  };

export default ProjectHistoryView;
