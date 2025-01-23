import { useMutation } from "@apollo/client";
import { SAVE_DROPPED_NODE, RENAME_TASK_NODE, REPOSITION_NODE, AUTO_SAVE_TEXT_NODE_TO_CANVAS, AUTO_SAVE_STATION_TAGGING, COPY_SINGLE_MULTIPLE_NODES } from "@core/services/dataService/workSpace/mutations";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import useSnackBarService from "@core/utilities/useSnackBarService";

const useAutoSave = () => {
    const [saveDroppedNode] = useMutation(SAVE_DROPPED_NODE, { fetchPolicy: 'no-cache'});
    const [renameTaskNode] = useMutation(RENAME_TASK_NODE, { fetchPolicy: 'no-cache'});
    const [repositionNodeRequest]= useMutation(REPOSITION_NODE, { fetchPolicy: 'no-cache'});
    const [autoSaveTextNodeData] = useMutation(AUTO_SAVE_TEXT_NODE_TO_CANVAS, { fetchPolicy: 'no-cache'});
    const [autoSaveStationTagging] = useMutation(AUTO_SAVE_STATION_TAGGING, { fetchPolicy: 'no-cache'});
    const [copyMultiNodes] = useMutation(COPY_SINGLE_MULTIPLE_NODES, { fetchPolicy: 'no-cache'});
    const { displayErrorSnackBar } = useSnackBarService();
    const currentWorkspaceId = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.workSpaceId);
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
            displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
            reloadOnApiFail();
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
            displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
            reloadOnApiFail();
        });
    }

    const autoSaveRepositionNode = (payload) => {
        repositionNodeRequest({
            variables: {
                "p_workspace_id": currentWorkspaceId,
                "p_node": payload,
            }
        })
        .catch(() => {
            displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
            reloadOnApiFail();
        });
    }

    const autoSaveCanvasTextNode = (nodeId, xPos, yPos, text= "", fontSize= "", width = 300 , height = 28)=>{
        autoSaveTextNodeData({
            variables:{
                workspaceid: currentWorkspaceId,
                node_id: nodeId,
                height: height,
                node_text: text,
                position_x: xPos?.toString(),
                position_y: yPos?.toString(),
                width: width,
                fontsize: fontSize,
            }
        }).catch(() => {
            displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
            reloadOnApiFail();
        });
    }

    const autoSaveCanvasStationTagging = (newstation, taskinstanceids)=>{
        autoSaveStationTagging({
            variables:{
                newstation: newstation,
                taskinstanceids: taskinstanceids,
                workspaceid: currentWorkspaceId
            }
        }).catch(() => {
            displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
            reloadOnApiFail();
        });
    }

    const autoSaveCopiedNodes = (node) => {

        let newCopiedNodesArray = []

        node?.forEach((nodeData)=>{
            newCopiedNodesArray?.push({
                src_node_id: parseInt(nodeData?.data?.copiedFrom),
                    new_node_id: parseInt(nodeData?.id),
                    new_node_name: nodeData?.data?.label,
                    x_pos: nodeData?.position?.x,
                    y_pos: nodeData?.position?.y
            })
        })

        const payload = {
            copiednodes: newCopiedNodesArray
        }
        copyMultiNodes({
            variables: {
                copied_nodes: payload,
                workspaceid: currentWorkspaceId
            }
        }).catch(() => {
            displayErrorSnackBar(t("SnackBar.WorkspaceFailedMsg"));
            reloadOnApiFail();
        })
    }

    const reloadOnApiFail = () => {
        window.location.reload();
    }

  return {
    autoSaveDroppedNodeDetails,
    autoSaveRenameTaskNode,
    autoSaveRepositionNode,
    autoSaveCanvasTextNode,
    autoSaveCanvasStationTagging,
    autoSaveCopiedNodes,
    reloadOnApiFail
  }  
};

export default useAutoSave;
