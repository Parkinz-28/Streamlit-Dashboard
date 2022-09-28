import { Routes, Route, Navigate } from "react-router-dom";
import { ProjectManagement, ProjectExecution, ProjectConfiguration, WorkflowManagement, StudyManagement, NotFound, UnAuthorized  } from "../pages";
const AppRoutes = () => (
    <Routes>
        <Route exact path="/" element={<Navigate to="/projectmanagement" />} />
        <Route path="/projectmanagement" element={<ProjectManagement />} />
        <Route path="/studymanagement" element={<StudyManagement />} />
        <Route path="/projectexecution" element={<ProjectExecution />} />
        <Route path="/projectconfiguration" element={<ProjectConfiguration />} />
        <Route path="/workflowmanagement" element={<WorkflowManagement />} />
        <Route path="*" element={<NotFound />} />
        <Route path="*" element={<UnAuthorized />} />
    </Routes>
);

export default AppRoutes;