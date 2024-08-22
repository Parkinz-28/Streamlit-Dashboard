import { useMutation } from "@apollo/client";
import { SAVE_DROPPED_NODE, RENAME_TASK_NODE, REPOSITION_NODE } from "@core/services/dataService/workSpace/mutations";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useAutoSave = () => {
    const [saveDroppedNode] = useMutation(SAVE_DROPPED_NODE, { fetchPolicy: 'no-cache'});
    const [renameTaskNode] = useMutation(RENAME_TASK_NODE, { fetchPolicy: 'no-cache'});
    const [repositionNodeRequest]= useMutation(REPOSITION_NODE, { fetchPolicy: 'no-cache'});
    const { displayErrorSnackBar } = useSnackBarService();
    const currentWorkspaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
    const dispatch = useDispatch();
    const { t } = useTranslation();

    const autoSaveDroppedNodeDetails = (nodeId, newNode) => {
        saveDroppedNode({
            variables: {
                "workspaceid": currentWorkspaceId,
                "taskinstanceid": nodeId,
                "nodejsonb": newNode
            },
        })
        .catch(() => {
            displayErrorSnackBar(t("WorkspaceFailedMsg"));
        });
    }

    const autoSaveRenameTaskNode = (nodeId, text) => {
        renameTaskNode({
            variables: {
                "workspaceid": currentWorkspaceId,
                "node_id": nodeId,
                "new_label": text
            },
        })
        .catch(() => {
            displayErrorSnackBar(t("WorkspaceFailedMsg"));
        });
    }

    const autoSaveRepositionNode = (nodeId, x, y) => {
        repositionNodeRequest({
            variables: {
                "p_workspace_id": currentWorkspaceId,
                "p_node_id": nodeId,
                "position_x": x,
                "position_y": y
            }
        })
        .catch(() => {
            displayErrorSnackBar(t("WorkspaceFailedMsg"));
        });
    }

  return {
    autoSaveDroppedNodeDetails,
    autoSaveRenameTaskNode,
    autoSaveRepositionNode
  }  
};

export default useAutoSave;
