import React, { useState } from 'react';
import { columns } from '../../components/constants';
import {
  HvTableCell,
  HvTableRow,
  HvTag
} from "@hitachivantara/uikit-react-core";
import { css } from '@emotion/react';
import PropTypes from "prop-types";
import StatePopper from '@pages/studyManagement/taskManagement/components/statePopper';
import TaskStatusUpdateView from '@pages/studyManagement/taskManagement/components/dialogs/taskStatusUpdateView';

const styles = {
  labelView: css({
    minWidth: "500px",
  }),
  actionContainer: css({
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
  }),
}

function TaskRow({ task }) {

  const [showChangeStateConfirmation, setShowChangeStateConfirmation] = useState(null);

  const renderCellValue = (column, value) => {
    if ((column.accessor === "configuration" || column.accessor === "environment") && value) {
      return <HvTag color="neutral_20" label={value} type="semantic" />;
    }

    return value;
  };

  return (
    <>
      <HvTableRow key={task.id}>
        {columns.map((column) => (
          <HvTableCell
            key={column.accessor}
            className={column.accessor === "name" && styles.labelView}
          >
            {renderCellValue(column, task[column.accessor])}
          </HvTableCell>
        ))}
        <HvTableCell>
          <StatePopper handleTaskStateChange={(state) => setShowChangeStateConfirmation(state)} />
        </HvTableCell>
      </HvTableRow>
      {
        showChangeStateConfirmation && 
        <TaskStatusUpdateView
          onClose={() => setShowChangeStateConfirmation(null)}
          newState={showChangeStateConfirmation}
          taskId={task.id}
        />
      }
    </>
  )
}

TaskRow.propTypes = {
  task: PropTypes.object
};

export default React.memo(TaskRow);