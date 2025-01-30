import React, { useState } from 'react';
import PropTypes from 'prop-types';
import TaskActionBar from './components/TaskActionBar';
import TaskTable from './components/TaskTable';
import { css } from "@emotion/css";

const styles = {
  contentContainer: css({
    display: "flex",
    flexDirection: "column",
    flex: 1,
  }),
}

function TaskManagement({ study }) {

  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className={styles.contentContainer}>
      <TaskActionBar study={study} onSearchTermChange={setSearchTerm} />
      <TaskTable studyId={study.id} searchTerm={searchTerm}/>
    </div>
  )
}

export default React.memo(TaskManagement);

TaskManagement.propTypes = {
  study: PropTypes.shape({
    id: PropTypes.number,
    shortName: PropTypes.string
  }),
};