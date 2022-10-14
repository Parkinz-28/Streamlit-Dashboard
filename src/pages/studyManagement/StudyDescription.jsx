import React from "react";
import { makeStyles } from "@mui/styles";
import { HvTypography, } from "@hitachivantara/uikit-react-core";
import { Edit, People } from "@hitachivantara/uikit-react-icons";
import { HvContainer, HvPanel, HvTag, HvStack } from "@hitachivantara/uikit-react-core";
import ShortNameIconView from "../../components/shortNameIcon/ShortNameIconView";

const useStyles = makeStyles((theme) => ({
    panleCss: {
        height: "100%",
        width: "81.5%",
        borderRadius: "0px",
        margin:"0.5px"
    },
    varticalRowHvTag: {
        margin: ' -26px 148px 3px 156px',
        flexDirection: "row",
        alignItems: "center",
        width: "236px",
        height: "32px",
        borderRadius: "2px",
    },
    peopleAndTextCss: {
        display: "flex"
    },
    textStyle: {
        display: "flex"
    },
    iconStyle: {
        margin: ' -16px 9px 0px 212px'
    },
    editIconCss: {
        margin: '-35px 180px 0px 343px'
    },
    chip: {
        height: "20px",
        margin: "6px"
    },
    typoCss:{
        margin: "4px 19px"
    }
}));

function StudyDescription(props) {
    const classes = useStyles();
    let tagsData = props.selectedStudy?.tags?.map((tag) => {
        return (
            <HvTag className={classes.chip} label={tag.name + ": " + tag.value}></HvTag>
        )
    });
    return (
        <>
            <HvPanel className={classes.panleCss}>
                <div className={classes.textStyle}>
                   <ShortNameIconView iconType="Light" shortTitle={props.selectedStudy.short_name ? props.selectedStudy.short_name : undefined}></ShortNameIconView>
                    <HvTypography className={classes.typoCss}  variant="highlightText" component='h5'>
                        {props.selectedStudy.name ? props.selectedStudy.name : '--'}
                    </HvTypography>
                    {tagsData}
                    <Edit></Edit>
                    <div className={classes.peopleAndTextCss}>
                        <People></People>
                        <div>{'Study Members'}</div>
                    </div>
                </div>
                <HvTypography variant="vizText" component='h5'>
                    {props.selectedStudy.description}
                </HvTypography>
            </HvPanel>
        </>
    )
};

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

StudyDescription.propTypes = {

}

StudyDescription.defaultProps = {

}

export default StudyDescription;