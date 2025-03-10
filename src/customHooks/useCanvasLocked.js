import { ARCHIVED } from "@core/constants";
import { useSelector } from "react-redux";

const useCanvasLocked = () => {
    const isTaskUpgradeInProgress = useSelector(store => store.workspaceStore.isTaskUpgradeInProgress);
    const workspaceOutdated = useSelector(store => store.workspaceStore.workspaceOutdated);
    const isContextOutdated = useSelector(store => store.workspaceStore.isContextOutdated);
    const projectStatus = useSelector(store => store.workspaceStore.selectedProject?.projectStatus);
    const isPublished = useSelector(store => store.workspaceStore.isPublished);
    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole)
    const isCanvasLocked = isTaskUpgradeInProgress || workspaceOutdated || isContextOutdated || projectStatus === ARCHIVED || isPublished || isViewerRole;
    const isViewerOrOutdated = workspaceOutdated || isContextOutdated || isViewerRole;
    const isCanvasLockedExceptPublish = isTaskUpgradeInProgress || workspaceOutdated || isContextOutdated || projectStatus === ARCHIVED || isViewerRole;

    return { isCanvasLocked, isViewerOrOutdated, isCanvasLockedExceptPublish};
}

export default useCanvasLocked;