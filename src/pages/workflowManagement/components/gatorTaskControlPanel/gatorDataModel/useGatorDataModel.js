import { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setAutoScrollBar } from "../store/gatorSlice";
import { useTranslation } from "react-i18next";


const useGatorDataModel = (props) => {
    const dispatch = useDispatch();
    const rowColAutoScroll = useRef(null);
    const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
    const [saveGatorTableData, setSaveGatorTableData] = useState({});
    const { t } = useTranslation();
    const autoScrollBar = useSelector((state)=>state.gatorStore.autoScrollBar);

    const handleAutoBindResponse = props.handleAutoBindResponse;


    useEffect(()=>{
        if(rowColAutoScroll.current && autoScrollBar === t("horizontal")){
            rowColAutoScroll.current.scrollLeft += rowColAutoScroll.current.scrollWidth;
            dispatch(setAutoScrollBar(""));
        }
        if(rowColAutoScroll.current && autoScrollBar === t("vertical")){
            rowColAutoScroll.current.scrollTop += rowColAutoScroll.current.scrollHeight;
            dispatch(setAutoScrollBar(""));
        }
    },[autoScrollBar])


    return {
        gatorData,
        saveGatorTableData,
        setSaveGatorTableData,
        rowColAutoScroll,
        handleAutoBindResponse
    };
};

export default useGatorDataModel;
