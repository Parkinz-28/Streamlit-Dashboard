import {
  HvListContainer,
  HvListItem,
  HvTypography,
  HvCheckBox,
  theme,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons.js";
import { css } from "@emotion/css";
import { AGGREGATOR, TSE_ICON_PREFIX, COLLECTOR, MERGER, STAIONINSTANCED } from "@core/constants";
import PropTypes from "prop-types";
import TimeAgo from "@components/timeAgo/TimeAgo";

const styles = {
  alignListElement: css({
    backgroundColor: theme.colors.atmo2,
    borderRadius: 4,
    padding: 4,
    marginBottom: 10,
    "& .HvListItem-root": {
      marginBottom: 0,
    },
  }),
  timeAgoStyle: css({
    marginLeft: "8px"
  }),
  alignListSubElement: css({
    display: "flex",
    alignItems: "center",
    marginBottom: 0,
    gap: 5,
  }),
  releaseNoteStyle: css({
    right: 8,
    position: "absolute",
  }),
  aggIcon:css({
    margin:4
  })
};
const TaskUpgradeNodeList = (props) => {
  const { t } = useTranslation();
  const styling = styles;

  const openReleaseNotes = (url) => {
    window.open(url,'_blank');
  }

  const taskNodeIcon = (nodeType) => {
    switch (nodeType) {
      case AGGREGATOR[1]:
        return <img alt={nodeType} src={ICONS.AGGICON} className={styling.aggIcon}/>;
      case TSE_ICON_PREFIX: 
        return <img alt={nodeType} src={ICONS.TSEICON}/>;
      case COLLECTOR:
        return <img alt={nodeType} src={ICONS.COLLECTORCUSTOM}/>;
      case MERGER:
        return <img alt={nodeType} src={ICONS.MERGERCUSTOM}/>;
      default: 
        return <img alt={nodeType} src={ICONS.COMPUTINGTASK} />;
    }
  };

  return (
    <HvListContainer>
      {props?.tasks.map((task) => {
        const taskInstance = t("TaskUpgrade.TaskInstance",{count:task.count, plural:+ task?.count > 1 ? 's' : ""});
        const stationInstance = t("TaskUpgrade.StationInstance",{count:task.count, plural:task.count > 1 ? 's' : ''});
        return (
        <div key={task?.id} className={styling.alignListElement}>
          <HvListItem disableGutters>
            <div className={styling.alignListSubElement}>
              <HvCheckBox
                checked={task?.checked}
                onClick={(event) => {
                  props.handleCheckBoxClick(event, task);
                }}
              />
              {taskNodeIcon(task.type)}
              <HvTypography>{task?.name + " " + `v${task?.latest_version} ${ task.latest_revision !== undefined && task.latest_revision !== null? t("Global.RevisionNumber",{number:task.latest_revision}) :""}`}</HvTypography>
              {task.release_notes && (
                <HvTypography
                  variant="label"
                  className={styling.releaseNoteStyle}
                >
                  <HvButton variant="semantic" onClick={() => openReleaseNotes(task.release_notes)}>
                    {t("TaskUpgrade.ReleaseNote")}
                  </HvButton>
                </HvTypography>
              )}
            </div>
          </HvListItem>
          <HvTypography variant="vizTextDisabled" className={styling.timeAgoStyle}>
            <TimeAgo
              timestamp={task.release_date}
              justText
            />
            . {task.instance_type === STAIONINSTANCED? stationInstance : taskInstance}
          </HvTypography>
        </div>
      )})}
    </HvListContainer>
  );
};
TaskUpgradeNodeList.propTypes = {
  tasks: PropTypes.array,
  handleCheckBoxClick: PropTypes.func

}
export default TaskUpgradeNodeList;
