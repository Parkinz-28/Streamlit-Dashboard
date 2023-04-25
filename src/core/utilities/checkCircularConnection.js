/**
 * Function to check circular connection between Binding nodes, returns True if found
 * @param   {<type>} param1 new Edge from binding dialog
 * @param   {<type>} param2 All the other edges available on canvas
 */

export const checkCircularConnection = (newEdge, edges) => {
    const visitedNodes = new Set();
    const checkCircularConnectionHelper = (nodeId) => {
      visitedNodes.add(nodeId);
      const connectedEdges = edges.filter((edge) => edge.source === nodeId);
      for (const edge of connectedEdges) {
        const targetId = edge.target;
        if (targetId === newEdge.source) {
          return true;
        }
        if (visitedNodes.has(targetId)) {
          continue;
        }
        if (checkCircularConnectionHelper(targetId)) {
          return true;
        }
      }
      return false;
    };
    if (checkCircularConnectionHelper(newEdge.target)) {
      return false;
    }
    return true;
  };