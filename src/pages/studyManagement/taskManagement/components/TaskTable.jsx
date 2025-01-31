import React, { useMemo } from "react";
import {  HvLoading, HvTableContainer, HvTable } from "@hitachivantara/uikit-react-core";
import TaskTableView from "./TaskTableView";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";
import { useMutation, useQuery } from "@apollo/client";
import { useTranslation } from "react-i18next";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { UPDATE_STUDY_GROUP_ORDER } from "@core/services/dataService/studyManagement/mutations";
import { STUDY_MANAGEMENT } from "@core/constants";
import PropTypes from "prop-types";
import styles from "../../styles";
import { applySearchOnTaskNames, processGroupData } from "../utils";

const TaskTable = ({ studyId, searchTerm }) => {

  const classes = styles();
  const { t } = useTranslation();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const { data: taskGroupsData, loading } = useQuery(
    GET_GROUPS_AND_TASKS,
    {
      fetchPolicy: 'network-only',
      variables: { studyId }
    }
  );

  const [updateStudyResourceGroupOrder] = useMutation(
    UPDATE_STUDY_GROUP_ORDER,
    {
      fetchPolicy: "no-cache",
      onError: () => {
        displayErrorSnackBar(t("StudyManagement.UpdateGroupOrderFailureToast"));
      },
      onCompleted: () => {
        displaySuccessSnackBar(t("StudyManagement.UpdateGroupOrderSuccessToast"));
      }
    }, 
  );

  const groups = useMemo(() => taskGroupsData?.view_study_groups.map(data => processGroupData(data)), [taskGroupsData]);
  const filteredGroups = useMemo(() => applySearchOnTaskNames(groups, searchTerm), [groups, searchTerm]);
  const onMoveGroup = async (rowId, direction) => {
    const rowIndex = groups.findIndex((row) => row.id === rowId);
    if (rowIndex === -1) return;

    const swapIndex = direction === "up" ? rowIndex - 1 : rowIndex + 1;
    if ((swapIndex <= -1 || swapIndex >= groups.length) || groups[swapIndex]?.name === STUDY_MANAGEMENT.GENERAL) return;

    const newData = [...groups];
    const tempRow = newData[rowIndex];
    newData[rowIndex] = newData[swapIndex];
    newData[swapIndex] = tempRow;

    await updateStudyResourceGroupOrder({
      variables: {
        study_id: studyId,
        group_details: newData.map((group, index) => ({
          order_by: index + 1,
          study_resource_group_id: group.id,
        })),
      },
      refetchQueries: [GET_GROUPS_AND_TASKS]
    });
  };

  return (
    <div className={classes.tableView}>
      {loading ? (
        <HvLoading className={classes.centerLoading} />
      ) : (
        <HvTableContainer className={classes.tableContainer}>
          <HvTable variant="listrow">
            {filteredGroups.map((group) => (
              <TaskTableView
                key={group.id}
                group={group}
                onMoveGroup={onMoveGroup}
              />
            ))}
          </HvTable>
        </HvTableContainer>
      )}
    </div>
  );
};

TaskTable.propTypes = {
  studyId: PropTypes.number,
  searchTerm: PropTypes.string,
};

export default TaskTable;
