import { useState,useEffect } from "react";
import { useSelector } from 'react-redux';
import { useQuery } from "@apollo/client";
import { ISEXPAND } from "@core/constants";
import { GET_RESOURCE_BY_STUDYID } from "@core/services/dataService/workSpace/queries";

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
    const dataExpand = JSON.parse(localStorage.getItem(`${ISEXPAND}${workSpaceSliceInfo.workSpaceId}`));
    let data = symmetricalAsymmtricalData()
    setSymmetricalAsymmtrical(data) 
    if(dataExpand){
      setIsExpand(dataExpand);
    }else setIsExpand({})
  },[resourceData.fn_get_list_of_filters])

  useEffect(()=>{
    localStorage.setItem(`${ISEXPAND}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify(isExpand)); 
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

  //Getting all data of filter type 
  // Example we are getting symmetrical and Asymmetrical filter type from the API
  // form the data of this API shown differen kind of filters button
  const symmetricalAsymmtricalData =()=>{
    const allData = resourceData.fn_get_list_of_filters;
    let filterData = allData?.map((data) => {
      if (data!==null && JSON.parse(localStorage?.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`))?.state === true ) {
        return (JSON.parse(localStorage.getItem(`${data.filter_type}${workSpaceSliceInfo.workSpaceId}`)).name)
      }
    })
    return filterData;
  }

//set and get data from localStorage for filter
//onClicking symmetrical and Asymmetrical button state will be store in localStorage as same as Button Name 
 const symmetricalAsymmtricalButton = (e,name) =>{
  let allSelectedParameter = []
  const identifyState = JSON.parse(localStorage.getItem(`${name}${workSpaceSliceInfo.workSpaceId}`))
  //if user cliks on any filter button and it is not set in local storage this will set in the state in local storage
  if(identifyState && identifyState.name === name && identifyState.state === true){
    localStorage.setItem(`${name}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({name,state:false}))
  }
  // if state is already present then change the value of the state true
  else localStorage.setItem(`${name}${workSpaceSliceInfo.workSpaceId}`,JSON.stringify({name,state:true}))
  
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
