import { useSelector, useDispatch } from "react-redux";
import { useMemo } from "react";
import { useSearchParams } from 'react-router-dom';
import { closeProjectHistoryDialog, setOpenTaskHistoryView, setOpenProjectHistory, setOpenCanvasHistoryView } from "@components/HistoryDialog/store/projectHistorySlice";
import { ID, EXPAND } from "@core/constants";

const useHistoryDialog = () => {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const taskInstanceId = searchParams?.get(ID);
    const expandParamLabel = searchParams?.get(EXPAND);

    const getHistoryData = useSelector((state) => state.projectHistoryStore);

    const {
        isOpenProjectHistoryDialog,
        openProjectHistory,
        auditResponse,
        auditData,
        auditInitialData,
        auditLastSeen,
        openTaskHistoryView,
        taskData,
        taskResponse,
        taskInitialData,
        taskLastSeen,
        taskComponentName,
        openCanvasHistoryView,
        canvasData,
        canvasResponse,
        canvasInitialData,
        canvasLastSeen,
        historyTitle
    } = useMemo(() => {
        return {
            isOpenProjectHistoryDialog: getHistoryData.isOpenProjectHistoryDialog,
            openProjectHistory: getHistoryData.openProjectHistory,
            auditResponse: getHistoryData.auditResponse,
            auditData: getHistoryData.auditData,
            auditInitialData: getHistoryData.auditInitialData,
            auditLastSeen: getHistoryData.auditLastSeen,
            openTaskHistoryView: getHistoryData.openTaskHistoryView,
            taskData: getHistoryData.taskData,
            taskResponse: getHistoryData.taskResponse,
            taskInitialData: getHistoryData.taskInitialData,
            taskLastSeen: getHistoryData.taskLastSeen,
            taskComponentName: getHistoryData.taskComponentName,
            openCanvasHistoryView: getHistoryData.openCanvasHistoryView,
            canvasData: getHistoryData.canvasData,
            canvasResponse: getHistoryData.canvasResponse,
            canvasInitialData: getHistoryData.canvasInitialData,
            canvasLastSeen: getHistoryData.canvasLastSeen,
            historyTitle: getHistoryData.historyTitle
        }
    }, [getHistoryData])

    const nullUndefinedCheck = (firstParam, secondParam, thirdParam) => {
        return !firstParam && secondParam  !== undefined && thirdParam !== null
    }

    const closeHistoryViewDialog = () => {
        if (openTaskHistoryView) {
            dispatch(setOpenTaskHistoryView(false));
            setSearchParams({ expand: expandParamLabel, id: taskInstanceId });
        }
        else {
            dispatch(setOpenProjectHistory(false));
            dispatch(setOpenCanvasHistoryView(false));
            setSearchParams({});
        }
        dispatch(closeProjectHistoryDialog(false));
    }

    return {
        isOpenProjectHistoryDialog,
        openProjectHistory,
        auditResponse,
        auditData,
        auditInitialData,
        auditLastSeen,
        openTaskHistoryView,
        taskData,
        taskResponse,
        taskInitialData,
        taskLastSeen,
        taskComponentName,
        openCanvasHistoryView,
        canvasData,
        canvasResponse,
        canvasInitialData,
        canvasLastSeen,
        historyTitle,
        closeHistoryViewDialog,
        nullUndefinedCheck,
    };
}

export default useHistoryDialog;