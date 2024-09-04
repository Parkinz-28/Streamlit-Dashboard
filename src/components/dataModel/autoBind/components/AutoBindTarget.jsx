import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';
import { HvTypography, HvWarningText } from "@hitachivantara/uikit-react-core";
import useStyles from "./styles";
import { integratorStatus } from "@core/enums";
import { NO_TAG, AGGREGATOR } from "@core/constants";
import { updateTargetColumn } from '../store/autoBindSlice';
import { HvDropdownWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';

const AutoBindTarget = (props) => {
    const classes = useStyles();
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const getCanvasDetails = useSelector(
        (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
      );
    const targetNodeId = useSelector((store) => store?.workspaceStore?.canvas?.selectedNode?.nodeDetails?.data?.id)
    const  targetStation = getCanvasDetails?.reactFlowInstance?.getNode(targetNodeId)?.data?.station
    const targetNode = useSelector((state) => state.workspaceStore.canvas.selectedNode);
    const targetColumnSuggestions = useSelector((state) => state.autoBindStore.targetColumnSuggestions);
    const hasError = useSelector((state) => state.autoBindStore.hasError);
    const sourceSuggestions = useSelector((state) => state.autoBindStore.sourceSuggestions);
    const Status = targetNode?.nodeDetails?.execution_status;
    const nodeExcutionStyle = `${(Status === integratorStatus.Outdated ||
        Status === integratorStatus.Available)
        ? classes.outdatedStyle
        : Status === integratorStatus.Latest
            ? classes.latestStatus
            : Status === integratorStatus.NotAvailable
                ? classes.NotAvailableStyle
                : classes.notExecutedNode}`;

    const handleDropdownSelection = (selectedTargetColumn) => {
        dispatch(updateTargetColumn(selectedTargetColumn)); 
    }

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
                {targetNode?.nodeDetails?.type === AGGREGATOR[0] &&
                    <div className={classes.flexDisplay}>
                        <HvDropdownWrapper {...AccessData.autoBindAccess} accessType={AccessType.enablement}
                            andAccess={sourceSuggestions.length === 0}
                            singleSelectionToggle={false}
                            maxHeight={180}
                            placeholder={t("Select_Column")}
                            className={classes.dropdownColumn}
                            id={"target-column"}
                            values={targetColumnSuggestions}
                            onChange={(selection) => handleDropdownSelection(selection)}
                        />
                    </div>
                }
            </div>
        }
        {
            sourceSuggestions?.length > 0 && hasError?.targetError &&
            <div><HvWarningText className={classes.warningAlert} isVisible={true}>{t('SelectBindingColumn')}</HvWarningText></div>
        }
        {
            sourceSuggestions?.length === 0 && hasError?.targetError &&
            <div><HvWarningText className={classes.warningAlert} isVisible={true}>{t('NoTargetColumnAvailable')}</HvWarningText></div>
        }

    </>)
};

export default React.memo(AutoBindTarget);