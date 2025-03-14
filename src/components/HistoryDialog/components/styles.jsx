import { css } from "@emotion/css";
import { theme } from "@hitachivantara/uikit-react-core";

export const styles = {
  projectNameStyle: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
  }),
  stationNameStyle: css({
    margin: "0px 0px 0px 0px",
    lineHeight: "21px",
  }),
  stationContentStyle: css({
    margin: "0px 0px 0px 16px",
    lineHeight: "21px",
    wordWrap: "break-word",
  }),
  stateStyle: css({
    margin: "1px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  oldTitleStyle: css({
    backgroundColor: theme.colors.atmo3,
    padding: "2px 4px 2px 4px",
    marginLeft: "5px",
    textOverflow: "ellipsis",
    maxWidth: "200px",
  }),
  studyNameStyle: css({
    margin: "0px 0px -18px 42px",
    display: "flex",
  }),
  resourceNameStyle: css({
    margin: "-2px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  studyChangeStyle: css({
    lineHeight: "21px",
  }),
  approvalProjectName: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
  }),
  approvalResourceName: css({
    marginRight: "5px",
    lineHeight: "21px",
  }),
  approvalOldState: css({
    color: theme.colors.secondary_60,
    textDecoration: "line-through",
    margin: "1px 5px 0px 0px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  approvalState: css({
    margin: "1px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  approvalNextStyle: css({
    width: "9px",
  }),
  dialogPopUp: css({
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "650px",
      height: "80%",
    },
  }),
  dialogTitle: css({
    maxHeight: "fit-content",
  }),
  timeStyle: css({
    margin: "-35px 20px 0px 0px", //-36px given for TaskHistoryView.jsx
    display: "flex",
    justifyContent:"flex-end"
  }),
  timeStyleNoUser: css({
    display: "flex",
    margin: "0px 20px 0px 0px",
  }),
  toolStyle: css({
    display: "flex",
    paddingLeft: "13px"
  }),
  toolStyleNoUser: css({
    margin: "0px 0px 0px 10px",
    display: "flex",
    float: "left",
  }),
  toolEditStyle: css({
    margin: "0px 0px 0px 3px",
    display: "flex",
  }),
  sectionStyle: css({
    margin: "15px 0px -5px 0px",
  }),
  createdStyle: css({
    margin: "24px 0px -5px 0px",
  }),
  lastSeenStyle: css({
    margin: "0 auto 10px auto",
  }),
  borderStyle: css({
    display: "flex",
    flexDirection: "row",
    borderBottom: `2px solid ${theme.colors.atmo3}`,
  }),
  loader: css({
    height: "80%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  }),
  toolIconStyle: css({
    margin: "-32px 0px 20px 44px",
  }),
  toolComputingStyle: css({
    margin: "0px 0px 0px 4px",
    display: "flex",
  }),
  toolIconEditStyle: css({
    margin: "-32px 0px 22px 44px",
  }),
  toolComputingIcon: css({
    margin: "0px 0px 0px 10px",
    display: "flex",
  }),
  timeStamp: css({
    fontSize: "10px",
    color: theme.colors.secondary_60,
  }),
  deleteIcon: css({
    margin: "10px 0px 7px 10px",
  }),
  taskCreated: css({
    margin: "0px 5px 0px 28px",
    display: "flex",
  }),
  newTaskCreated: css({
    margin: "0px 5px 0px 0px",
    display: "flex",
  }),
  taskCreatedNoUser: css({
    margin: "0px 5px 0px 0px",
    display: "flex",
  }),
  taskName: css({
    display: "flex",
    flexWrap: "wrap",
    margin: "2px 0px 0px 0px",
  }),
  taskNameNoUser: css({
    display: "flex",
    flexWrap: "wrap",
    margin: "-15px 0px -30px 0px",
  }),
  taskAttempt: css({
    padding: "1px 4px 1px 4px",
    marginTop: "-2px",
    marginRight: 4,
    marginBottom:4,
    backgroundColor: theme.colors.atmo3,
  }),
  copyVersion: css({
    padding: "0px 5px 0px 5px",
    backgroundColor: theme.colors.atmo3,
  }),
  noteContentStyle: css({
    margin: "-15px 0px 0px 16px",
    display: "flex",
  }),
  emptyHistory: css({
    padding: "4px 20px 0px 20px",
    lineHeight: "21px",
  }),
  copiedProjectNameStyle: css({
    margin: "-15px 0px -15px 25px",
    display: "flex",
    flexWrap: "wrap",
  }),
  projectCopiedName: css({
    margin: "0px 5px 0px 5px",
    backgroundColor: theme.colors.atmo3,
  }),
  memberLeftStyle: css({
    backgroundColor: theme.colors.atmo3,
    marginLeft: "5px",
  }),
  memberIconStyle: css({
    width: "18px",
    height: "22px",
    marginLeft: "8px",
  }),
  projectHistoryTimeStyle: css({
    margin: "-37px 0px 4px 470px",
    display: "flex",
  }),
  projectHistoryToolStyle: css({
    display: "flex",
  }),
  projectHistorySectionStyle: css({
    margin: "10px 0px 0px 0px",
  }),
  projectHistoryLastSeenStyle: css({
    marginTop: "10px",
  }),
  projectHistoryStateStyle: css({
    margin: "0px 0px 20px 45px",
  }),
  shortNameHistoryProjectNameStyle: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
    flexWrap: "wrap",
    lineHeight: "21px",
  }),
  shortNameHistoryResourceNameStyle: css({
    marginRight: "5px",
    lineHeight: "21px",
  }),
  shortNameHistoryOldTitleStyle: css({
    textDecoration: "line-through",
    backgroundColor: theme.colors.atmo3,
    marginLeft: "5px",
    padding: "2px 4px 2px 4px",
    color: theme.colors.secondary_60,
  }),
  nextStyle: css({
    marginLeft: "5px",
    width: "9px",
  }),
  StageHistoryProjectNameStyle: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
    flexWrap: "wrap",
  }),
  StageHistoryOldTitleStyle: css({
    textDecoration: "line-through",
    backgroundColor: theme.colors.atmo3,
    margin: "0px 5px 0px 5px",
    flex: "0 0 auto",
    padding: "2px 4px 2px 4px",
    color: theme.colors.secondary_60,
  }),
  newTitleStyle: css({
    backgroundColor: theme.colors.atmo3,
    margin: "0px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
  }),
  StageHistoryResourceNameStyle: css({
    margin: "0px 0px -10px -20px",
    lineHeight: "21px",
  }),
  StageHistoryNextStyle: css({
    width: "9px",
  }),
  StageHistoryNoteContentStyle: css({
    margin: "0px 0px -18px 41px",
    display: "flex",
  }),
  noteCommenttStyle: css({
    margin: "0px 0px 0px 5px",
    backgroundColor: theme.colors.atmo3,
    padding: "0px 4px 2px 4px",
    overflow: "hidden",
    wordWrap: "break-word",
    lineHeight: "21px",
  }),
  publishedStudyStyle: css({
    margin: "0px 0px -15px 61px",
    display: "flex",
    flexWrap: "wrap",
  }),
  publishedDataStyle: css({
    margin: "-1px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  changedStage: css({
    margin: "0px 0px 5px 25px",
  }),
  projectNoteStyle: css({
    margin: "0px 0px -18px 0px",
  }),
  TaskHistoryToolStyle: css({
    display: "flex",
  }),
  TaskHistorySectionStyle: css({
    margin: "10px 0px 20px 4px",
  }),
  TaskHistoryTaskName: css({
    display: "flex",
    flexWrap: "wrap",
    margin: "0 0 -15px 0px",
  }),
  taskHistoryContainerStyle: css({
    display: "flex",
    alignItems: "center",
    marginTop:"10px"
  }),
  TaskHistoryTaskNameNoUser: css({
    display: "flex",
    flexWrap: "wrap",
    paddingBottom: "0px",
  }),
  addParamorTaskStyle: css({
    display: "flex",
    flexWrap: "wrap",
    margin: "0px 5px -15px 0px",
  }),
  editParameterStyle: css({
    display: "flex",
    flexDirection:"column",
    flexWrap: "wrap",
    margin: "0px 0px -15px 0px",
  }),
  taskNameorParamAlignment: css({
    margin: "0px 0px 10px 28px",
    display: "flex",
    flexWrap: "wrap",
  }),
  
  TitleHistoryProjectNameStyle: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
    flexWrap: "wrap",
    lineHeight: "21px",
  }),
  TitleHistoryTitleNameStyle: css({
    margin: "2px 0px 0px 0px",
  }),
  TitleHistoryOldTitleStyle: css({
    textDecoration: "line-through",
    backgroundColor: theme.colors.atmo3,
    padding: "2px 4px 2px 4px",
    marginLeft: "5px",
    color: theme.colors.secondary_60,
    textOverflow: "ellipsis",
    maxWidth: "130px",
  }),
  TitleHistoryNewTitleStyle: css({
    backgroundColor: theme.colors.atmo3,
    padding: "2px 4px 2px 4px",
    marginLeft: "5px",
    textOverflow: "ellipsis",
    alignContent: "center",
    maxWidth: "130px",
  }),
  changeSnNameStyle: css({
    margin: "0px 0px 0px 0px",
    lineHeight: "21px",
  }),
  stationFieldStyle: css({
    margin: "0px 0px 0px 16px",
    textWrap: "nowrap",
  }),
  updatedMemberProjectNameStyle: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
    lineHeight: "21px",
  }),
  updatedMemberStationNameStyle: css({
    margin: "-15px 0px -18px 25px",
    display: "flex",
  }),
  resourceOldNameStyle: css({
    margin: "-2px 0px 0px 5px",
    backgroundColor: theme.colors.atmo3,
    padding: "2px 4px 2px 4px",
    textDecoration: "line-through",
    color: theme.colors.secondary_60,
  }),
  updateStationResourceNameStyle: css({
    margin: "-2px 0px 0px 5px",
    padding: "2px 4px 2px 4px",
    minWidth: "70px",
    backgroundColor: theme.colors.atmo3,
  }),
  updateStationResourceOldNameStyle: css({
    margin: "-2px 0px 0px 5px",
    backgroundColor: theme.colors.atmo3,
    padding: "2px 4px 2px 4px",
    textDecoration: "line-through",
    minWidth: "70px",
    color: theme.colors.secondary_60,
  }),
  updatedMemberProjectNameStyle1: css({
    margin: "0px 0px -18px 25px",
    display: "flex",
    lineHeight: "21px",
  }),
  oldStateStyle: css({
    color: theme.colors.secondary_60,
    textDecoration: "line-through",
    margin: "1px 5px 0px 0px",
    padding: "2px 4px 2px 4px",
    backgroundColor: theme.colors.atmo3,
  }),
  contentStyle: css({
    marginLeft: "0px",
    paddingRight: "16px",
  }),
  
  tagStyle: css({
    "& .HvTag-label": {
      fontSize: theme.fontSizes.sm,
    },
    height: "21px !important",
    margin: "0px 5px 0px 5px",
  }),
  upgradeTagStyle: css({
    "& .HvTag-label": {
      fontSize: theme.fontSizes.sm,
      textDecoration: "line-through"
    },
    margin: "0px 5px 0px 5px",
    height: "21px !important",
  }),
  nextIcon: css({
    height: "20px"
  }),
  accordionRoot: css({
    boxShadow:"none !important",
    margin: "10px 0px 0px 0px",
    justifyContent: "flex-start"
  }),
  accordionStyles: css({
    "& .HvAccordion-label:hover": {
        borderRadius: 2,
        background: 'none',
        height: 21,
      },
      "& .HvAccordion-label": {
        borderRadius: 2,
        justifyContent: "space-between",
        background: 'none',
        height: 21,

      },
    "& .HvAccordion-container":{
        backgroundColor: theme.colors.atmo1,
    },
    minWidth: "100%",
    display: "flex",
    flexDirection:"column",
    justifyContent: "space-between",
    margin: "0px 0px 0px 0px",
  }),
  accordionLabel: css({
    display: "flex",
    flexDirection: "row-reverse",
    justifyContent: "left",
    alignItems: "center",
  }),
  numberCount: css({
    fontStyle: "italic", 
    fontSize: ".8rem",   
  }), 
  popperStyle: css({
    "& .HvTooltip-tooltip": {
        color: theme.colors.base_dark,
        overflow: "hidden",
        height: 15,
        display: "flex",
        alignItems: "center",
        margin: "0px 0px 0px -25px !important"
      },
  }),
  tagStyleAggregator: css({
    display: "flex",
    alignItems: "center",
    fontSize: "14px",
    width: "fit-content !important",
    height: "fit-content !important",
    padding: "0px 5px 0px 5px",
    backgroundColor: theme.colors.atmo3,
  }),
  typoStyleTask: css({
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    whiteSpace: "nowrap",
    overflow: "hidden",
    padding: "2px 5px",
    backgroundColor: theme.colors.atmo3,
  }),
  nodesUpgradeContainer: css({
    display: "flex",
    margin: "0px 28px",
    alignItems: "left",
    flexDirection: "column",
    overflow: "hidden",
    gap: 15
  }),
  worspace_upgraded: css({
    display: "flex"
  }),
  listItemStyle: css({
    width: "100%",
    padding: "0px 0px 0px 5px",
  }),
  accordionBottomNoMargin: css({
    margin: "0px 0px 0px 0px",
  }),
  accordionBottomWithMargin: css({
    margin: "0px 0px 12px 0px",
  })
};
