import { GET_RESOURCE_BY_STUDYID } from "../../../../core/services/dataService/workSpace/queries";
import { useQuery } from "@apollo/client";
import { useState } from "react";
import { useSelector } from 'react-redux';

const useWorkSpaceDrawer = (props) => {
  const [tooltipVisibility, setTooltipVisibility] = useState(true);
  const [searchFilter, setSearchFilter] = useState("");
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  const { loading: resourceLoading, error: resourceError, data: resourceData = {} } = useQuery(GET_RESOURCE_BY_STUDYID, {
    variables:
    {
      study_id: props.studyId
    }
  });

  const handleCloseDrawer = () => {
    props.setOpenDrawer(false);
    props.setClicked(prevState => ({
      ...prevState,
      isDrawerClicked: false
    }));
    props.reactFlowWrapper.current.focus();
  }

  const onDragStart = (event, label) => {
    event.dataTransfer.setData('application/reactflow', label);
    event.dataTransfer.effectAllowed = 'move';
  }

  const handleDragEnd = () => {
    setTooltipVisibility(false);
  }
  return { handleCloseDrawer, resourceData, resourceLoading, onDragStart, handleDragEnd, tooltipVisibility, setTooltipVisibility, workSpaceSliceInfo, searchFilter,
    setSearchFilter, };
};
export default useWorkSpaceDrawer;