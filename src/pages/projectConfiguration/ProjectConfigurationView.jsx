import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";

import useProjectConfiguration from "./useProjectConfiguration";
//Rendering code goes here

const useStyles = makeStyles((theme) => ({
  sampleComponentStyle: {
    fontWeight: "bold",
    width: 100,
    height: 20,
    textAlign: "center",
  },
}));

function ProjectConfigurationView({ projectName, projectType }) {
  const {} = useProjectConfiguration();
  return <Fragment>ProjectExecution</Fragment>;
}

// Prop Type and Default props are must for all the components going to be implemented in Gridstar

ProjectConfigurationView.propTypes = {};

ProjectConfigurationView.defaultProps = {};

export default ProjectConfigurationView;
