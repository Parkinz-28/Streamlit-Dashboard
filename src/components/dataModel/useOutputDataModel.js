import { useSelector } from "react-redux";

const useOutputDataModel = (props) => {
  const OutputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode.Output);
  const initOutputValue = useSelector((state) => state.workspaceStore.canvas.selectedNode.Input.initOutputValue);

  return {
    OutputGroups,
    initOutputValue
  };
};

export default useOutputDataModel;