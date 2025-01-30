import React, { useState } from "react";
import StudyHeader from "./components/StudyHeader";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import StudyNavigation from "./components/StudyNavigation";
import ROUTECONSTANT from "@core/routeConstants";
import TaskManagement from "./taskManagement/TaskManagement";
import { HvTypography, HvGrid } from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";

const styles = {
  flexContainer: css({
    display: "flex",
    height: "84vh"
  }),
  neutralPage: css({
    width: "440px",
    margin: "auto"
  }),
  centerAlign: css({
    textAlign: "center"
  }),
};

const StudyManagementMainPage = () => {
  
  const { t } = useTranslation();
  const Navigate = useNavigate();
  const [selectedMenuOption, setSelectedMenuOption] = useState(null);

  const renderContent = () => {
    if (!selectedMenuOption) { return null; }
    switch (selectedMenuOption.type) {
      case 'tasks':
        return <TaskManagement key={selectedMenuOption.studyId} study={{ id: selectedMenuOption.studyId, shortName: selectedMenuOption.shortName }} />
      case 'templates':
        return Navigate(`/${ROUTECONSTANT.TEMPLATEPAGE}`);
    }
  }

  return (
    <>
      <StudyHeader />
      <div className={styles.flexContainer}>
        <StudyNavigation onChangeMenuOption={setSelectedMenuOption} />
        {
          !selectedMenuOption && 
          <HvGrid container justifyContent={"center"} alignItems={"center"} direction={"column"} className={styles.neutralPage}>
            <HvTypography variant="display">
              {t("StudyManagement.NeutalPageHeader")}
            </HvTypography>
            <HvTypography className={styles.centerAlign}>
              {t("StudyManagement.NeutalPageContent")}
            </HvTypography>
            <br />
            <HvTypography className={styles.centerAlign}>
              {t("StudyManagement.NeutalPageFooter")}
            </HvTypography>
          </HvGrid>
        }
        {selectedMenuOption && renderContent()}
      </div>
    </>
  );
};

export default StudyManagementMainPage;
