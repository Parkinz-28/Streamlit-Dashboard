import React, { useState } from "react";
import StudyHeader from "./components/StudyHeader";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import StudyNavigation from "./components/StudyNavigation";
import ROUTECONSTANT from "@core/routeConstants";
import { ICONS } from "@assets/icons/icons";
import TaskManagement from "./taskManagement/TaskManagement";
import { HvTypography, HvGrid, HvContainer } from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";

const styles = {
  flexContainer: css({
    display: "flex",
    height: "calc(100vh - 114px)",
  }),
  neutralPage: css({
    width: "400px",
    margin: "auto"
  }),
  pageContant: css({
    paddingTop: "60px",
  }),
  pageFooter: css({
    width: "400px",
    paddingTop: "20px", 
  })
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
      <HvContainer className={styles.flexContainer} disableGutters>
        <StudyNavigation onChangeMenuOption={setSelectedMenuOption} />
        {
          !selectedMenuOption && 
          <HvGrid container justifyContent={"center"} alignItems={"center"} direction={"column"} className={styles.neutralPage}>
            <HvTypography>
              <img alt="study-icon" src={ICONS.STUDYMANAGEMENT_FRONTPAGEICON} />
            </HvTypography>
            <HvTypography variant="display">
              {t("StudyManagement.NeutalPageHeader")}
            </HvTypography>
            <HvTypography variant="placeholderText" className={styles.pageContant}>
              {t("StudyManagement.NeutalPageContent")}
            </HvTypography>
            <HvTypography variant="placeholderText" className={styles.pageFooter}>
              {t("StudyManagement.NeutalPageFooter")}
            </HvTypography>
          </HvGrid>
        }
        {selectedMenuOption && renderContent()}
      </HvContainer>
    </>
  );
};

export default StudyManagementMainPage;
