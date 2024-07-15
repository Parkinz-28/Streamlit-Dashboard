import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { useSelector } from 'react-redux';
import { HvTypography } from "@hitachivantara/uikit-react-core";
import useStyles from "./styles";
import { integratorStatus } from "@core/enums";
import { NO_TAG  } from "@core/constants";

const AutoBindTarget = () => {
    const classes = useStyles();
    const { t } = useTranslation();
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
      );
    const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
    const  targetStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station
    const targetNode = useSelector((state) => state.workspaceStore.canvas.selectedNode);
    const Status = targetNode?.nodeDetails?.execution_status;
    const nodeExcutionStyle = `${(Status === integratorStatus.Outdated ||
        Status === integratorStatus.Available)
        ? classes.outdatedStyle
        : Status === integratorStatus.Latest
            ? classes.latestStatus
            : Status === integratorStatus.NotAvailable
                ? classes.NotAvailableStyle
                : classes.notExecutedNode}`;

    return (<>
        <div className={classes.labelText}>
            <HvTypography  className={classes.textItem} variant="highlight" id='source-label'>
                {t("Target")}
            </HvTypography>
        </div>
        {
            <div className={classes.targetPlaceholder}>
                <div className={`${Status === t("Success")
                       ? classes.excutedNode
                       : nodeExcutionStyle
                  }`}>
                <div className={classes.lshapeContainer}></div>
                <img  className={classes.paraInputIcon} src={ICONS.COMPUTINGTASK} />
                <span>{targetStation !== NO_TAG && targetStation !== undefined && <HvTypography className={classes.bindedStationDispaly}>{targetStation}</HvTypography>}</span>
                <span className={classes.paramName}>{targetNode?.nodeDetails?.data?.label}</span>
                </div>
            </div>
        }

    </>)
};

export default React.memo(AutoBindTarget);