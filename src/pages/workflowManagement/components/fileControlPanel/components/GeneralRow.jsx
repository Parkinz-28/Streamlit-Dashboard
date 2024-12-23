import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { HvAccordion, HvInput, HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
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
  const { t } = useTranslation();

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);
  const initInputValues = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.initInputValues);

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
              />
            </div>
          </HvListItem>
        </HvListContainer>
      </HvAccordion>
    ) : <></>;
};

export default GeneralRow;
