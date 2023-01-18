import { PARAMETER, NODES, PROPS } from "../../core/constants";

const useDataModel = (props) => {

    const processObjectToArray = (_modelData) => {
        let output = [];
    
        for (const variable in _modelData) {
          if (Object.keys(_modelData[variable]).length) {
            output.push(processNode(_modelData[variable]));
          }
        }
        return output;
      };
    
      const processNode = (pNode) => {
        let nodeKey = pNode['type'] !== PARAMETER ? NODES : PROPS;
        for (const variable in pNode) {
          if (typeof pNode[variable] !== 'string' && !pNode[variable].length) {
            if (!pNode[nodeKey]) {
              pNode[nodeKey] = [];
            }
            let processedNode = processNode(pNode[variable]);
            if(pNode[nodeKey].indexOf(processedNode) === -1)
                pNode[nodeKey].push(processedNode);
          }
        }
        return pNode;
      };

    const getFilterData = (data,key) => {
        let output = data.filter(item=>{return item.type===key});
        return output;
    }

    return {
        getFilterData,
        processObjectToArray
    };
};

export default useDataModel;