import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { HvAccordion, HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import useCanvasLocked from "@customHooks/useCanvasLocked";
import { ID, GENERAL } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
import HvInputWrapper from "@core/controls/HvInputWrapper";
import { AccessData, AccessType } from "@core/controlAccessIds";
import { setInJsonBValues } from "@pages/workflowManagement/components/store/workspaceSlice";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

/**
 * Layout to render row for general of input section
 * @returns 
 */
const GeneralRow = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { isCanvasLocked }= useCanvasLocked();
  const { t } = useTranslation();

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const initInputValues = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues);

  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);

  const isexcutionSuccessorFailed = nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed;
  const currentExecutingStatus = nodeStatus === taskExecutionStatus.Initiated || nodeStatus === taskExecutionStatus.Queued || nodeStatus === taskExecutionStatus.Calculating;
  const isInputDisabled = currentExecutingStatus || isCanvasLocked || isexcutionSuccessorFailed;

  let fileName = initInputValues?.fileName;

  return inDataModel.hasOwnProperty(GENERAL) ?
    (
      <HvAccordion className={classes.accordionStyle} label={t("General")} classes={{ label: classes.inputRowLabel }}>
        <HvListContainer>
          <HvListItem className={classes.listItemGeneral}>
            <div className={classes.itemGeneralRow}>
              <HvTypography>{inDataModel?.General?.displayName}</HvTypography>
              <HvInputWrapper
                accessId ={AccessData.taskParameter.accessId}
                accessType={AccessType.enablement}
                andAccess={isInputDisabled && inDataModel?.General?.value?.isEnabled}
                className={classes.generalFileSection}
                onChange={(e) =>  fileName = e.target.value}
                onBlur={() => dispatch(setInJsonBValues({...initInputValues, fileName: fileName}))}
                defaultValue={fileName}
                disableClear={true}
              />
            </div>
          </HvListItem>
        </HvListContainer>
      </HvAccordion>
    ) : <></>;
};

export default GeneralRow;
