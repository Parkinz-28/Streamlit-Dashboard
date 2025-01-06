import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { HvAccordion, HvInput, HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import { ID } from "@core/constants";
import { taskExecutionStatus } from "@core/enums";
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
  const { t } = useTranslation();

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const initInputValues = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues);

  const taskInstanceId = searchParams?.get(ID);
  const nodeStatus = useSelector((state) => state.workspaceStore.nodeStatusObject?.[taskInstanceId]);

  let fileName = inDataModel?.General?.default;

  return inDataModel.hasOwnProperty("General") ?
    (
      <HvAccordion className={classes.accordionStyle} label={t("General")} classes={{ label: classes.inputRowLabel }}>
        <HvListContainer>
          <HvListItem className={classes.listItemGeneral}>
            <div className={classes.itemGeneralRow}>
              <HvTypography>{inDataModel?.General?.displayName}</HvTypography>
              <HvInput
                className={classes.generalFileSection}
                onChange={(e) =>  fileName = e.target.value}
                onBlur={() => dispatch(setInJsonBValues({...initInputValues, fileName: fileName}))}
                defaultValue={fileName}
                disableClear
                disabled={nodeStatus === taskExecutionStatus.Success || nodeStatus === taskExecutionStatus.Failed}
              />
            </div>
          </HvListItem>
        </HvListContainer>
      </HvAccordion>
    ) : <></>;
};

export default GeneralRow;
