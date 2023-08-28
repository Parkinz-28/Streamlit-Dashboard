import { useState,useEffect } from "react";
import { useSelector } from 'react-redux';
import { useQuery } from "@apollo/client";

import { GET_RESOURCE_BY_STUDYID,GET_UNIQUE_FILTERED_LIST } from "core/services/dataService/workSpace/queries";

const useWorkSpaceDrawer = (props) => {
  const [tooltipVisibility, setTooltipVisibility] = useState(true);
  const [isExpand,setIsExpand] = useState({})
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const [symAsym,setSymAsym] = useState()
  const {
    loading: resourceLoading,
    error: resourceError,
    data: resourceData = {},
  } = useQuery(GET_RESOURCE_BY_STUDYID, {
    variables: {
      study_id: props.studyId,
    },
  });
   
  useEffect(()=>{
    const dataExpand = JSON.parse(localStorage.getItem(`isExpand${workSpaceSliceInfo.workSpaceId}`));
    if(dataExpand){
      setIsExpand(dataExpand);
    }else setIsExpand({})
  },[])
  useEffect(()=>{
    localStorage.setItem(`isExpand${workSpaceSliceInfo.workSpaceId}`,JSON.stringify(isExpand)); 
  },[isExpand])

  const accordionChange = (dataName) => {
    setIsExpand((prevState) => ({
      ...prevState,
      [dataName]: !prevState[dataName],
    }));
  };

  const handleCloseDrawer = () => {
    props.setOpenDrawer(false);
    props.setClicked((prevState) => ({
      ...prevState,
      isDrawerClicked: false,
    }));
    props.reactFlowWrapper.current.focus();
  };

  const onDragStart = (event, label) => {
    event.dataTransfer.setData("application/reactflow", label);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setTooltipVisibility(false);
  };
  const symDataAsym =()=>{
    const allData = resourceData.fn_get_list_of_filters
    let filtData = allData?.map((data) => {
      if (data!==null && JSON.parse(localStorage?.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`))?.state === "true" ) {
        return (JSON.parse(localStorage.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`)).btnName)
      }
    })
    return filtData;
  }
 const symAsymButton = (e,btnName) =>{

  let allSelectedParameter = []

  const identifyState = JSON.parse(localStorage.getItem(`${btnName}${workSpaceSliceInfo.workSpaceId}`))

  if(identifyState && identifyState.btnName === btnName && identifyState.state === "true"){
    localStorage.setItem(`${btnName}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({btnName,state:"false"}))
  }else localStorage.setItem(`${btnName}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({btnName,state:"true"}))

  allSelectedParameter = symDataAsym()

   setSymAsym(allSelectedParameter)
 }
 useEffect(()=>{
  let data = symDataAsym()
  setSymAsym(data)
  
},[resourceData.fn_get_list_of_filters])

  return {
    handleCloseDrawer,
    resourceData,
    resourceLoading,
    onDragStart,
    handleDragEnd,
    tooltipVisibility,
    setTooltipVisibility,
    isExpand,
    accordionChange,
    symAsymButton,
    symAsym
  };
};
export default useWorkSpaceDrawer;
