import { useState } from "react";
import { useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { getTimeandDate } from "@core/utilities/dateFormatUtilities";
import { getExportGatorTableToExcel } from "@core/services/executionService/exportToCsvRequest";
import { CONTENT_TYPE, HIDDEN_TEXT, DOWNLOAD_TEXT } from "@core/constants";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";

const useExportGatorTableToExcel = (props) => {

    const [isCheckAll, setIsCheckAll] = useState(false);
    const [isTransposeChecked, setIsTransposeChecked] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showAlertMsg, setShowAlertMsg] = useState(false);
    const [isIndeterminate, setIsIndeterminate] = useState(false);
    const { instance } = useMsal();
    const {gatorType, aggregatorTaskInstanceName} = useSelector((state)=>{
      const store = state.workspaceStore.canvas.selectedNode?.nodeDetails;
      return {
        gatorType: store.type,
        aggregatorTaskInstanceName: store.data?.aggregator_instance_id
      }
    })

    const workSpaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo?.workSpaceId);

    const { gatorRenderData } = useSelector(
      (state) => {
        const store = state.gatorStore;
        return {
          gatorRenderData: store.gatorRenderData,
        }
      }
    );
    const [selectedItems, setSelectedItems] = useState(gatorRenderData.columns)
    const closeExportPopup = () => {
        props.closeExportDialog();
    }

    const handleSelectAll = (val) => {
        if(!isCheckAll){
          const selectBoxAll = selectedItems.map(item => {if(item?.key !== null){
            return {...item,selectedItem: true}}})
            setSelectedItems(selectBoxAll)
        } else {
          const diSelectAll = selectedItems.map(item => {if(item?.key !== null){
            return {...item,selectedItem: false}}})
            setSelectedItems(diSelectAll);
        }
        setIsCheckAll(!isCheckAll);
        setShowAlertMsg(false);
        setIsIndeterminate(false);
    }
    const onExportClick = () => {
      const selectedTrueItem = selectedItems?.filter(item => item?.selectedItem).map((item) =>({
        columnId: item.key,
        sourceDisplayName: item.sourceDisplayName,
      }))
      if(selectedTrueItem.length === 0) {
        setIsLoading(false);
        setShowAlertMsg(true);
    } else {
        let payload = {
          workspaceId: workSpaceId,
          aggregatorTaskInstanceId: props.aggregatorTaskInstanceId,
          aggregatorTableId: props.aggregatorTableId,
          aggregatorTaskInstanceName: aggregatorTaskInstanceName,
          isTransposeChecked: isTransposeChecked,
          columns:selectedTrueItem,
          gatorType : gatorType
        };
        setIsLoading(true);
        getToken(instance, utilityServiceApiRequest).then((data) => {
            let token = data?.accessToken;
            getExportGatorTableToExcel(token, payload)
            .then((response) => {
                if(response?.data){
                    const blob = new Blob([response.data], { type: CONTENT_TYPE });
                    const link = document.createElement("a");
                    const url = URL.createObjectURL(blob);
                    link.setAttribute("href", url);
                    link.setAttribute(DOWNLOAD_TEXT, `${aggregatorTaskInstanceName}_${getTimeandDate()}.xlsx`);
                    link.style.visibility = HIDDEN_TEXT;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setIsLoading(false);
                }
            }).catch((error) => {
                setIsLoading(false);
            });

        })
    }
  }

    const handleTransposeClick = () => {
        setIsTransposeChecked(!isTransposeChecked);
    }

    const handleCheckboxClick = (e, val) => {
      const getChecked =selectedItems?.map(item => {
       if(item?.key === val.key){
       return {...item, selectedItem: !item.selectedItem}}
      else {
        return item
      }})
    
      const updatedSelectedItems = getChecked?.filter(item=> item.selectedItem).length;
      setIsCheckAll(getChecked.length === updatedSelectedItems);
      setSelectedItems(getChecked);
      setShowAlertMsg(false);
      setIsIndeterminate(updatedSelectedItems === 0 ? false : getChecked.length !== updatedSelectedItems);
  }

    return {
        closeExportPopup,
        isCheckAll,
        setIsCheckAll,
        isTransposeChecked,
        handleSelectAll,
        isLoading,
        onExportClick,
        handleTransposeClick,
        selectedItems,
        handleCheckboxClick,
        showAlertMsg,
        isIndeterminate
    }
}

export default useExportGatorTableToExcel;