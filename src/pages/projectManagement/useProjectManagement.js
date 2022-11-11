import { useState } from "react";
import { useTranslation } from "react-i18next";
import { projectListDisplayType } from "../../core/enums";
import { SUCCESS, CLICK_AWAY } from "../../core/constants";
import { GET_ALL_PROJECTS } from "../../core/services/dataService/projects/queries";
import { useQuery } from "@apollo/client";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectManagement = (props) => {
  const [projectDisplayType, setProjectDisplayType] = useState(
    projectListDisplayType.Grid
  );
  const [listOfProjects, setListOfProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [display, setDisplay] = useState(false)
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState("default");
  const [snackMessage, setSnackMessage] = useState("");
  const { t } = useTranslation();

  const onProjectDisplayTypeChange = (displayType) => {
    setProjectDisplayType(displayType);
  };

  const {
    data: allProjectsData,
    loading: allProjectsLoading,
    error: allProjectsError,
  } = useQuery(GET_ALL_PROJECTS, {
    variables: {
      objects: {
        filter_status: null,
        filter_fromdate: null,
        filter_todate: null,
        filter_tags: null,
        filter_user_ids: null,
      },
      filter_limit: null,
      filter_offset: 0,
    },
  });

  /**
   * show study dialog and set snackbar
   */
  const handleCreateProjectDialog = (open, successEditProject = false) => {
    setOpen(open);
    if (successEditProject) {
      setVariant(SUCCESS);
      setSnackMessage(t("CreateProjectSuccesMessage"));
      setOpenSnack(true);
    }
  };

  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
    handleCreateProjectDialog(false);
  };

  const openFilterComponent = () =>{
    setDisplay(!display)
  }
  return {
    projectDisplayType,
    listOfProjects,
    setListOfProjects,
    open,
    setOpen,
    onProjectDisplayTypeChange,
    handleCreateProjectDialog,
    setVariant,
    setSnackMessage,
    setOpenSnack,
    openSnack,
    variant,
    snackMessage,
    handleSnackClose,
    openFilterComponent,
    display,
    allProjectsData
  };
};

export default useProjectManagement;
