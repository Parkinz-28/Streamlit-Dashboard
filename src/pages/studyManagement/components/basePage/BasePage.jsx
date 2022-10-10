import React, { useState } from 'react'
import {
    HvButton,
    HvGrid,
    HvInput,
    HvMultiButton,
    HvTypography,
  } from "@hitachivantara/uikit-react-core";
  import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
  import { makeStyles } from '@material-ui/styles';
  import { useTranslation } from 'react-i18next';

  const useStyles = makeStyles((theme) => ({
	rightBase:{display:'flex'},
  topPadding:{padding:"1% 1%"},
  buttonMargin:{marginRight:'2.5%'},
  searchMargin:{border:"1px solid #E8E8E8"}
  }));

function BasePage() {

const styling = useStyles();
const { t } = useTranslation();
const project = [];
const [val,setVal] = useState("grid")

  return (
    <HvGrid container className={styling.topPadding}>
      <HvGrid item lg={8}>
        <HvTypography variant="sTitle">
          Projects {project.length === 0 ? "" : `( ${project.length} )`}
        </HvTypography>
      </HvGrid>
      <HvGrid item lg={4} className={styling.rightBase}>
        <HvButton startIcon={<Add color="white"/>} category="primary" className={styling.buttonMargin}> {t('NewProject')}</HvButton>
        <HvInput type="search" placeholder="Search"/>
        <HvButton icon><Filters /></HvButton>
        <HvMultiButton>
          <HvButton key="1" selected={val === "grid"} onClick={()=>{setVal("grid")}} icon><Cards /></HvButton>
          <HvButton key="2" selected={val === "list"} onClick={()=>{setVal("list")}} icon><List /></HvButton>
        </HvMultiButton>
      </HvGrid>
    </HvGrid>
  )
}

export default BasePage