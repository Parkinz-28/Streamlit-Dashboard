import React from 'react'
import {
    HvButton,
    HvGrid,
    HvInput,
    HvTypography,
  } from "@hitachivantara/uikit-react-core";
  import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
  import { makeStyles } from '@material-ui/styles';
  import { useTranslation } from 'react-i18next';

  const useStyles = makeStyles((theme) => ({
	rightBase:{display:'flex'},
    topPadding:{padding:"1% 1%"}
  }));

function BasePage() {

const styling = useStyles();
const { t } = useTranslation();
const project = [];

  return (
    <HvGrid container className={styling.topPadding}>
      <HvGrid item lg={8}>
        <HvTypography variant="sTitle">
          Projects {project.length === 0 ? "" : `( ${project.length} )`}
        </HvTypography>
      </HvGrid>
      <HvGrid item lg={4} className={styling.rightBase}>
        <HvButton startIcon={<Add />}> {t('NewProject')}</HvButton>
        <HvInput type="search" placeholder="Search" />
        <Filters />
        <Cards />
        <List />
      </HvGrid>
    </HvGrid>
  )
}

export default BasePage