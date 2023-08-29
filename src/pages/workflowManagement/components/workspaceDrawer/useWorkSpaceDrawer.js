import { useState,useEffect } from "react";
import { useSelector } from 'react-redux';
import { useQuery } from "@apollo/client";

import { GET_RESOURCE_BY_STUDYID } from "core/services/dataService/workSpace/queries";

const useWorkSpaceDrawer = (props) => {
  const [tooltipVisibility, setTooltipVisibility] = useState(true);
  const [isExpand,setIsExpand] = useState({})
  const [symmetricalAsymmtrical,setSymmetricalAsymmtrical] = useState()
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const {
    loading: resourceLoading,
    data: resourceData = {},
  } = useQuery(GET_RESOURCE_BY_STUDYID, {
    variables: {
      study_id: props.studyId,
    },
  });
   
  useEffect(()=>{
    const dataExpand = JSON.parse(localStorage.getItem(`isExpand${workSpaceSliceInfo.workSpaceId}`));
    let data = symmetricalAsymmtricalData()
    setSymmetricalAsymmtrical(data) 
    if(dataExpand){
      setIsExpand(dataExpand);
    }else setIsExpand({})
  },[resourceData.fn_get_list_of_filters])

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

  //Getting all data of filter type data
  const symmetricalAsymmtricalData =()=>{
    const allData = resourceData.fn_get_list_of_filters
    let filtData = allData?.map((data) => {
      if (data!==null && JSON.parse(localStorage?.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`))?.state === "true" ) {
        return (JSON.parse(localStorage.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`)).name)
      }
    })
    return filtData;
  }

// set and get data from localStorage for filter
 const symmetricalAsymmtricalButton = (e,name) =>{
  let allSelectedParameter = []
  const identifyState = JSON.parse(localStorage.getItem(`${name}${workSpaceSliceInfo.workSpaceId}`))
  if(identifyState && identifyState.name === name && identifyState.state === "true"){
    localStorage.setItem(`${name}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({name,state:"false"}))
  }else localStorage.setItem(`${name}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({name,state:"true"}))
  
  allSelectedParameter = symmetricalAsymmtricalData()
  setSymmetricalAsymmtrical(allSelectedParameter)
 }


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
    symmetricalAsymmtricalButton,
    symmetricalAsymmtrical
  };
};
export default useWorkSpaceDrawer;
