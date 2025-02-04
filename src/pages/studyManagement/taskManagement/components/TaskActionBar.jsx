import React, { useState } from 'react';
import {
  HvInput,
  HvContainer,
  HvButton,
  theme
} from "@hitachivantara/uikit-react-core";
import { t } from 'i18next';
import { Add } from "@hitachivantara/uikit-react-icons";
import CreateNewTaskView from './dialogs/createNewTaskView';
import CreateEditGroupView from '../../groupManagement/components/dialogs/createEditGroupView';
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const styles = {
  mainCointainer: css({
    padding: "16px !important",
    display: "flex",
    justifyContent: "space-between",
    borderBottom: "none"
  }),
  main: css({
    width: "20%",
  }),
  buttons: css({
    display: "flex",
    gap: "8px",
    color: theme.colors.atmo1,
  }),
}

const TaskActionBar = ({ study, onSearchTermChange }) => {

  const [showTaskCreationDialog, setShowTaskCreationDialog] = useState(false);
  const [showGroupCreationDialog, setShowGroupCreationDialog] = useState(false);

  return (
    <>
      <HvContainer className={styles.mainCointainer}>
        <HvInput
          className={styles.main}
          placeholder={t("Placeholders.SearchTasks")}
          type="search"
          onChange={(e) => onSearchTermChange(e.target.value)}
          id="taskSearchBar"
          inputProps={{autoComplete:"off"}}
        />
        <div className={styles.buttons}>
          <HvButton variant="primary" id="new-task" startIcon={<Add />} onClick={() => setShowTaskCreationDialog(true)}>{t("Buttons.NewTaskBtnLabel")}</HvButton>
          <HvButton variant="secondary" id="new-group" startIcon={<Add />} onClick={() => setShowGroupCreationDialog(true)} >{t("Buttons.NewGroupBtnLabel")}</HvButton>
        </div>
      </HvContainer>
      {showTaskCreationDialog && <CreateNewTaskView onClose={() => setShowTaskCreationDialog(false)} study={study} />}
      {showGroupCreationDialog && <CreateEditGroupView onClose={() => setShowGroupCreationDialog(false)} studyId={study.id} />}
    </>
  );
}

TaskActionBar.propTypes = {
  study: PropTypes.shape({
    id: PropTypes.number,
    shortName: PropTypes.string
  }),
  onSearchTermChange: PropTypes.func 
};

export default TaskActionBar;
