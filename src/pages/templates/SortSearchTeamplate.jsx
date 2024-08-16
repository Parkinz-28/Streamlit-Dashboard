import React from 'react'
import {
    HvInput,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";

const SortSearchTeamplate = () => {

    const useStyles = makeStyles((theme) => ({
        main:{
            width:"20%"
        }
    }))

    const classes = useStyles();

    return (
        <div>
            <HvInput
                //description="Please enter your first name"
                className={classes.main}
                label="First name"
                placeholder="Insert first name"
                status="valid"
                statusMessage="My status message"
                type="search"
            />
        </div>
    )
}

export default SortSearchTeamplate