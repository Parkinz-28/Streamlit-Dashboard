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
  useEffect(()=>{
    let data = symmetricalAsymmtricalData()
    setSymmetricalAsymmtrical(data)  
  },[resourceData.fn_get_list_of_filters])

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
  const symmetricalAsymmtricalData =()=>{
    const allData = resourceData.fn_get_list_of_filters
    let filtData = allData?.map((data) => {
      if (data!==null && JSON.parse(localStorage?.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`))?.state === "true" ) {
        return (JSON.parse(localStorage.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`)).btnName)
      }
    })
    return filtData;
  }
 const symmetricalAsymmtricalButton = (e,btnName) =>{
  let allSelectedParameter = []
  const identifyState = JSON.parse(localStorage.getItem(`${btnName}${workSpaceSliceInfo.workSpaceId}`))
  if(identifyState && identifyState.btnName === btnName && identifyState.state === "true"){
    localStorage.setItem(`${btnName}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({btnName,state:"false"}))
  }else localStorage.setItem(`${btnName}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({btnName,state:"true"}))
  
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
