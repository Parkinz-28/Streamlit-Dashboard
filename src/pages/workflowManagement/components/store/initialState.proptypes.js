import PropTypes from "prop-types";

const projectPropTypes = {
    projectId: PropTypes.number,
    groupName: PropTypes.string,
    studyName: PropTypes.string,
    projectName: PropTypes.string
}

export const initialStatePropTypes = {
    selectedProject: PropTypes.objectOf(projectPropTypes)
}
  