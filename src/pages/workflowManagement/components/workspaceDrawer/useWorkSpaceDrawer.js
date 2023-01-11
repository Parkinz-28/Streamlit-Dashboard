import { GET_RESOURCE_BY_STUDYID } from "../../../../core/services/dataService/workSpace/queries";
import { useQuery } from "@apollo/client";

const useWorkSpaceDrawer = (props) => {
  const { loading: resourceLoading, error: resourceError, data: resourceData = {} } = useQuery(GET_RESOURCE_BY_STUDYID, {
    variables:
    {
      study_id: 1
    }
  })
  const handleCloseDrawer = () => {
    props.setOpenDrawer(false);
  }
  return { handleCloseDrawer, resourceData, resourceLoading };
};
export default useWorkSpaceDrawer;