import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { HvAccordion, HvInput, HvListContainer, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";

/**
 * Layout to render row for general of input section
 * @returns 
 */
const GeneralRow = () => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const { t } = useTranslation();

  const [fileName, setFileName] = useState("");

  //declared all selector here
  const inDataModel = useSelector((store) => store.workspaceStore.canvas.selectedNode?.Input?.Input_jsonb);

  return inDataModel.hasOwnProperty("General") ?
    (
      <HvAccordion className={classes.accordionStyle} label={t("General")} classes={{ label: classes.inputRowLabel }}>
        <HvListContainer>
          <HvListItem className={classes.listItemGeneral}>
            <div className={classes.itemGeneralRow}>
              <HvTypography>{inDataModel?.General?.displayName}</HvTypography>
              <HvInput className={classes.generalFileSection} onChange={(e) => setFileName(e.target.value)} defaultValue={inDataModel?.General?.default} disableClear />
            </div>
          </HvListItem>
        </HvListContainer>
      </HvAccordion>
    ) : <></>;
};

export default GeneralRow;
