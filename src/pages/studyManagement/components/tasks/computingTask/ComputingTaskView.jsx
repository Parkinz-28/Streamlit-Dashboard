import { HvDialog, HvDialogContent, HvDialogTitle } from "@hitachivantara/uikit-react-core";
import React from "react";

const ComputingTaskView = (props) => {
    return (
        <HvDialog open={props.isComputing}>
            <HvDialogTitle></HvDialogTitle>
            <form>
                <HvDialogContent></HvDialogContent>
                <HvDialogContent></HvDialogContent>
            </form>
        </HvDialog>
    )
}

export default ComputingTaskView;