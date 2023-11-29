import { useSelector } from "react-redux";

const useOutputDataModel = (props) => {
  const OutputGroups = useSelector((state) => state.workspaceStore.canvas.selectedNode.Output);

  return {
    OutputGroups,
  };
};

export default useOutputDataModel;