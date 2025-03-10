import React, { useState } from "react";
import {
  HvTableBody,
} from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import TaskRow from "./TaskRow";
import GroupHeaderRow from "./GroupHeaderRow";
function TaskTableView({
  group,
  onMoveGroup,
}) {

  const [expanded, setExpanded] = useState(true);
  return (
    <>
      <GroupHeaderRow
        group={group}
        onMoveGroup={onMoveGroup}
        expanded={expanded}
        setExpanded={setExpanded}
      />

      {/* Rendering child rows */}
      {expanded && (
        <HvTableBody>
          {group.children.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </HvTableBody>
      )}
    </>
  );

};

TaskTableView.propTypes = {
  group: PropTypes.object,
  onMoveGroup: PropTypes.func,
};

export default TaskTableView;