import React from "react";
import { makeStyles } from "@mui/styles";
import { HvTypography, } from "@hitachivantara/uikit-react-core";
import { Edit, People } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from 'react-i18next';
import { HvContainer, HvPanel, HvTag, HvGrid, HvStack } from "@hitachivantara/uikit-react-core";
import ShortNameIconView from "../../components/shortNameIcon/ShortNameIconView";

const useStyles = makeStyles((theme) => ({
    panelCss: {
        borderRadius: "0px",
        marginTop: "0.5px"
    },
    chip: {
        height: "20px",
        marginRight: "3px",
        marginTop: "4px"
        
    },
    textStyle: {
        padding: "5px"
    },
    StudyMembersStyle: {
        marginTop: "9px"
    }
}));

function StudyDetailsView(props) {
    const classes = useStyles();
    const { t } = useTranslation();
    let tagsData = props.selectedStudy?.tags?.map((tag) => {
        return (
            <HvTag className={classes.chip} label={tag.name + ": " + tag.value}></HvTag>
        )
    });
    return (
        <HvPanel className={classes.panelCss}>
            <HvGrid container spacing={0}>
                <HvGrid item xl={10} lg={10} md={10} sm={7} xs={2}>
                    <HvStack direction="row" spacing={"xs"}>
                        <ShortNameIconView iconType="Light" shortTitle={props.selectedStudy?.short_name ? props.selectedStudy?.short_name : undefined}></ShortNameIconView>
                        <HvTypography className={classes.textStyle} variant="highlightText" component='h5'>
                            {props.selectedStudy?.name ? props.selectedStudy?.name : '--'}
                        </HvTypography>
                        {tagsData}
                        <Edit></Edit>
                    </HvStack>
                </HvGrid>
                <HvGrid item xl={1} lg={1} md sm={3} xs={3}>
                    <HvStack direction="row" spacing="3px">
                        <People></People>
                        <HvTypography className={classes.StudyMembersStyle}>{t('StudyMembers')}</HvTypography>
                    </HvStack>
                </HvGrid>
            </HvGrid>
            <HvTypography variant="vizText" component='h5'>
                {props.selectedStudy?.description}
            </HvTypography>
        </HvPanel>
    )
};

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param 
 **/

StudyDetailsView.propTypes = {

}

StudyDetailsView.defaultProps = {

}

export default StudyDetailsView;