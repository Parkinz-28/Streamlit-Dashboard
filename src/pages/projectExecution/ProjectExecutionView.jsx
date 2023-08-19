import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";

import useProjectExecution from "./useProjectExecution";
//Rendering code goes here

const useStyles = makeStyles((theme) => ({
  sampleComponentStyle: {
    fontWeight: "bold",
    width: 100,
    height: 20,
    textAlign: "center",
  },
}));

function ProjectExecutionView({ projectName, projectType }) {
  const {} = useProjectExecution();
  return <Fragment>ProjectExecution</Fragment>;
}

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

ProjectExecutionView.propTypes = {};

ProjectExecutionView.defaultProps = {};

export default ProjectExecutionView;
