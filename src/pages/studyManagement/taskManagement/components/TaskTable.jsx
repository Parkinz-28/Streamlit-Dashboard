import React, { useMemo } from "react";
import {  HvLoading, HvTableContainer, HvTable, HvContainer } from "@hitachivantara/uikit-react-core";
import TaskTableView from "./TaskTableView";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";
import { useMutation, useQuery } from "@apollo/client";
import { useTranslation } from "react-i18next";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { UPDATE_STUDY_GROUP_ORDER } from "@core/services/dataService/studyManagement/mutations";
import PropTypes from "prop-types";
import { applySearchOnTaskNames, processGroupData } from "../utils";
import { css } from "@emotion/css";

const styles = {
  centerLoading: css({
    height: "calc(100% - 50px)",
    width: "calc(100% - 50px)",
  }),
  tableContainer: css({
    padding: "0px 16px",
    borderTop: "none",
  }),
};

const TaskTable = ({ studyId, searchTerm }) => {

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
        displayErrorSnackBar(t("SnackBar.UpdateGroupOrderFailure"));
      },
      onCompleted: () => {
        displaySuccessSnackBar(t("SnackBar.UpdateGroupOrderSuccess"));
      }
    }, 
  );

  const groups = useMemo(() => taskGroupsData?.view_study_groups.map(data => processGroupData(data)), [taskGroupsData]);
  const filteredGroups = useMemo(() => applySearchOnTaskNames(groups, searchTerm), [groups, searchTerm]);

  // function to move the group up or down
  const onMoveGroup = async (rowId, direction) => {
    const rowIndex = groups.findIndex((row) => row.id === rowId);
    if (rowIndex === -1) return;

    const swapIndex = direction === "up" ? rowIndex - 1 : rowIndex + 1;
    if ((swapIndex <= -1 || swapIndex >= groups.length) || groups[swapIndex]?.studyId === null) return;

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
    <>
      {loading ? (
      <HvContainer>
        <HvLoading className={styles.centerLoading} />
      </HvContainer>
      ) : (
        <HvTableContainer className={styles.tableContainer}>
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
    </>
  );
};

TaskTable.propTypes = {
  studyId: PropTypes.number,
  searchTerm: PropTypes.string,
};

export default TaskTable;
