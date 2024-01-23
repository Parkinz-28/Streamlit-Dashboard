
import { useSelector } from "react-redux";

const useDataModel = (props) => {
  const InputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  
  return {
    InputGroups,
  };
};

export default useDataModel;