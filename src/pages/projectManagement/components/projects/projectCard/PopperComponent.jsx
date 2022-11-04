import { makeStyles } from '@mui/styles'
import {
  HvContainer,
  HvTypography,
  HvTag,
  HvGrid
} from "@hitachivantara/uikit-react-core";
import { OtherStep } from "@hitachivantara/uikit-react-icons"
import { useTranslation } from 'react-i18next'
import Popper from '@mui/material/Popper';


function PopperComponent(props) {
  const anchorE1 = Boolean(props.anchorEl);
  const { t } = useTranslation();

  const useStyles = makeStyles((theme) => ({
    panel: {
      backgroundColor: "#FBFCFC",
      minWidth: "310px",
      height: "auto",
      padding: "20px"
    },
    popperStyle: {
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)"
    },
    containerZeroPadding: {
      padding: "0% 0%"
    },
    tagLabel: {
      margin: "0px 4px 0px 0px",
    },
    highLighter: {
      display: "flex",
      alignItems: "center",
      justifyContent: "end"
    },
    projectName: {
      width: "75%",
    }
  }));
  const pageStyles = useStyles();

  return (
    <Popper
      id={anchorE1 ? 'simple-popper' : undefined}
      open={anchorE1}
      placement="right-start"
      anchorEl={props.anchorEl}
      className={pageStyles.popperStyle}
      modifiers={[
        {
          name: 'flip',
          enabled: true,
          options: {
            altBoundary: false,
            rootBoundary: 'viewport',
            padding: 8,
          },
        }]}>
      <HvContainer className={pageStyles.panel}>
        {props.panelOpen == "info" ?
          <>
            <HvGrid container >
              <HvGrid item className={pageStyles.projectName}>
                <HvTypography variant='xsTitle' >{props.data.project_name}</HvTypography>
              </HvGrid>
              <HvGrid className={pageStyles.highLighter}>
                <OtherStep /><HvTypography variant='highlightText' >{t("projectLabel")}</HvTypography>
              </HvGrid>
            </HvGrid>

            <HvContainer className={pageStyles.containerZeroPadding}>
              {props.data.tags.map((e) => { return <HvTag label={e.name} className={pageStyles.tagLabel}></HvTag> })}
            </HvContainer> </>
          :
          <><HvTypography variant='xsTitle' >{t("ProjectMemnerLabel")}</HvTypography></>
        }

      </HvContainer>
    </Popper>)
}

export default PopperComponent;