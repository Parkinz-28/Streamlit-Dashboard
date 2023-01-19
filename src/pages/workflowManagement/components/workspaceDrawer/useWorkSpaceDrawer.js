import { GET_RESOURCE_BY_STUDYID } from "../../../../core/services/dataService/workSpace/queries";
import { useQuery } from "@apollo/client";

const useWorkSpaceDrawer = (props) => {
  const { loading: resourceLoading, error: resourceError, data: resourceData = {} } = useQuery(GET_RESOURCE_BY_STUDYID, {
    variables:
    {
      study_id: props.studyId
    }
  });

  const handleCloseDrawer = () => {
    props.setOpenDrawer(false);
  }

  const onDragStart = (event,label) => {
    event.dataTransfer.setData('application/reactflow', label);
    event.dataTransfer.effectAllowed = 'move';
  }

  return { handleCloseDrawer, resourceData, resourceLoading,onDragStart };
};
export default useWorkSpaceDrawer;