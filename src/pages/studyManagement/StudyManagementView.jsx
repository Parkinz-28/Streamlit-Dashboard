import React from "react";
import { makeStyles } from "@mui/styles";
import {
  HvTypography,
  HvButton,
  HvLoading,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import useStudyManagement from "./useStudyManagement";
import { ICONS } from "../../assets/icons/icons";
import { CreateEditStudyView } from "./components";
import { Add } from "@hitachivantara/uikit-react-icons";
import StudiesView from "./components/studies/StudiesView";
import { defaultAppStyles } from "./../../core/themes/defaultAppStyles";
import { SnackBarView } from "../../components";
const useStyles = makeStyles((theme) => ({
  sampleComponentStyle: {
    fontWeight: "bold",
    width: 100,
    height: 20,
    textAlign: "center",
  },
  content: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    textAlign: "center",
    padding: "16% 0% ",
    height: "95vh",
    overflow: "hidden",
  },
  textPadding: {
    paddingBottom: "20px",
  },
}));

function StudyManagementView() {
  const classes = useStyles();
  const { t } = useTranslation();
  const appStyles = defaultAppStyles();
  const {
    loading,
    error,
    data,
    handleCreateStudyDialog,
    openDialog,
    openSnack,
    setOpenSnack,
    variant,
    setVariant,
    snackMessage,
    setSnackMessage,
    handleSnackClose,
    selectedStudyData,
    setSelectedStudyData,
    editStudy,
    setEditStudy,
    createStudyDialog,
    editStudyDialog,
  } = useStudyManagement();
  return (
    <>
      {!loading ? (
        data?.study?.length > 0 ? (
          <StudiesView
            setEditStudy={setEditStudy}
            study={data?.study}
            selectedStudyData={selectedStudyData}
            setSelectedStudy={setSelectedStudyData}
            createStudyDialog={createStudyDialog}
            editStudyDialog={editStudyDialog}
          />
        ) : (
          <div className={classes.content}>
            <img
              src={ICONS.NOSTUDIESIMAGE}
              alt={`${t("NoStudiesAvailable")}`}
            />
            <HvTypography
              variant="disabledText"
              className={classes.textPadding}
            >
              {t("NoStudy")}
            </HvTypography>
            <div className={appStyles.secondaryLayoutBtn}>
              <HvButton
                id="newStudy"
                startIcon={<Add />}
                category="secondary"
                onClick={() => {
                  handleCreateStudyDialog(true);
                }}
              >
                {" "}
                {t("NewItemLabel")}{" "}
              </HvButton>
            </div>
          </div>
        )
      ) : (
        <HvLoading className={classes.content} />
      )}

      {openDialog && (
        <CreateEditStudyView
          handleCreateStudyDialog={handleCreateStudyDialog}
          openDialog={openDialog}
          selectedStudyData={editStudy ? selectedStudyData : {}}
        />
      )}
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </>
  );
}
/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param
 **/

StudyManagementView.propTypes = {};
StudyManagementView.defaultProps = {};
export default StudyManagementView;
