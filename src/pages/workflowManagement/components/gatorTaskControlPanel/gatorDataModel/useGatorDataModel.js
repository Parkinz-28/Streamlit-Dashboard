import { useEffect, useRef,useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setAutoScrollBar } from "../store/gatorSlice";
import { useTranslation } from "react-i18next";
import { applySearchOnParametersList } from '@core/utilities/searchDataModelUtilities';
import { Horizontal, Vertical } from "@core/constants";



const useGatorDataModel = (props) => {
    const dispatch = useDispatch();
    const rowColAutoScroll = useRef(null);
    const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
    const { t } = useTranslation();
    const autoScrollBar = useSelector((state)=>state.gatorStore.autoScrollBar);

    const handleAutoBindResponse = props.handleAutoBindResponse;


    useEffect(()=>{
        if(rowColAutoScroll.current && autoScrollBar === Horizontal){
            rowColAutoScroll.current.scrollLeft += rowColAutoScroll.current.scrollWidth;
            dispatch(setAutoScrollBar(""));
        }
        if(rowColAutoScroll.current && autoScrollBar === Vertical){
            rowColAutoScroll.current.scrollTop += rowColAutoScroll.current.scrollHeight;
            dispatch(setAutoScrollBar(""));
        }
    },[autoScrollBar])

    const parameters = gatorData.parameters;
    const filteredParams = useMemo(() => {
        return applySearchOnParametersList(parameters, props.searchTerm, props.nodeType)
      }, [parameters, props.searchTerm]);

    return {
        gatorData,
        rowColAutoScroll,
        handleAutoBindResponse,
        filteredParams
    };
};

export default useGatorDataModel;
