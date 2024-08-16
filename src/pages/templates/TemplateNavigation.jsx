import React from 'react'
import {
    HvVerticalNavigation,
    HvVerticalNavigationTree
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";

const TamplateNavigation = (props) => {

    let newStudyArray = []

    props?.templatesNames?.map((data, i) => {
        newStudyArray.push({ id: data.study_id, label: data.short_name })
    })

    const useStyles = makeStyles((theme) => ({
        navigationWidth: {
            maxWidth: "200px",
            padding: "24px, 0px, 24px, 16px",
            gap: "24px",
            minHeight: "100vh"
        }
    }))

    const classes = useStyles();

    return (
        <HvVerticalNavigation className={classes.navigationWidth}>
            <HvVerticalNavigationTree
                defaultExpanded
                selected={props?.navValue}
                onChange={(event, data) => props?.onChangeStudies(data.id)}
                data={newStudyArray}
            />
        </HvVerticalNavigation>
    )
}

export default TamplateNavigation