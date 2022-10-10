import { Routes, Route, Navigate } from "react-router-dom";
import { ProjectManagement, ProjectExecution, ProjectConfiguration, WorkflowManagement, StudyManagement, NotFound, UnAuthorized, RoleManagement  } from "../pages";
const AppRoutes = () => (
    <Routes>
        <Route exact path="/" element={<Navigate to="/project" />} />
        <Route path="/project" element={<ProjectManagement />} />
        <Route path="/study" element={<StudyManagement />} />
        <Route path="/execution" element={<ProjectExecution />} />
        <Route path="/configuration" element={<ProjectConfiguration />} />
        <Route path="/workflow" element={<WorkflowManagement />} />
        <Route path="/role" element={<RoleManagement />} />
        <Route path="*" element={<NotFound />} />
        <Route path="*" element={<UnAuthorized />} />
    </Routes>
);

export default AppRoutes;