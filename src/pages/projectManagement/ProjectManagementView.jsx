import React, { Fragment, useState } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import useProjectManagement from "./useProjectManagement";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvMultiButton,
  HvTypography,
  HvDialog,
  HvDialogActions,
  HvDialogTitle,
  HvDialogContent,
  HvLabel,
  HvDropdown,
} from "@hitachivantara/uikit-react-core";
import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
import { projectListDisplayType } from "../../core/enums";
import TagsView from "../../components/tags/TagsView";
import ShortNameIconView from "../../components/shortNameIcon/ShortNameIconView";

const useStyles = makeStyles((theme) => ({
  rightBase: { display: 'flex', justifyContent:'flex-end' },
  topPadding: { padding: "1% 1%" },
  buttonMargin: { marginRight: '2.5%' },
  inputField: {
    "& .HvBaseInput-inputRoot" : {
      border: `2px solid ${theme.hv.palette.atmosphere.atmo7}`
    }
  },
  dialogPopUp: {
    "& .HvDialog-paper" : {
      width:'100%',
      maxHeight: '100%'
    }
  },
  nameInputs: {
    margin: '0 15px 15px 15px'
  },
  stationSettings: {
    margin: '0 15px'
  },
  tagText: {
    margin: '0 0 0 15px'
  },
  projectLabel: {
    display: 'flex'
  }
}));


function ProjectManagementView({ projectName, projectType }) {
  const {
    projectDisplayType,
    listOfProjects,
    setListOfProjects,
    onProjectDisplayTypeChange,
    open,
    setOpen,
    name,
    setName,
    shortName,
    setShortName,
    stationName,
    setStationName
  } = useProjectManagement();
  const { t } = useTranslation();
  const styling = useStyles();
  const [listOfTags, setListOfTags] = useState([]);
  const [show, setShow] = useState(false)

	const onAddTag = (tag) =>{
		listOfTags.push(tag);
	}

	const onDeleteTag = (tagName) =>{
		setListOfTags(listOfTags.filter((item)=>{
				return item.tagName !== tagName;
		}));
	}

  const displayStation = () => {
    return (
      <HvGrid container>
        <HvGrid item md={6}>
          <HvInput
            label={t("StationName")}
            inputProps={{ maxLength: 30 }}
            disableClear
            value={stationName}
            onChange={(e) => {
              setStationName(e.target.value);
            }}
            className={styling.inputField}
          />
        </HvGrid>

        <HvGrid item md={6}>
          <HvDropdown
            label={t("StationCountry")}
            id="dropdown"
            onChange={(item) => console.log("country", item)}
            values={[
              { id: "id-1", label: "Sweden", selected: true },
              { id: "id-2", label: "USA" },
              { id: "id-3", label: "India" },
              { id: "id-4", label: "Germany" },
            ]}
          />
        </HvGrid>
      </HvGrid>
    );
  };

  const setShowStations = () => {
    setShow(true)
  }

  const createProject = () => {
    setOpen(false)
  }

  return (
    <HvContainer>
      <HvGrid container className={styling.topPadding}>
        <HvGrid item lg={6}>
          <HvTypography variant="sTitle">
            {t("Project")}{" "}
            {listOfProjects.length === 0 ? "" : `( ${listOfProjects.length} )`}
          </HvTypography>
        </HvGrid>
        <HvGrid item lg={6} className={styling.rightBase}>
          <HvButton
            startIcon={<Add color="white" />}
            category="primary"
            className={styling.buttonMargin}
            onClick={() => setOpen(true)}
          >
            {" "}
            {t("NewProject")}
          </HvButton>

          <HvDialog
            disableBackdropClick
            id="test"
            open={open}
            onClose={() => setOpen(false)}
            firstFocusable="test-close"
            className={styling.dialogPopUp}
          >
            <div className={styling.projectLabel}>
            <ShortNameIconView />
            <HvDialogTitle>{t("projectLabel")}</HvDialogTitle>
            </div>
            <HvDialogContent>
              {t("ProjectDisclaimer")}
            </HvDialogContent>

            <div className={styling.nameInputs}>
            <HvGrid container spacing={6}>
              <HvGrid item md={9}>
                <HvInput
                  label={t("Name")}
                  inputProps={{ maxLength: 50 }}
                  disableClear
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                  }}
                  className={styling.inputField}
                />
              </HvGrid>

              <HvGrid item md={3}>
                <HvInput
                  label={t("ShortName")}
                  inputProps={{ maxLength: 4 }}
                  disableClear
                  value={shortName}
                  onChange={(e) => {
                    setShortName(e.target.value);
                  }}
                  className={styling.inputField}
                />
              </HvGrid>
            </HvGrid>
            </div>

            <HvLabel className={styling.tagText} id="base" label={t("Tags")} />
            <div className={styling.tagPosition} >
              <TagsView listOfTags={listOfTags}  onAddTagCallback={onAddTag} onDeleteTagCallback={onDeleteTag}/>
            </div>

            <HvDialogTitle>{t("StationSettings")}</HvDialogTitle>
            <div className={styling.stationSettings}>
            {displayStation()}
            <HvButton
            // className={classes.mouseHover}
            onClick={setShowStations}
            category="ghost"
            startIcon={<Add />}
          >
            {t("AddStation")}
          </HvButton>
          {/* {show && displayStation} */}

            </div>
            <HvDialogActions>
              <HvButton
                id="cancel"
                category="ghost"
                onClick={() => setOpen(false)}
              >
                {t("Cancel")}
              </HvButton>
              <HvButton id="apply" category="primary" onClick={createProject}>
                {t("CreateProject")}
              </HvButton>
            </HvDialogActions>
          </HvDialog>

          <HvInput type="search" placeholder="Search" />
          <HvButton icon>
            <Filters />
          </HvButton>
          <HvMultiButton>
            <HvButton
              key="1"
              selected={projectDisplayType === projectListDisplayType.Grid}
              onClick={() => {
                onProjectDisplayTypeChange(projectListDisplayType.Grid);
              }}
              icon
            >
              <Cards />
            </HvButton>
            <HvButton
              key="2"
              selected={projectDisplayType === projectListDisplayType.List}
              onClick={() => {
                onProjectDisplayTypeChange(projectListDisplayType.List);
              }}
              icon
            >
              <List />
            </HvButton>
          </HvMultiButton>
        </HvGrid>
      </HvGrid>
      <HvGrid item lg={12}>
        Project Component
      </HvGrid>
    </HvContainer>
  );
};


ProjectManagementView.propTypes = {

}

ProjectManagementView.defaultProps = {

}


export default ProjectManagementView;